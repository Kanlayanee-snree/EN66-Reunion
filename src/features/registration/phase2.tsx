"use client";
import { useEffect, useRef, useState } from "react";
import { AvatarRenderer } from "../avatar/avatar-renderer";
import { accessoryOptions, expressionOptions, furOptions, initialAvatar, outfitOptions, randomizeAvatar, type AvatarConfig } from "../avatar/config";
import { initialRegistration, provisionalMajors, registrationValid, displayNameValid, createPlayerSession, createRestoredPlayerSession, setLuckyDraw, guestPassData } from "./registration";
import { browserDemoMode, localPlayer, PlayerApiError, type AcceptedResult, type LocalRun, type LocalSession } from "./player-api";
import { createPacer, openingBeatDelay, type Speed } from "../story/pacing";
import { DreamGame } from "../story/dream-game";
import { NpcAvatar, speakerToNpcId } from "../story/npc-sprites";
import { OpeningControlBar, PlaybackSpeedOverlay } from "../story/playback-controls";
import { GameMusicToggle } from "../story/game-music";
import { SpeechBubble } from "../story/speech-bubble";
import { ThaiText } from "../story/thai-text";
import { downloadGuestPass, shareOrDownloadGuestPass } from "../story/result-export";
import { preloadAssets } from "../shared/asset-preload";
import { resolvePreparedPose } from "../character-playground/pose-assets";
import "../shared/en66-theme.css";
import "./phase2.css";
import {privacySummary,privacyNoticeDraft} from './privacy-notice';

const registrationChat = [["เพื่อน A","ก่อนอื่นลงทะเบียนก่อนนะ"],["เรา","อ้าว ต้องลงทะเบียนด้วยเหรอ"],["เพื่อน A","เออ จะได้รู้ว่าใครเป็นใคร"],["เพื่อน B","เรียนด้วยกันมาตั้งหลายปี ยังจำชื่อกันไม่ครบเลย"],["เพื่อน C","บางคนจำได้แต่หน้า 555"],["เหรัญญิก","ลงทะเบียนฟรี ยังไม่เก็บเงิน"],["เรา","ยังไม่ได้ถามเลย..."]];
const dressingChat = [["บรรยาย","ไม่รู้ว่ามาอยู่ที่นี่ได้ยังไง แต่ดูเหมือนว่าจะมีคนเตรียมชุดไว้ให้แล้ว"],["เรา","เดี๋ยว งานจัดวันนี้เลยเหรอ"],["เพื่อน A","ยังไม่เริ่มหรอก แต่ห้องนี้เตรียมชุดไว้ให้ลองก่อน"],["เรา","ลงทุนเนอะ"],["เพื่อน A","แต่งตัวไปก่อน อย่าถามเยอะ"]];
const closingChat = [["เพื่อน A","พร้อมยัง"],["เรา","พร้อมละ งานอยู่ไหน"],["เพื่อน A","นั่นแหละ เรื่องแรกที่ต้องช่วยกันคิด"],["เรา","..."]];
type Stage = "intro" | "attachment" | "registration" | "dressing-intro" | "wardrobe" | "pass" | "closing" | "end";

