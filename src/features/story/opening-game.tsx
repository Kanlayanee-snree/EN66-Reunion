"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { currentBeat, initialState, scenes, transition, type Event } from "./cinematic";
import { createPacer, openingBeatDelay, type Speed } from "./pacing";
import { Phase2 } from "../registration/phase2";
import { NpcAvatar, speakerToNpcId } from "./npc-sprites";
import { OpeningControlBar, PlaybackSpeedOverlay } from "./playback-controls";
import { GameMusicToggle } from "./game-music";
import { SpeechBubble } from "./speech-bubble";
import { ThaiText } from "./thai-text";
import { preloadAssets } from "../shared/asset-preload";
import "../shared/en66-theme.css";
import "./opening.css";

export function OpeningGame() {
  const [state, setState] = useState(initialState);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState<Speed>(1);
  const [uploading, setUploading] = useState(false);
  const [following, setFollowing] = useState(true);
  const [typingFor, setTypingFor] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const uploadRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const playbackRef = useRef({ paused, speed });
  const [pacer] = useState(() => createPacer(() => setState(previous => transition(previous, { type: "next" }))));
  const beat = currentBeat(state);
  const scene = scenes[state.scene];
  const text = beat.kind === "reaction" ? state.response : beat.text;
  const passive = !["action", "choice", "end"].includes(beat.kind);
  const isChat = beat.kind === "chat";
  const isInvitation = state.scene === 3 && state.beat === 1;
  const currentId = `${state.scene}-${state.beat}`;
  const typing = isChat && typingFor !== currentId;
  const messages = scenes.flatMap((item, sceneIndex) => item.beats.flatMap((entry, beatIndex) => entry.kind === "chat" && (sceneIndex < state.scene || (sceneIndex === state.scene && beatIndex <= state.beat)) ? [{ ...entry, id: `${sceneIndex}-${beatIndex}` }] : []));
  useEffect(() => { playbackRef.current = { paused, speed }; }, [paused, speed]);
  useEffect(() => {
    if (!passive || uploading) { pacer.cancel(); return; }
    const delayKind = beat.kind === "chat" || beat.kind === "dialogue" || beat.kind === "thought" || beat.kind === "reaction" ? beat.kind : "narration";
    pacer.schedule(openingBeatDelay(delayKind, text), playbackRef.current.speed);
    if (playbackRef.current.paused) pacer.pause();
    return () => pacer.cancel();
  }, [state, passive, beat.kind, text, uploading, pacer]);
  useEffect(() => {
    if (!passive || uploading) return;
    pacer.pause();
    if (!paused) pacer.resume(speed);
  }, [paused, speed, passive, uploading, pacer]);
  useEffect(() => () => { if (uploadRef.current) clearTimeout(uploadRef.current); }, []);
  useEffect(() => {
    if (!isChat || paused) return;
    const timeout = setTimeout(() => setTypingFor(currentId), 500 / speed);
    return () => clearTimeout(timeout);
  }, [currentId, isChat, paused, speed]);
  useEffect(() => { if (isChat && following && scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [state, following, isChat, typingFor]);
  useEffect(() => {
    const nextSceneImage = scenes[state.scene + 1]?.image;
    const urls = nextSceneImage
      ? [`/images/opening/${nextSceneImage === "desk" ? "cinematic-desk" : nextSceneImage === "bed" ? "cinematic-bed" : "cinematic-phone"}.webp`]
      : ["/images/phase2/dressing-room-m13-12.webp", "/images/poses/m9b/bear/casual/stand.png"];
    return preloadAssets(urls);
  }, [state.scene]);
  function act(event: Event) {
    if (uploadRef.current) { clearTimeout(uploadRef.current); uploadRef.current = null; setUploading(false); }
    setState(previous => transition(previous, event));
  }
  function activate() {
    if (state.scene === 0) {
      setUploading(true);
      uploadRef.current = setTimeout(() => { uploadRef.current = null; setUploading(false); setState(previous => transition(previous, { type: "activate" })); }, 450);
    } else act({ type: "activate" });
  }
  if (beat.kind === "end") return <Phase2 />;
  return <main className={`cinema ${isChat ? "chat-active" : ""}`} data-scene-art={scene.image}>
    <div key={scene.image} className={`cinema-art art-${scene.image}`} aria-hidden="true" /><div className="cinema-shade" aria-hidden="true" />
    <header className="cinema-header">
      <span>{process.env.NEXT_PUBLIC_EN66_DEMO_MODE === "1" ? "เวอร์ชันทดสอบ · " : "ENGR66 · "}{scene.title}</span>
      <div className="cinema-header-actions">
        {passive && <PlaybackSpeedOverlay speed={speed} onChange={setSpeed} ariaLabel="ความเร็วการเล่น" />}
        {isChat ? (
          <button type="button" className="opening-secondary-skip" onClick={() => act({ type: "skip-chat" })}>ข้ามแชต</button>
        ) : (
          passive && state.scene < 5 && (
            <button type="button" className="opening-secondary-skip" onClick={() => act({ type: "skip" })}>ข้ามฉาก</button>
          )
        )}
        <Link
          href={typeof window !== "undefined" && new URLSearchParams(window.location.search).get("replay") === "1" ? "/start?replay=1" : "/start"}
          onClick={() => { pacer.cancel(); if (uploadRef.current) { clearTimeout(uploadRef.current); uploadRef.current = null; } }}
        >
          ข้ามบทนำ
        </Link>
        <GameMusicToggle />
      </div>
    </header>
    {isChat ? (
      <aside className="chat-dock" aria-label="แชตกลุ่ม ENGR66">
        <div className="chat-header"><div className="chat-header-title"><strong>ENGR66</strong><span className="chat-badge">แชตจากอนาคต</span></div><small>กลุ่มนิสิตวิศวะ · 66</small></div>
        <div className="chat-messages" ref={scrollRef} onScroll={event => { const element = event.currentTarget; setFollowing(element.scrollHeight - element.scrollTop - element.clientHeight < 45); }}>
          {messages.filter(message => !typing || message.id !== currentId).map(message => <div className={`chat-row ${message.speaker === "เรา" ? "mine" : ""}`} key={message.id}><span className="chat-avatar" aria-hidden="true"><NpcAvatar id={speakerToNpcId(message.speaker)} size={34} /></span><div><span className="chat-name">{message.speaker}</span><p>{message.text}</p></div></div>)}
          {typing && <p className="typing-indicator" aria-label="กำลังพิมพ์"><span className="typing-speaker">{beat.speaker} กำลังพิมพ์</span><span className="typing-dots" aria-hidden="true"><span>•</span><span>•</span><span>•</span></span></p>}
        </div>
        {!following && <button type="button" className="latest" onClick={() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; setFollowing(true); }}>ไปข้อความล่าสุด ↓</button>}
      </aside>
    ) : beat.kind === "action" || beat.kind === "choice" || isInvitation ? (
      <section className="opening-center-stage" data-center-stage={isInvitation ? "invitation" : beat.kind} aria-live="polite">
        {beat.kind === "action" && (
          <div className="opening-action-card">
            <button type="button" className="primary opening-primary-action" disabled={uploading} onClick={activate}>
              {uploading ? "กำลังอัปโหลด..." : beat.text}
            </button>
          </div>
        )}
        {beat.kind === "choice" && (
          <div className="opening-choice-card">
            <p className="opening-choice-prompt"><ThaiText text={text} /></p>
            <div className="story-options">
              {beat.options?.map((option, i) => <button key={option} type="button" onClick={() => act({ type: "choose", choice: i })}>{option}</button>)}
            </div>
          </div>
        )}
        {isInvitation && (
          <div className="story-panel invitation-panel">
            <p><ThaiText text={text} /></p>
          </div>
        )}
      </section>
    ) : (
      <section className="opening-narrative-zone" data-narrative-zone="upper-middle" data-beat-kind={beat.kind} aria-live="polite">
        {beat.speaker ? (
          <SpeechBubble speaker={beat.speaker} text={text} />
        ) : beat.kind === "thought" ? (
          <p className="opening-thought-pill"><ThaiText text={text} /></p>
        ) : (
          <p className="opening-narration-pill"><ThaiText text={text} /></p>
        )}
      </section>
    )}
    {passive && (
      <OpeningControlBar
        showPlayback
        paused={paused}
        onTogglePause={() => setPaused(value => !value)}
        showNext
        onNext={() => act({ type: "next" })}
      />
    )}
  </main>;
}
