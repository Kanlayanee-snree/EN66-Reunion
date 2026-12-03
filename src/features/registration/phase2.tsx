"use client";
import { useEffect, useState } from "react";
import { AvatarRenderer } from "../avatar/avatar-renderer";
import { accessoryOptions, expressionOptions, furOptions, initialAvatar, outfitOptions, randomizeAvatar, type AvatarConfig } from "../avatar/config";
import { initialRegistration, provisionalMajors, registrationValid, setLuckyDraw, guestPassData } from "./registration";
import { readingDelay, type Speed } from "../story/pacing";
import { DreamGame } from "../story/dream-game";
import { NpcAvatar, speakerToNpcId } from "../story/npc-sprites";
import "../shared/en66-theme.css";
import "./phase2.css";

const registrationChat = [["เพื่อน A","ก่อนอื่นลงทะเบียนก่อนนะ"],["เรา","อ้าว ต้องลงทะเบียนด้วยเหรอ"],["เพื่อน A","เออ จะได้รู้ว่าใครเป็นใคร"],["เพื่อน B","เรียนด้วยกันมาตั้งหลายปี ยังจำชื่อกันไม่ครบเลย"],["เพื่อน C","บางคนจำได้แต่หน้า 555"],["เหรัญญิก","ลงทะเบียนฟรี ยังไม่เก็บเงิน"],["เรา","ยังไม่ได้ถามเลย..."]];
const dressingChat = [["บรรยาย","ไม่รู้ว่ามาอยู่ที่นี่ได้ยังไง แต่ดูเหมือนว่าจะมีคนเตรียมชุดไว้ให้แล้ว"],["เรา","เดี๋ยว งานจัดวันนี้เลยเหรอ"],["เพื่อน A","ยัง นี่แค่จำลองให้ดู"],["เรา","ลงทุนเนอะ"],["เพื่อน A","แต่งตัวไปก่อน อย่าถามเยอะ"]];
const closingChat = [["เพื่อน A","พร้อมยัง"],["เรา","พร้อมละ งานอยู่ไหน"],["เพื่อน A","นั่นแหละ เรื่องแรกที่ต้องช่วยกันคิด"],["เรา","..."]];
type Stage = "intro" | "attachment" | "registration" | "dressing-intro" | "wardrobe" | "pass" | "closing" | "end";
export function Phase2({ initialStage = "intro" }: { initialStage?: "intro" | "registration" } = {}) {
  const [stage, setStage] = useState<Stage>(initialStage);
  const [line, setLine] = useState(0);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState<Speed>(1);
  const [registration, setRegistration] = useState(initialRegistration);
  const [avatar, setAvatar] = useState<AvatarConfig>(initialAvatar);
  const script = stage === "intro" ? registrationChat : stage === "dressing-intro" ? dressingChat : stage === "closing" ? closingChat : [];
  const current = script[line];
  useEffect(() => {
    if (!current || paused) return;
    const timer = setTimeout(() => {
      if (line + 1 < script.length) setLine(value => value + 1);
      else { setLine(0); setStage(stage === "intro" ? "attachment" : stage === "dressing-intro" ? "wardrobe" : "end"); }
    }, readingDelay(current[1], speed));
    return () => clearTimeout(timer);
  }, [current, line, paused, script.length, speed, stage]);
  const effective = registration;
  const pass = guestPassData(effective);
  const reaction = outfitOptions.find(option => option.id === avatar.outfit)!.reaction;
  function finishScript() { setLine(0); setStage(stage === "intro" ? "attachment" : stage === "dressing-intro" ? "wardrobe" : "end"); }
  if (stage === "end") return <DreamGame name={pass.name} avatar={avatar} />;
  return <main className={`phase2 ${["dressing-intro","wardrobe","pass","closing","end"].includes(stage) ? "phase2-dressing" : "phase2-phone"}`}>
    <header className="phase2-header">EN66 · LOCAL PREVIEW</header>
    {current && <section className={`phase2-dialogue ${stage === "intro" ? "phase2-chat" : ""}`} aria-live="polite">{stage === "intro" ? <><p className="phase2-kicker">EN66 · แชตก่อนเริ่มงาน</p><div className="phase2-chat-history">{script.slice(0,line+1).map(([speaker,message], index) => <div className={`phase2-chat-row ${speaker === "เรา" ? "phase2-own" : ""}`} key={index}><span className="phase2-chat-avatar" aria-hidden="true"><NpcAvatar id={speakerToNpcId(speaker)} size={32} /></span><p><strong>{speaker}</strong><br />{message}</p></div>)}</div></> : <><strong>{current[0]}</strong><p>{current[1]}</p></>}<div className="phase2-actions"><button onClick={() => setPaused(value => !value)}>{paused ? "เล่นต่อ" : "หยุดชั่วคราว"}</button><label>ความเร็ว <select aria-label="ความเร็วการเล่น" value={speed} onChange={event => setSpeed(Number(event.target.value) as Speed)}><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label><button onClick={finishScript}>ข้ามบทสนทนา</button></div></section>}
    {stage === "attachment" && <section className="phase2-card"><p>เพื่อน A ส่งไฟล์แนบ</p><button className="phase2-primary" onClick={() => setStage("registration")}>เปิด EN66 Guest Registration</button></section>}
    {stage === "registration" && <section className="phase2-card registration-card"><p className="phase2-kicker">EN66 GUEST REGISTRATION</p><h1>ทำความรู้จักกันหน่อย</h1><p>ก่อนจะไปป่วนงานรวมรุ่น</p><form onSubmit={event => { event.preventDefault(); if (registrationValid(effective)) { setStage("dressing-intro"); setLine(0); } }}>
      <label>ชื่อหรือชื่อเล่น <small>เพื่อเรียกคุณในบัตรจำลอง</small><input autoComplete="off" required value={registration.name} onChange={event => setRegistration({ ...registration, name:event.target.value })} /></label>
      <label>สาขาวิศวกรรม <small>เพื่อแสดงสาขาบนบัตร</small><select required value={registration.major} onChange={event => setRegistration({ ...registration, major:event.target.value })}><option value="">คุณเลือกสาขา</option>{provisionalMajors.map(major => <option key={major}>{major}</option>)}</select></label>
      <label className="checkbox"><input type="checkbox" checked={registration.luckyDraw} onChange={event => setRegistration(setLuckyDraw(registration, event.target.checked))} /> สนใจร่วม Lucky Draw (ไม่บังคับ)</label>
      {registration.luckyDraw && <label>เลขท้ายรหัสนักศึกษา 4 หลัก <small>สำหรับสิทธิ์ลุ้นรางวัลในอนาคตเท่านั้น กติกายังไม่ยืนยัน</small><input inputMode="numeric" autoComplete="off" maxLength={4} pattern="[0-9]{4}" value={registration.digits} onChange={event => setRegistration({ ...registration, digits:event.target.value.replace(/[^0-9]/g, "").slice(0,4) })} /></label>}
      <p className="privacy">ข้อมูลอยู่ในหน่วยความจำของหน้านี้เท่านั้น ไม่ถูกบันทึกหรือส่งออก การเล่นไม่ใช่การยืนยันเข้าร่วมงานจริง ยังไม่มีการจับรางวัล</p><button className="phase2-primary" disabled={!registrationValid(effective)}>ไปแต่งตัวกัน</button>
    </form></section>}
    {stage === "wardrobe" && <section className="wardrobe"><div className="wardrobe-preview"><p className="phase2-kicker">DRESSING ROOM</p><h1>คืนนี้คุณจะแต่งตัวอย่างไรดี</h1><AvatarRenderer config={avatar} /><p className="reaction">“{reaction}”</p></div><div className="wardrobe-controls">
      {([{key:"fur",label:"สีขน",options:furOptions},{key:"outfit",label:"ชุด",options:outfitOptions},{key:"expression",label:"สีหน้า",options:expressionOptions},{key:"accessory",label:"เครื่องประดับ",options:accessoryOptions}] as const).map(group => <fieldset key={group.key}><legend>{group.label}</legend><div className="option-list">{group.options.map(option => <button key={option.id} type="button" aria-pressed={avatar[group.key] === option.id} onClick={() => setAvatar({ ...avatar, [group.key]:option.id })}>{group.key === "fur" && <span className={`fur-swatch fur-swatch-${option.id}`} aria-hidden="true" />}{option.label}</button>)}</div></fieldset>)}
      <div className="phase2-actions"><button onClick={() => setAvatar(randomizeAvatar())}>สุ่มชุด</button><button onClick={() => setAvatar(initialAvatar)}>รีเซ็ต</button><button className="phase2-primary" onClick={() => setStage("pass")}>รับ Guest Pass</button></div></div></section>}
    {stage === "pass" && <section className="guest-pass guest-pass-ticket" aria-label="EN66 Guest Pass">
      <div className="pass-foil-sweep" aria-hidden="true" />
      <svg className="pass-filigree pass-filigree-tl" viewBox="0 0 36 36" aria-hidden="true"><path d="M4 26 V8 Q4 4 8 4 H26 M10 10 H18 M10 10 V18" fill="none" stroke="#f4ca83" strokeWidth="2.2" strokeLinecap="round" /></svg>
      <svg className="pass-filigree pass-filigree-tr" viewBox="0 0 36 36" aria-hidden="true"><path d="M32 26 V8 Q32 4 28 4 H10 M26 10 H18 M26 10 V18" fill="none" stroke="#f4ca83" strokeWidth="2.2" strokeLinecap="round" /></svg>
      <header className="pass-ribbon">
        <span className="phase2-kicker">EN66 · DREAM PARTY</span>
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
        <button className="phase2-primary" onClick={() => { setStage("closing"); setLine(0); }}>ไปต่อ</button>
      </footer>
    </section>}
  </main>;
}
