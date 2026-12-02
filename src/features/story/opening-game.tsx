"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { currentBeat, initialState, scenes, transition, type Event } from "./cinematic";
import { createPacer, readingDelay, type Speed } from "./pacing";
import { Phase2 } from "../registration/phase2";
import { NpcAvatar, speakerToNpcId } from "./npc-sprites";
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
  const currentId = `${state.scene}-${state.beat}`;
  const typing = isChat && typingFor !== currentId;
  const messages = scenes.flatMap((item, sceneIndex) => item.beats.flatMap((entry, beatIndex) => entry.kind === "chat" && (sceneIndex < state.scene || (sceneIndex === state.scene && beatIndex <= state.beat)) ? [{ ...entry, id: `${sceneIndex}-${beatIndex}` }] : []));
  useEffect(() => { playbackRef.current = { paused, speed }; }, [paused, speed]);
  useEffect(() => {
    if (!passive || uploading) { pacer.cancel(); return; }
    pacer.schedule(readingDelay(text, 1), playbackRef.current.speed);
    if (playbackRef.current.paused) pacer.pause();
    return () => pacer.cancel();
  }, [state, passive, text, uploading, pacer]);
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
  const controls = <div className="playback-controls"><button onClick={() => setPaused(value => !value)}>{paused ? "เล่นต่อ" : "หยุดชั่วคราว"}</button><label>ความเร็ว <select aria-label="ความเร็วการเล่น" value={speed} onChange={event => setSpeed(Number(event.target.value) as Speed)}><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label>{isChat && <button onClick={() => act({ type: "skip-chat" })}>ข้ามแชต</button>}</div>;
  if (beat.kind === "end") return <Phase2 />;
  return <main className={`cinema ${isChat ? "chat-active" : ""}`}>
    <div key={scene.image} className={`cinema-art art-${scene.image}`} aria-hidden="true" /><div className="cinema-shade" aria-hidden="true" />
    <header className="cinema-header"><span>LOCAL PREVIEW · {scene.title}</span><div className="cinema-header-actions">{state.scene < 5 && <button onClick={() => act({ type: "skip" })}>ข้ามฉาก</button>}<Link href="/start" onClick={() => { pacer.cancel(); if (uploadRef.current) { clearTimeout(uploadRef.current); uploadRef.current = null; } }}>ข้ามบทนำ</Link></div></header>
    <div className="cinema-spacer" />
    {isChat ? <aside className="chat-dock" aria-label="แชตกลุ่ม EN66">
      <div className="chat-header"><div className="chat-header-title"><strong>EN66</strong><span className="chat-badge">แชตจากอนาคต</span></div><small>กลุ่มนิสิตวิศวะ · 66</small></div>
      <div className="chat-messages" ref={scrollRef} onScroll={event => { const element = event.currentTarget; setFollowing(element.scrollHeight - element.scrollTop - element.clientHeight < 45); }}>
        {messages.filter(message => !typing || message.id !== currentId).map(message => <div className={`chat-row ${message.speaker === "เรา" ? "mine" : ""}`} key={message.id}><span className="chat-avatar" aria-hidden="true"><NpcAvatar id={speakerToNpcId(message.speaker)} size={34} /></span><div><span className="chat-name">{message.speaker}</span><p>{message.text}</p></div></div>)}
        {typing && <p className="typing-indicator" aria-label="กำลังพิมพ์"><span className="typing-speaker">{beat.speaker} กำลังพิมพ์</span><span className="typing-dots" aria-hidden="true"><span>•</span><span>•</span><span>•</span></span></p>}
      </div>
      {!following && <button className="latest" onClick={() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; setFollowing(true); }}>ไปข้อความล่าสุด ↓</button>}
      {controls}<button className="chat-next" onClick={() => act({ type: "next" })}>ข้อความถัดไป →</button>
    </aside> : <section className={`story-panel ${state.scene === 3 && state.beat === 1 ? "invitation-panel" : ""}`} aria-live="polite">
      {beat.speaker && <p className="story-speaker">{beat.speaker}</p>}
      <p className={beat.kind === "thought" ? "thought" : ""}>{text}</p>
      {beat.kind === "choice" && <div className="story-options">{beat.options?.map((option, i) => <button key={option} onClick={() => act({ type: "choose", choice: i })}>{option}</button>)}</div>}
      {beat.kind === "action" && <button className="primary" disabled={uploading} onClick={activate}>{uploading ? "กำลังอัปโหลด..." : beat.text}</button>}
      {passive && <div className="passive-controls">{controls}<button className="primary" onClick={() => act({ type: "next" })}>ต่อไป →</button></div>}
    </section>}
  </main>;
}
