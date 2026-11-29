"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { questionDialogue, responseDialogue, encounterReply, sceneIntroductions as intros } from "./story-dialogue";
import { PartyInteraction, DressCodePreview, ArtistLineup, EnergyTickets } from "./party-interactions";
import { VenuePlanner } from "./venue-planner";
import { FoodPlate } from "./food-plate";
import { ExplorationMap, zoneImage } from "./exploration-map";
import { PlanningBoard } from "./planning-board";
import { DreamPoster } from "./dream-poster";
import { PreferenceEditor } from "./preference-editor";
import { AvatarRenderer } from "../avatar/avatar-renderer";
import type { AvatarConfig } from "../avatar/config";
import { answerQuestion, chooseEncounters, initialDream, questions, sceneNames, sceneClock, recordEncounter, recordGreeting, sampleRankings, visitZone, chooseZoneAction, toggleSelection, exclusiveOptions, farewellCallback, priorityCallback, entranceCallback, partnerCallback, reopenAnswer, canAutoContinue, deriveEnding, nextQuestion, questionImportance, startReplay } from "./dream";
import { createPacer, readingDelay, sceneReadingDelay, type Speed } from "./pacing";
import "./dream.css";

const labels:Record<string,string> = {"300":"ไม่เกิน 300 บาท","500":"301–500 บาท","700":"501–700 บาท","1000":"701–1,000 บาท","1500":"1,001–1,500 บาท","2000":"1,501–2,000 บาท","2001+":"มากกว่า 2,000 บาท","unsure":"ยังไม่แน่ใจ / ไม่สะดวกตอบ"};
const dressLabels:Record<string,string> = {"กาลา":"Gala · ชุดทางการ", "สมาร์ตแคชชวล":"Smart Casual · สุภาพสบาย ๆ", "ย้อนยุค":"Retro · ย้อนยุค", "เสื้อช็อป":"Workshop Shirt · เสื้อช็อป", "แฟนซี":"Fancy Dress · แต่งแฟนซี", "ตามสบาย":"Anything Goes · ตามสบาย"};
const interactionNames:Record<string,string> = {days:"ปฏิทินวันว่าง",venue:"เลือกประเภทสถานที่นอกมหาวิทยาลัย",area:"แผนที่พื้นที่สมมติ",dress:"เลือกแนวการแต่งกายสำหรับงานจริง",food:"จัดจานในฝันของคุณ",drinks:"เมนูเครื่องดื่ม",zones:"แผนที่สำรวจงาน",energy:"ตั๋วพลังงานสามใบ",priorities:"สิ่งสำคัญที่คุณอยากเก็บไว้"};