export function Phase2({ initialStage = "intro" }: { initialStage?: "intro" | "registration" } = {}) {
  const [stage, setStage] = useState<Stage>(initialStage);
  const [line, setLine] = useState(0);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState<Speed>(1);
  const [registration, setRegistration] = useState(initialRegistration);
  const [avatar, setAvatar] = useState<AvatarConfig>(initialAvatar);
  const [passShareStatus, setPassShareStatus] = useState("");
  const [passMenuOpen, setPassMenuOpen] = useState(false);
  const [persistence, setPersistence] = useState<LocalSession | null>(null);
  const [localReplayMode, setLocalReplayMode] = useState(false);
  const [checkingPersistence, setCheckingPersistence] = useState(true);
  const [persistedRun, setPersistedRun] = useState<LocalRun | null>(null);
  const [persistedResult, setPersistedResult] = useState<AcceptedResult | null>(null);
  const [persistedHistory, setPersistedHistory] = useState<AcceptedResult[]>([]);
  const [historyTruncated, setHistoryTruncated] = useState(false);
  const [privacyAck, setPrivacyAck] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [apiNotice, setApiNotice] = useState("");
  const passRef = useRef<HTMLElement>(null);
  const bootstrapRequestRef = useRef<Promise<LocalSession|null> | null>(null);
  const startingRunRef = useRef(false);
  const playbackRef = useRef({ paused, speed });
  const pacerRef = useRef<ReturnType<typeof createPacer> | null>(null);

  useEffect(() => {
    let active = true;
    let isLocalReplay = false;
    if (typeof window !== "undefined") {
      isLocalReplay = new URLSearchParams(window.location.search).get("replay") === "1";
      if (!isLocalReplay) {
        try {
          isLocalReplay = sessionStorage.getItem("en66_local_replay") === "1";
        } catch {
          /* ignore */
        }
      }
    }
    if (isLocalReplay) {
      void Promise.resolve().then(() => {
        if (!active) return;
        setLocalReplayMode(true);
        setApiNotice("รอบเล่นซ้ำในเครื่อง (ไม่บันทึกทับคำตอบเดิมในฐานข้อมูล)");
        setCheckingPersistence(false);
      });
      return () => { active = false; };
    }
    bootstrapRequestRef.current ??= localPlayer.session();
    void bootstrapRequestRef.current
      .then((sess) => {
        if (!active) return;
        if(!sess){setApiNotice(browserDemoMode ? "เวอร์ชันทดสอบสำหรับเพื่อน · ใช้ชื่อสมมติเท่านั้น · ข้อมูลอยู่ในความจำของแท็บนี้และหายเมื่อรีเฟรช" : "ตัวอย่างที่ไม่บันทึกข้อมูล ข้อมูลอยู่ในความจำของเกมเท่านั้น");return;}
        setPersistence(sess);
        if(sess.collectionOpen===false)setApiNotice('ขณะนี้ปิดรับข้อมูลใหม่ตามสถานะงาน คุณยังจัดการสิทธิ์และถอน Lucky Draw ด้วยเซสชันเดิมได้ก่อนกำหนดลบ');
        if(sess.drawAvailable===false){setRegistration(value=>setLuckyDraw(value,false));if(sess.collectionOpen!==false)setApiNotice('ทะเบียนรางวัลปิดแล้ว คุณยังเล่นและตอบความเห็นได้ตามปกติโดยไม่ร่วม Lucky Draw');}
        setPersistedHistory(sess.history ?? []);
        setHistoryTruncated(Boolean(sess.historyTruncated));
        if (sess.sessionStatus === "expired_or_revoked") {
          setApiNotice("เซสชันเดิมหมดอายุแล้ว สามารถลงทะเบียนเพื่อเริ่มรอบใหม่ได้เลย");
        }
        if (sess.registered && sess.participant) {
          setRegistration({
            name: 'คุณ', // Display names live in this page only; refresh resumes pseudonymously.
            major: sess.participant.major,
            luckyDraw: sess.participant.luckyDraw,
            digits: "",
          });
          setPrivacyAck(true);
          if (sess.acceptedResult) {
            setAvatar(sess.acceptedResult.avatar);
            setPersistedRun(null);
            setPersistedResult(sess.acceptedResult);
            setStage("end");
          } else if (sess.activeRun) {
            setAvatar(sess.activeRun.avatar);
            setPersistedRun(sess.activeRun);
            setPersistedResult(null);
            setStage("end");
          } else {
            setStage("wardrobe");
          }
        }
      })
      .catch(() => {
        if(active)setApiNotice("ไม่สามารถเชื่อมต่อฐานข้อมูล ขณะนี้เป็นตัวอย่างที่ไม่บันทึกข้อมูล");
      })
      .finally(()=>{if(active)setCheckingPersistence(false);});
    return () => {
      active = false;
    };
  }, []);

  const script = stage === "intro" ? registrationChat : stage === "dressing-intro" ? dressingChat : stage === "closing" ? closingChat : [];
  const current = script[line];
  const currentSpeaker = current?.[0];
  const currentText = current?.[1] ?? "";

  useEffect(() => {
    playbackRef.current = { paused, speed };
  }, [paused, speed]);

  async function enterDream() {
    if (!persistence) {
      setLine(0);
      setStage("end");
      return;
    }
    if (persistedRun || persistedResult) {
      setLine(0);
      setStage("end");
      return;
    }
    if (startingRunRef.current) return;
    startingRunRef.current = true;
    setSubmitting(true);
    setApiError("");
    try {
      const run = await localPlayer.run(avatar, false);
      setPersistedRun(run);
      setLine(0);
      setStage("end");
    } catch (err) {
      setApiError(
        err instanceof PlayerApiError && err.status === 401
          ? "เซสชันหมดอายุ กรุณารีเฟรชหน้าเพื่อลงทะเบียนใหม่"
          : "ยังไม่สามารถสร้างรอบการเล่นได้ กรุณาลองอีกครั้ง",
      );
    } finally {
      startingRunRef.current = false;
      setSubmitting(false);
    }
  }

  const enterDreamRef = useRef(enterDream);
  useEffect(() => {
    enterDreamRef.current = enterDream;
  });

  useEffect(() => {
    if (!currentSpeaker || submitting) {
      pacerRef.current?.cancel();
      pacerRef.current = null;
      return;
    }
    const pacer = createPacer(() => {
      if (line + 1 < script.length) setLine(value => value + 1);
      else if (stage === "closing") { void enterDreamRef.current(); }
      else { setLine(0); setStage(stage === "intro" ? "attachment" : "wardrobe"); }
    });
    pacerRef.current = pacer;
    const delayKind = stage === "intro" ? "chat" : currentSpeaker === "บรรยาย" ? "narration" : "dialogue";
    pacer.schedule(openingBeatDelay(delayKind, currentText), playbackRef.current.speed);
    if (playbackRef.current.paused) pacer.pause();
    return () => {
      pacer.cancel();
      if (pacerRef.current === pacer) pacerRef.current = null;
    };
  }, [currentSpeaker, currentText, line, script.length, stage, submitting]);

  useEffect(() => {
    const pacer = pacerRef.current;
    if (!pacer || !currentSpeaker || submitting) return;
    pacer.pause();
    if (!paused) pacer.resume(speed);
  }, [paused, speed, currentSpeaker, submitting]);

  useEffect(() => {
    if (stage === "registration" || stage === "dressing-intro") {
      const stand = resolvePreparedPose(avatar, "stand").asset;
      const urls = ["/images/phase2/dressing-room-m13-12.webp"];
      if (stand) {
        urls.push(stand.src);
        if (avatar.fur !== "light") urls.push(stand.furMask);
      }
      return preloadAssets(urls);
    }
    if (stage === "wardrobe") {
      const urls: string[] = [];
      for (const opt of outfitOptions) {
        if (opt.id === avatar.outfit) continue;
        const stand = resolvePreparedPose({ ...avatar, outfit: opt.id }, "stand").asset;
        if (stand) {
          urls.push(stand.src);
          if (avatar.fur !== "light") urls.push(stand.furMask);
        }
      }
      return preloadAssets(urls);
    }
    if (stage === "pass" || stage === "closing") {
      const urls = ["/images/opening/room.webp", "/images/phase3/travel.webp"];
      const wave = resolvePreparedPose(avatar, "wave_empty").asset;
      if (wave) {
        urls.push(wave.src);
        if (avatar.fur !== "light") urls.push(wave.furMask);
      }
      return preloadAssets(urls);
    }
  }, [stage, avatar]);

  const effective = registration;
  const pass = guestPassData(effective);
  const reaction = outfitOptions.find(option => option.id === avatar.outfit)!.reaction;

  function finishScript() {
    if (stage === "closing") {
      void enterDream();
      return;
    }
    setLine(0);
    setStage(stage === "intro" ? "attachment" : "wardrobe");
  }

  async function handleRegistrationSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (checkingPersistence || !registrationValid(effective) || (browserDemoMode && effective.luckyDraw)) return;
    if (!persistence) {
      setPaused(false);
      setStage("dressing-intro");
      setLine(0);
      return;
    }
    if (!privacyAck || submitting) return;
    setSubmitting(true);
    setApiError("");
    try {
      await localPlayer.register(effective, persistence.noticeVersion);
      setPaused(false);
      setStage("dressing-intro");
      setLine(0);
    } catch (err) {
      if(err instanceof PlayerApiError&&err.code==='collection_closed'){
        setPersistence(value=>value?{...value,collectionOpen:false}:value);setApiError('ปิดรับข้อมูลใหม่ตามสถานะงานแล้ว คุณยังใช้หน้าจัดการข้อมูลเพื่อถอน Lucky Draw ได้ก่อนกำหนดลบ');
      } else if(err instanceof PlayerApiError&&err.code==='draw_closed'){
        setPersistence(value=>value?{...value,drawAvailable:false}:value);setRegistration(value=>setLuckyDraw(value,false));setApiError('ทะเบียนรางวัลปิดแล้ว คุณยังเล่นได้โดยไม่ร่วม Lucky Draw กรุณากดยืนยันอีกครั้ง');
      } else if (err instanceof PlayerApiError && err.code === "duplicate_draw_entry") {
        setApiError("ชื่อ สาขา และเลขท้าย 4 หลักนี้เคยลงทะเบียน Lucky Draw ไปแล้ว หากต้องการเล่นเกมต่อให้เอาติ๊กถูก Lucky Draw ออกครับ");
      } else if (err instanceof PlayerApiError && err.status === 409) {
        setApiError("พบข้อมูลลงทะเบียนเดิมในเบราว์เซอร์นี้ กรุณารีเฟรชหน้าเพื่อกู้คืนเซสชัน");
      } else if (err instanceof PlayerApiError && err.status === 429) {
        setApiError("ส่งคำขอถี่เกินไป กรุณารอสักครู่แล้วลองใหม่");
      } else {
        setApiError("ยังไม่สามารถบันทึกการลงทะเบียนได้ กรุณาลองอีกครั้ง");
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (stage === "end") {
    return (
      <DreamGame
        playerSession={persistence?.registered ? createRestoredPlayerSession(registration) : createPlayerSession(registration)}
        avatar={avatar}
        persistenceEnabled={Boolean(persistence)}
        initialPersistedRun={persistedRun}
        initialPersistedResult={persistedResult}
        initialPersistedHistory={persistedHistory}
        historyTruncated={historyTruncated}
      />
    );
  }

  return <main className={`phase2 ${["dressing-intro","wardrobe","pass","closing","end"].includes(stage) ? "phase2-dressing" : "phase2-phone"}`}>
    <header className="phase2-header">
      <span>{browserDemoMode ? "ENGR66 · เวอร์ชันทดสอบ ไม่บันทึกข้อมูล" : "ENGR66 · คืนนี้มีเรื่อง"}</span>
      <div className="phase2-header-actions">
        {current && <>
          <PlaybackSpeedOverlay speed={speed} onChange={setSpeed} ariaLabel="ความเร็วการเล่น" />
          <button type="button" className="opening-secondary-skip" disabled={submitting} onClick={finishScript}>
            {submitting ? "กำลังเตรียมรอบ..." : "ข้ามบทสนทนา"}
          </button>
        </>}
        <GameMusicToggle />
      </div>
    </header>
    {current && <section className={`phase2-dialogue ${stage === "intro" ? "phase2-chat" : `opening-narrative-zone ${current[0] === "บรรยาย" ? "phase2-narration-frame" : "phase2-speech-frame"}`}`} data-narrative-zone={stage === "intro" ? undefined : "upper-middle"} data-frame-kind={stage === "intro" ? "chat" : current[0] === "บรรยาย" ? "narration" : "dialogue"} aria-live="polite">{stage === "intro" ? <><p className="phase2-kicker">ENGR66 · แชตก่อนเริ่มงาน</p><div className="phase2-chat-history">{script.slice(0,line+1).map(([speaker,message], index) => <div className={`phase2-chat-row ${speaker === "เรา" ? "phase2-own" : ""}`} key={index}><span className="phase2-chat-avatar" aria-hidden="true"><NpcAvatar id={speakerToNpcId(speaker)} size={32} /></span><p><strong>{speaker}</strong><br />{message}</p></div>)}</div></> : current[0] === "บรรยาย" ? <p className="opening-narration-pill"><ThaiText text={current[1]} /></p> : <SpeechBubble speaker={current[0]} text={current[1]} />}{apiError && stage === "closing" && <p role="alert" className="privacy">{apiError}</p>}</section>}
    {(stage === "dressing-intro" || stage === "closing") && <div className="phase2-dressing-bear" data-dressing-transition-bear="true" aria-label="ตัวละครหมีของคุณในห้องแต่งตัว"><AvatarRenderer config={avatar} pose={stage === "closing" ? "wave" : "stand"} /></div>}
    {current && (
      <OpeningControlBar
        showPlayback
        paused={paused}
        onTogglePause={() => setPaused(value => !value)}
        showNext
        onNext={() => { if (line + 1 < script.length) setLine(value => value + 1); else finishScript(); }}
        nextDisabled={submitting}
      />
    )}
    {stage === "attachment" && <section className="phase2-attachment-stage" data-center-stage="action"><p className="phase2-attachment-caption">เพื่อน A ส่งไฟล์แนบ</p><button type="button" className="phase2-primary" onClick={() => setStage("registration")}>เปิด ENGR66 Guest Registration</button></section>}
    {stage === "registration" && checkingPersistence && (
      <div className="phase2-loader-wrap" role="status" aria-label="กำลังโหลด">
        <span className="phase2-spinner" aria-hidden="true" />
      </div>
    )}
    {stage === "registration" && !checkingPersistence && <section className="phase2-card registration-card"><p className="phase2-kicker">ENGR66 GUEST REGISTRATION</p><h1>ทำความรู้จักกันหน่อย</h1><p>ก่อนจะไปป่วนงานรวมรุ่น</p>{apiNotice && <p role="status" className="privacy">{apiNotice}</p>}{!browserDemoMode && !localReplayMode && <p className="privacy">หลังรีเฟรช เกมเล่นต่อได้โดยใช้คำเรียก “คุณ” แทนชื่อเดิม <a href="/privacy">จัดการข้อมูลและยกเลิก Lucky Draw</a></p>}<form onSubmit={event => void handleRegistrationSubmit(event)}>
      <label>{browserDemoMode ? "ชื่อสมมติหรือชื่อเล่นสมมติ" : "ชื่อหรือชื่อเล่น"} <small>{browserDemoMode ? "ใช้ชื่อสมมติเท่านั้น ข้อมูลอยู่ในหน่วยความจำของแท็บนี้" : localReplayMode ? "ใช้แสดงในรอบเล่นซ้ำนี้เท่านั้น ไม่บันทึกลงฐานข้อมูล" : "ใช้ในเกมเท่านั้น หากไม่ร่วม Lucky Draw จะไม่ส่งชื่อไปเซิร์ฟเวอร์"}</small><input autoComplete="off" required value={registration.name} onChange={event => { setApiError(""); setRegistration({ ...registration, name:event.target.value }); }} aria-invalid={registration.name.length > 0 && !displayNameValid(registration.name)} /></label>{registration.name.length > 0 && !displayNameValid(registration.name) && <p role="alert">ชื่อมีได้ไม่เกิน 80 ตัวอักษร และต้องไม่มีอักขระควบคุม</p>}
      <label>สาขาวิศวกรรม <small>เพื่อแสดงสาขาบนบัตร</small><select required value={registration.major} onChange={event => { setApiError(""); setRegistration({ ...registration, major:event.target.value }); }}><option value="">คุณเลือกสาขา</option>{provisionalMajors.map(major => <option key={major}>{major}</option>)}</select></label>
      {!browserDemoMode && !localReplayMode && <><label className="checkbox"><input type="checkbox" disabled={persistence?.drawAvailable===false} checked={registration.luckyDraw} onChange={event => { setApiError(""); setRegistration(setLuckyDraw(registration, event.target.checked)); }} /> สนใจร่วม Lucky Draw (ไม่บังคับ)</label><p className="field-hint">สมัครเพิ่มได้ภายหลังที่หน้าจบเกม · จำกัด 1 สิทธิ์ต่อ 1 คน</p></>}
      {!localReplayMode && registration.luckyDraw && <label>เลขท้ายรหัสนักศึกษา 4 หลัก <small>เก็บชื่อ สาขา และเลขท้ายเฉพาะผู้สมัครใจร่วมรางวัล ยกเลิกได้ภายหลัง</small><input inputMode="numeric" autoComplete="off" maxLength={4} pattern="[0-9]{4}" value={registration.digits} onChange={event => { setApiError(""); setRegistration({ ...registration, digits:event.target.value.replace(/[^0-9]/g, "").slice(0,4) }); }} /></label>}
      {persistence && (
        <label className="checkbox" data-privacy-ack="true">
          <input
            type="checkbox"
            checked={privacyAck}
            onChange={event => { setApiError(""); setPrivacyAck(event.target.checked); }}
          />{" "}
          รับทราบประกาศข้อมูลส่วนบุคคล{persistence.mode=== "owner-approved-production" ? "" : "ฉบับทดสอบ"} ({persistence.noticeVersion}) สำหรับข้อมูลใช้นามแฝงและสถิติรวมที่ผ่านการป้องกันการระบุตัว (แยกจากการร่วม Lucky Draw)
        </label>
      )}
      <p className="privacy" style={{whiteSpace:"pre-line"}}>
        {persistence
          ? `${persistence.mode==='owner-approved-production'?'':'โหมดทดสอบ: ใช้ข้อมูลสมมติเท่านั้น '}${privacySummary} การเล่นไม่ใช่การยืนยันเข้าร่วมงานจริง`
          : "ข้อมูลอยู่ในหน่วยความจำของหน้านี้เท่านั้น ไม่ถูกบันทึกหรือส่งออก การเล่นไม่ใช่การยืนยันเข้าร่วมงานจริง ยังไม่มีการจับรางวัล"}
      </p>
      {!browserDemoMode && <details className="privacy" data-full-privacy-notice><summary>อ่านประกาศความเป็นส่วนตัวฉบับเต็ม</summary><p style={{whiteSpace:'pre-line'}}>{persistence?.mode==='owner-approved-production'?persistence.noticeText:privacyNoticeDraft}</p></details>}
      {apiError && <p role="alert" className="privacy">{apiError}</p>}
      <button className="phase2-primary" disabled={checkingPersistence || persistence?.collectionOpen===false || !registrationValid(effective) || (Boolean(persistence) && !privacyAck) || submitting}>
        {checkingPersistence ? "กำลังตรวจสอบ..." : submitting ? "กำลังบันทึก..." : "ไปแต่งตัวกัน"}
      </button>
    </form></section>}
    {stage === "wardrobe" && <section className="wardrobe"><div className="wardrobe-preview"><p className="phase2-kicker">DRESSING ROOM</p><h1>คืนนี้คุณจะแต่งตัวอย่างไรดี</h1><AvatarRenderer config={avatar} /><p className="reaction">“{reaction}”</p></div><div className="wardrobe-controls">
      {([{key:"fur",label:"สีขน",options:furOptions},{key:"outfit",label:"ชุด",options:outfitOptions},{key:"expression",label:"สีหน้า",options:expressionOptions},{key:"accessory",label:"เครื่องประดับ",options:accessoryOptions}] as const).map(group => <fieldset key={group.key}><legend>{group.label}</legend><div className="option-list">{group.options.map(option => <button key={option.id} type="button" aria-pressed={avatar[group.key] === option.id} onClick={() => setAvatar({ ...avatar, [group.key]:option.id })}>{group.key === "fur" && <span className={`fur-swatch fur-swatch-${option.id}`} aria-hidden="true" />}{option.label}</button>)}</div></fieldset>)}
      <div className="phase2-actions"><button onClick={() => setAvatar(randomizeAvatar())}>สุ่มชุด</button><button onClick={() => setAvatar(initialAvatar)}>รีเซ็ต</button><button className="phase2-primary" onClick={() => setStage("pass")}>รับ Guest Pass</button></div></div></section>}
    {stage === "pass" && <section ref={passRef} className="guest-pass guest-pass-ticket" aria-label="ENGR66 Guest Pass">
      <div className="pass-foil-sweep" aria-hidden="true" />
      <svg className="pass-filigree pass-filigree-tl" viewBox="0 0 36 36" aria-hidden="true"><path d="M4 26 V8 Q4 4 8 4 H26 M10 10 H18 M10 10 V18" fill="none" stroke="#f4ca83" strokeWidth="2.2" strokeLinecap="round" /></svg>
      <svg className="pass-filigree pass-filigree-tr" viewBox="0 0 36 36" aria-hidden="true"><path d="M32 26 V8 Q32 4 28 4 H10 M26 10 H18 M26 10 V18" fill="none" stroke="#f4ca83" strokeWidth="2.2" strokeLinecap="round" /></svg>
      <header className="pass-ribbon">
        <span className="phase2-kicker">ENGR66 · DREAM PARTY</span>
        <span className="pass-serial" aria-hidden="true">ADMIT ONE · NO. EN-066</span>
      </header>
      <h1>คืนนี้มีเรื่อง</h1>
      <div className="pass-inner">
        <div className="pass-portrait-stage">
          <AvatarRenderer config={avatar} />
        </div>
        <div className="pass-stub">
          <div className="pass-stub-top">
            <p className="pass-badge">GUEST PASS</p>
            <svg className="pass-crest" viewBox="0 0 44 44" aria-hidden="true">
              <circle cx="22" cy="22" r="19" fill="rgba(244,202,131,0.16)" stroke="#f4ca83" strokeWidth="1.8" strokeDasharray="3 2" />
              <circle cx="22" cy="22" r="12" fill="#292543" stroke="#f4ca83" strokeWidth="1.6" />
              <polygon points="22,12 24.4,18.5 31,19 25.8,23.2 27.6,29.8 22,26 16.4,29.8 18.2,23.2 13,19 19.6,18.5" fill="#f4ca83" />
            </svg>
          </div>
          <h2>{pass.name}</h2>
          <p className="pass-major">{pass.major}</p>
          <dl className="pass-meta">
            <div><dt>วันจัดงาน</dt><dd><strong>ยังเถียงกันอยู่</strong></dd></div>
            <div><dt>เวลาในฝัน</dt><dd><strong>18:00 – 22:00 น.</strong></dd></div>
          </dl>
          <svg className="pass-barcode" viewBox="0 0 180 28" aria-hidden="true">
            <rect x="4" y="2" width="4" height="24" fill="#f4ca83" /><rect x="12" y="2" width="2" height="24" fill="#f4ca83" /><rect x="18" y="2" width="6" height="24" fill="#f4ca83" /><rect x="28" y="2" width="3" height="24" fill="#f4ca83" /><rect x="35" y="2" width="5" height="24" fill="#f4ca83" /><rect x="44" y="2" width="2" height="24" fill="#f4ca83" /><rect x="50" y="2" width="6" height="24" fill="#f4ca83" /><rect x="60" y="2" width="2" height="24" fill="#f4ca83" /><rect x="66" y="2" width="4" height="24" fill="#f4ca83" /><rect x="74" y="2" width="5" height="24" fill="#f4ca83" /><rect x="83" y="2" width="2" height="24" fill="#f4ca83" /><rect x="89" y="2" width="6" height="24" fill="#f4ca83" /><rect x="99" y="2" width="3" height="24" fill="#f4ca83" /><rect x="106" y="2" width="4" height="24" fill="#f4ca83" /><rect x="114" y="2" width="2" height="24" fill="#f4ca83" /><rect x="120" y="2" width="6" height="24" fill="#f4ca83" /><rect x="130" y="2" width="3" height="24" fill="#f4ca83" /><rect x="138" y="2" width="5" height="24" fill="#f4ca83" /><rect x="148" y="2" width="2" height="24" fill="#f4ca83" /><rect x="155" y="2" width="6" height="24" fill="#f4ca83" /><rect x="166" y="2" width="4" height="24" fill="#f4ca83" />
          </svg>
        </div>
      </div>
      <footer className="pass-footer">
        <p className="privacy">บัตรจำลอง ไม่ใช่บัตรเข้าร่วมงานจริง</p>
        <div className="phase2-actions">
          <div className="persona-share-dropdown" data-pass-share-dropdown="true">
            <button
              type="button"
              className="persona-share-trigger"
              aria-expanded={passMenuOpen}
              aria-controls="guest-pass-share-menu"
              onClick={() => setPassMenuOpen((open) => !open)}
            >
              <span>บันทึกภาพ / แชร์</span>
              <svg
                className={`persona-share-chevron${passMenuOpen ? " is-open" : ""}`}
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {passMenuOpen && (
              <div id="guest-pass-share-menu" className="persona-share-menu" role="menu" aria-label="ตัวเลือกบันทึกภาพ Guest Pass">
                <button
                  type="button"
                  role="menuitem"
                  onClick={async () => {
                    if (!passRef.current) return;
                    try {
                      await downloadGuestPass(passRef.current, pass);
                      setPassShareStatus("บันทึกภาพ Guest Pass แล้ว");
                      setPassMenuOpen(false);
                    } catch {
                      setPassShareStatus("ไม่สามารถสร้างภาพ Guest Pass ได้ในขณะนี้");
                    }
                  }}
                >
                  บันทึกรูป Guest Pass (PNG)
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={async () => {
                    if (!passRef.current) return;
                    try {
                      const mode = await shareOrDownloadGuestPass(passRef.current, pass);
                      setPassShareStatus(mode === "shared" ? "แชร์ Guest Pass แล้ว" : "บันทึกภาพ Guest Pass แล้ว");
                      setPassMenuOpen(false);
                    } catch {
                      setPassShareStatus("ไม่สามารถสร้างภาพ Guest Pass ได้ในขณะนี้");
                    }
                  }}
                >
                  แชร์ภาพตอนนี้
                </button>
              </div>
            )}
          </div>
          <button type="button" className="phase2-primary" onClick={() => { setPaused(false); setStage("closing"); setLine(0); }}>ต่อไป →</button>
        </div>
        {passShareStatus && <p className="privacy" role="status">{passShareStatus}</p>}
      </footer>
    </section>}
  </main>;
}