export function DreamGame({ name, avatar }: {name:string; avatar:AvatarConfig}) {
  const [data,setData] = useState(initialDream);
  const [scene,setScene] = useState(0);
  const [replayMode,setReplayMode] = useState(false);
  const [encounterSeed,setEncounterSeed] = useState(66);
  const [intro,setIntro] = useState(true);
  const [encounterDone,setEncounterDone] = useState(false);
  const [entranceStep,setEntranceStep] = useState<"person"|"outfit"|"greeting">("person");
  const [imaginedOutfit,setImaginedOutfit] = useState<"casual"|"formal"|"gown">("casual");
  const [selection,setSelection] = useState<string[]>([]);
  const [skippedQuestions,setSkippedQuestions] = useState<Set<string>>(()=>new Set());
  const [text,setText] = useState("");
  const [error,setError] = useState("");
  const [responseLine,setResponseLine] = useState("");
  const [zoneVisit,setZoneVisit] = useState<string|null>(null);
  const [finished,setFinished] = useState(false);
  const [editingPreferences,setEditingPreferences] = useState(false);
  const [paused,setPaused] = useState(false);
  const [speed,setSpeed] = useState<Speed>(1);
  const playback = useRef({paused,speed});
  const [pacer] = useState(()=>createPacer(()=>setIntro(false)));
  const continueRef = useRef<ReturnType<typeof createPacer>|null>(null);
  useEffect(()=>{playback.current={paused,speed};},[paused,speed]);
  useEffect(()=>{if(!intro || finished){pacer.cancel();return;} pacer.schedule(sceneReadingDelay(intros[scene],1),playback.current.speed);if(playback.current.paused)pacer.pause();return ()=>pacer.cancel();},[scene,intro,finished,pacer]);
  useEffect(()=>{if(!intro || finished)return;pacer.pause();if(!paused)pacer.resume(speed);},[paused,speed,intro,finished,pacer]);
  const encounter = chooseEncounters(encounterSeed,data).find(item=>item.scene===scene);
  const pending = replayMode ? undefined : nextQuestion(scene,data,skippedQuestions);
  const showEncounter = Boolean(encounter && !encounterDone && (scene !== 6 || data.planning.energy));
  const nextScene = useCallback(()=>{ continueRef.current?.cancel(); if(scene===9){setFinished(true);return;} setScene(scene+1);setIntro(true);setEncounterDone(false);setEntranceStep("person");setSelection([]);setText("");setError("");setZoneVisit(null);setResponseLine(""); },[scene]);
  function submit() {
    if (!pending) return;
    const values = pending.type === "text" ? (pending.id === "artists" ? text.split(/[,，]/).map(v=>v.trim()).filter(Boolean) : text.trim() ? [text.trim()] : []) : selection;
    const next=answerQuestion(data,pending,values);
    if(!next){setError(pending.id === "budget_max" ? "งบสูงสุดต้องไม่น้อยกว่างบที่สบายใจ หรือเลือกยังไม่แน่ใจ" : pending.id === "artists" ? "คุณเลือกศิลปินได้ไม่เกิน 3 ชื่อ และแต่ละชื่อต้องไม่ซ้ำกัน" : "คุณตรวจสอบจำนวนและตัวเลือกอีกครั้ง");return;}
    setData(next);setResponseLine(responseDialogue(pending.id,values));setSelection([]);setText("");setError("");
  }
  const autoContinue = canAutoContinue({intro,encounterPending:showEncounter,questionPending:Boolean(pending),finished});
  useEffect(()=>{
    if (!autoContinue) return;
    const active=createPacer(nextScene);
    continueRef.current=active;
    active.schedule(Math.max(4000,readingDelay(responseLine,1)),playback.current.speed);
    if (playback.current.paused) active.pause();
    return ()=>{active.cancel();if(continueRef.current===active)continueRef.current=null;};
  },[autoContinue,responseLine,nextScene]);
  useEffect(()=>{const active=continueRef.current;if(!autoContinue || !active)return;active.pause();if(!paused)active.resume(speed);},[autoContinue,paused,speed]);
  const lastAnswered = !replayMode && [...questions].reverse().find(item=>item.scene===scene && item.id in data.planning);
  function editPrevious() {
    if (!lastAnswered) return;
    const previous=data.planning[lastAnswered.id];
    setSelection(lastAnswered.type === "text" ? [] : previous);
    setText(lastAnswered.type === "text" ? previous.join(", ") : "");
    setData(reopenAnswer(data,lastAnswered.id));
    setError("");
    setResponseLine("");
  }
  const available= pending?.options ?? [];
  const previousZone = useRef<string|null>(null);
  useEffect(()=>{
    const returning = Boolean(previousZone.current && !zoneVisit && pending?.id === "zones");
    previousZone.current = zoneVisit;
    const target = zoneVisit ? document.querySelector(".zone-experience") : returning ? document.querySelector(".exploration-hub") : null;
    if (target) window.scrollTo(0,Math.max(0,window.scrollY + target.getBoundingClientRect().top - 12));
    else window.scrollTo(0,0);
  },[scene,intro,showEncounter,pending?.id,zoneVisit]);
  const activeZoneImage=zoneImage(zoneVisit);
  return <main className={`dream-screen dream-scene-${scene}${zoneVisit ? " dream-zone-active" : ""}${scene === 9 && intro ? " dream-poster-scene" : ""}`} style={activeZoneImage ? {backgroundImage:`linear-gradient(#29254388,#292543df),url("${activeZoneImage}")`} : undefined}><header className="dream-header"><span>EN66 · คืนรวมรุ่นในจินตนาการ</span><span>{finished ? "จบ Phase 3" : `${scene+1} / 10`}</span></header>
    <div className="dream-layout"><aside className="dream-character"><AvatarRenderer config={avatar}/><div className="dream-character-meta"><p>{name}</p><small>{sceneClock(scene)}</small></div></aside>
      <section className="dream-card" data-question-id={!intro && !showEncounter ? pending?.id : undefined} aria-live="polite">{finished ? editingPreferences ? <PreferenceEditor data={data} onSave={setData} onClose={()=>setEditingPreferences(false)} /> : <><p className="dream-kicker">PHASE 3 COMPLETE</p><h1>คืนนี้มีเรื่อง... แล้วเจอกันบทถัดไป</h1><p>ทุกอย่างเป็นเรื่องจำลอง การตอบไม่ได้ยืนยันการเข้าร่วมงานจริง ข้อมูลอยู่ในหน่วยความจำเท่านั้นและจะหายเมื่อรีเฟรช การเล่นใหม่เก็บคำตอบเดิมไว้และไม่ถามซ้ำ</p><button type="button" onClick={()=>setEditingPreferences(true)}>แก้ไขความเห็นเกี่ยวกับงาน</button><button onClick={()=>{setData(previous=>startReplay(previous));setReplayMode(true);setEncounterSeed(previous=>previous+1);setSkippedQuestions(new Set());setScene(0);setIntro(true);setEncounterDone(false);setResponseLine("");setFinished(false);}}>เล่นเรื่องนี้ใหม่ (เก็บชื่อและอวตาร)</button></> : <>
        <p className="dream-kicker">ฉากที่ {scene+1} · {sceneNames[scene]}</p>
        {intro ? <><h1>{sceneNames[scene]}</h1>{scene===9 && <DreamPoster name={name} avatar={avatar} theme={data.planning.theme?.[0]} />}<p>{intros[scene]}</p>{scene===5 && entranceCallback(data,"concert") && <p>{entranceCallback(data,"concert")}</p>}{scene===8 && entranceCallback(data,"farewell") && <p>{entranceCallback(data,"farewell")}</p>}{scene===8 && <div className="character-response"><strong>{deriveEnding(data).title}</strong><p>{deriveEnding(data).text}</p></div>}{scene===8 && farewellCallback(data) && <p>{farewellCallback(data)}</p>}{scene===8 && partnerCallback(data) && <p>{partnerCallback(data)}</p>}{scene===8 && priorityCallback(data) && <p>{priorityCallback(data)}</p>}<div className="dream-playback"><button onClick={()=>setPaused(value=>!value)}>{paused?"เล่นต่อ":"หยุดชั่วคราว"}</button><label>ความเร็ว <select aria-label="ความเร็วเรื่องราว" value={speed} onChange={event=>setSpeed(Number(event.target.value) as Speed)}><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label><button onClick={()=>setIntro(false)}>เริ่มฉาก →</button></div></> : encounter && showEncounter ? <><h2>เรื่องเล็ก ๆ ระหว่างทาง</h2>{encounter.id === "entrance" && entranceStep !== "person" ? <>{entranceStep === "outfit" ? <><p>คุณนึกภาพว่าเพื่อนในจินตนาการแต่งตัวแบบไหน?</p><div className="dream-options">{([["casual","สบาย ๆ"],["formal","ชุดสูท"],["gown","ชุดราตรี"]] as const).map(([id,label])=><button key={id} onClick={()=>{setImaginedOutfit(id);setEntranceStep("greeting");}}>{label}</button>)}</div></> : <><p>คุณเห็นตัวละครสมมติที่นึกถึงแล้ว จะทักทายอย่างไร?</p><div className="encounter-avatar"><AvatarRenderer config={{...avatar,fur:"cream",outfit:imaginedOutfit,expression:"smile",accessory:"none"}} /></div><div className="dream-options">{["โบกมือทักทาย","เดินเข้าไปคุย","ยิ้มให้จากตรงนี้"].map(greeting=><button key={greeting} onClick={()=>{setData(previous=>recordGreeting(previous,imaginedOutfit,greeting));setResponseLine(encounterReply(greeting,encounter.id));setEncounterDone(true);}}>{greeting}</button>)}</div></>}</> : <><p>{encounter.prompt}</p><div className="dream-options">{encounter.choices.map(choice=><button key={choice} onClick={()=>{setData(recordEncounter(data,choice,scene));setResponseLine(encounterReply(choice,encounter.id));if(encounter.id === "entrance" && choice!=="อาหารก่อนเลย") setEntranceStep("outfit"); else setEncounterDone(true);}}>{choice}</button>)}</div></>}<button type="button" className="encounter-skip" onClick={()=>{setEncounterDone(true);setResponseLine("");}}>ข้ามเรื่องนี้</button></> : pending ? <>{!zoneVisit && <>{responseLine && <p className="character-response">{responseLine}</p>}{questionDialogue[pending.id] && <p className="character-speech"><strong>{questionDialogue[pending.id].speaker}</strong> “{questionDialogue[pending.id].text}”</p>}<h2>{pending.prompt}</h2></>}{pending.id === "artist_premium" && <p>ศิลปินที่คุณเสนอ: {data.planning.artists?.join(" / ")} · เป็นคำถามสมมติ ไม่มีข้อเสนอหรือการจองจริง</p>}
          {pending.type === "text" ? <>{(pending.id === "theme" || pending.id === "artists") && <div className="ranking-suggestions"><h3>เพื่อน ๆ คุณสนใจสิ่งนี้</h3><p className="dream-hint">ข้อมูลตัวอย่างเพื่อสาธิตเท่านั้น ไม่ใช่ผลตอบจากเพื่อนหรือผลโหวตจริง</p><ol>{sampleRankings[pending.id === "theme" ? "themes" : "artists"].items.map(item=><li key={item.value}><button type="button" onClick={()=>{setError("");setText(previous=>pending.id === "artists" && previous.trim() ? `${previous.trim()}, ${item.value}` : item.value);}}>{item.value}</button></li>)}</ol>{pending.id === "theme" && <button type="button" onClick={()=>{setText("ไม่เจาะจง");setError("");}}>ไม่เจาะจง</button>}</div>}<textarea aria-label={pending.prompt} maxLength={pending.id === "theme" ? 120 : 300} value={text} onChange={e=>{setText(e.target.value);setError("");}} placeholder={pending.id === "theme" ? "พิมพ์ธีมของคุณเองได้เลย" : undefined} />{pending.id === "theme" && <div className="theme-preview" aria-label="ตัวอย่างป้ายธีมสมมติ"><small>ป้ายธีมสมมติ</small><strong>{text.trim() || "ไอเดียของคุณจะปรากฏตรงนี้"}</strong></div>}{pending.id === "artists" && <ArtistLineup artists={text.split(/[,，]/).map(v=>v.trim()).filter(Boolean)} onChange={artists=>{setText(artists.join(", "));setError("");}} />}</> : <>{!zoneVisit && <p className="interaction-label">{interactionNames[pending.id]}</p>}{pending.id === "energy" ? <EnergyTickets options={available} selected={selection} onToggle={option=>{setError("");setSelection(previous=>toggleSelection(pending,previous,option));}} /> : (pending.id === "period" || pending.id === "days") ? <PlanningBoard kind={pending.id} options={available} selected={selection} onToggle={option=>{setError("");setSelection(previous=>toggleSelection(pending,previous,option));}} /> : pending.id === "food" ? <FoodPlate options={available} selected={selection} onToggle={option=>{setError("");setSelection(previous=>previous.includes(option) ? previous.filter(value=>value!==option) : [...previous,option]);}} /> : pending.id === "zones" ? <ExplorationMap options={available} selected={selection} visited={data.story.visitedZones} actions={data.story.zoneActions} active={zoneVisit} onVisit={zone=>{setZoneVisit(zone);setData(previous=>visitZone(previous,zone));}} onReturn={()=>setZoneVisit(null)} onAction={(zone,action)=>setData(previous=>chooseZoneAction(previous,zone,action))} onToggle={option=>setSelection(previous=>toggleSelection(pending,previous,option))} /> : (pending.id === "venue" || pending.id === "area" || pending.id === "transport") ? <VenuePlanner kind={pending.id} options={available} selected={selection} onSelect={option=>{setError("");setSelection([option]);}} /> : (pending.id === "drinks" || pending.id === "genres" || pending.id === "performance" || pending.id === "budget_comfort" || pending.id === "budget_max" || pending.id === "priorities") ? <PartyInteraction kind={pending.id} options={available} selected={selection} comfortable={data.planning.budget_comfort?.[0]} labels={labels} exclusive={exclusiveOptions[pending.id]} max={pending.type === "multi" ? pending.max : undefined} onToggle={option=>{setError("");setSelection(previous=>toggleSelection(pending,previous,option));}} /> : <div className={`dream-options interaction-${pending.id}`}>{available.map(option=><button key={option} aria-pressed={selection.includes(option)} disabled={pending.type === "multi" && !selection.includes(option) && selection.length >= (pending.max ?? Infinity) && !(exclusiveOptions[pending.id] ?? []).includes(option)} onClick={()=>{setError("");setSelection(previous=>toggleSelection(pending,previous,option));}}>{pending.id === "dress" ? <><DressCodePreview option={option}/><span>{dressLabels[option]}</span></> : labels[option] ?? option}</button>)}</div>}</>}
          {!zoneVisit && pending.type === "multi" && pending.id !== "energy" && <p className="dream-hint">คุณเลือกได้สูงสุด {pending.max} ตัวเลือก · คุณเลือกแล้ว {selection.length}</p>}{error && <p role="alert">{error}</p>}
          {!zoneVisit && questionImportance(pending) === "optional" && <button type="button" onClick={()=>{setSkippedQuestions(previous=>new Set(previous).add(pending.id));setSelection([]);setText("");setError("");setResponseLine("");}}>ข้ามคำถามเพิ่มเติม</button>}
          {!zoneVisit && <button className="dream-next" disabled={!pending.optional && (pending.type === "text" ? !text.trim() : selection.length===0)} onClick={submit}>ยืนยัน →</button>}</> : <>{responseLine && <p className="character-response">{responseLine}</p>}<p>พร้อมไปฉากต่อไปแล้ว</p><div className="dream-playback"><button onClick={()=>setPaused(value=>!value)}>{paused?"เล่นต่อ":"หยุดชั่วคราว"}</button><label>ความเร็ว <select aria-label="ความเร็วเรื่องราว" value={speed} onChange={event=>setSpeed(Number(event.target.value) as Speed)}><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label><button onClick={nextScene}>ไปต่อ →</button></div></>}
      </>}{!finished && !intro && !showEncounter && !zoneVisit && lastAnswered && <button type="button" className="edit-previous" onClick={editPrevious}>แก้ไขคำตอบก่อนหน้า</button>}</section></div></main>;
}
