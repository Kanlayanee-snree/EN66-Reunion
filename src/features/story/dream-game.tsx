"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { questionDialogue, responseDialogue, encounterReply, sceneIntroductions as intros } from "./story-dialogue";
import { PartyInteraction, DressCodePreview, ArtistLineup, EnergyTickets } from "./party-interactions";
import { ThemeControls } from "./theme-controls";
import { VenuePlanner } from "./venue-planner";
import { FoodPlate } from "./food-plate";
import { TravelEnvironment, VenueEnvironment } from "./travel-scene";
import { ConcertEnvironment } from "./concert-environment";
import { BudgetDesk } from "./budget-desk";
import { FarewellGallery } from "./farewell-gallery";
import { BeverageCounter } from "./beverage-counter";
import { ExplorationMap } from "./exploration-map";
import { PlanningNotification } from "./planning-notification";
import { PlanningBoard } from "./planning-board";
import { DreamPoster } from "./dream-poster";
import { PostgameHub } from "./postgame-hub";
import { SceneStage, sceneTheme, type SceneVisualState } from "./scene-stage";
import { collectPhoto, collectRun, initialSession } from "./session";
import { AvatarRenderer, type BearPose } from "../avatar/avatar-renderer";
import type { AvatarConfig } from "../avatar/config";
import { NpcAvatar, speakerToNpcId, type NpcId } from "./npc-sprites";
import { answerQuestion, chooseEncounters, shouldOfferEncounter, initialDream, questions, sceneNames, recordEncounter, recordGreeting, sampleRankings, visitZone, chooseZoneAction, toggleSelection, exclusiveOptions, farewellCallback, priorityCallback, entranceCallback, partnerCallback, reopenAnswer, canAutoContinue, deriveEnding, deriveMission, nextQuestion, questionImportance, startReplay, zoneFriendCallback, deriveFriendships, deriveFriendArc, deriveEncounterConsequence, relationshipOptions, chooseRelationship, zoneFriends, type ZoneFriend } from "./dream";
import { createPacer, readingDelay, sceneReadingDelay, scenePassage, type Speed } from "./pacing";
import "../shared/en66-theme.css";
import "./dream.css";

const labels:Record<string,string> = {"300":"ไม่เกิน 300 บาท","500":"301–500 บาท","700":"501–700 บาท","1000":"701–1,000 บาท","1500":"1,001–1,500 บาท","2000":"1,501–2,000 บาท","2001+":"มากกว่า 2,000 บาท","unsure":"ยังไม่แน่ใจ / ไม่สะดวกตอบ"};
const dressLabels:Record<string,string> = {"กาลา":"Gala · ชุดทางการ", "สมาร์ตแคชชวล":"Smart Casual · สุภาพสบาย ๆ", "ย้อนยุค":"Retro · ย้อนยุค", "เสื้อช็อป":"Workshop Shirt · เสื้อช็อป", "แฟนซี":"Fancy Dress · แต่งแฟนซี", "ตามสบาย":"Anything Goes · ตามสบาย"};
const interactionNames:Record<string,string> = {days:"ปฏิทินวันว่าง",venue:"เลือกประเภทสถานที่นอกมหาวิทยาลัย",area:"แผนที่พื้นที่สมมติ",dress:"เลือกแนวการแต่งกายสำหรับงานจริง",food:"จัดจานในฝันของคุณ",drinks:"เมนูเครื่องดื่ม",zones:"แผนที่สำรวจงาน",energy:"ตั๋วพลังงานสามใบ",priorities:"สิ่งสำคัญที่คุณอยากเก็บไว้"};

function SentenceReveal({ text }: { text: string }) {
  const parts = text.split(/(?<=[!?])\s+|\s+(?=เพื่อน|คุณ|แต่|ก่อน|ตอนนี้|เพลง|เสียง)/).filter(Boolean);
  return <>{parts.map((part, index) => <span key={index} className="narration-sentence" style={{ ["--sentence-i" as string]: index }}>{part}{index < parts.length - 1 ? " " : ""}</span>)}</>;
}

export function DreamGame({ name, avatar }: {name:string; avatar:AvatarConfig}) {
  const [data,setData] = useState(initialDream);
  const [currentAvatar,setCurrentAvatar] = useState(avatar);
  const [scene,setScene] = useState(0);
  const [replayMode,setReplayMode] = useState(false);
  const [replayExplorationDone,setReplayExplorationDone] = useState(false);
  const [encounterSeed,setEncounterSeed] = useState(66);
  const [intro,setIntro] = useState(true);
  const [encounterDone,setEncounterDone] = useState(false);
  const [relationshipDone,setRelationshipDone] = useState(false);
  const [relationshipFriendId,setRelationshipFriendId] = useState<ZoneFriend["id"]|null>(null);
  const [entranceStep,setEntranceStep] = useState<"person"|"outfit"|"greeting">("person");
  const [imaginedOutfit,setImaginedOutfit] = useState<"casual"|"formal"|"gown">("casual");
  const [selection,setSelection] = useState<string[]>([]);
  const [skippedQuestions,setSkippedQuestions] = useState<Set<string>>(()=>new Set());
  const [text,setText] = useState("");
  const [error,setError] = useState("");
  const [responseLine,setResponseLine] = useState("");
  const [zoneVisit,setZoneVisit] = useState<string|null>(null);
  const [finished,setFinished] = useState(false);
  const [session,setSession] = useState(initialSession);
  const [roam,setRoam] = useState(initialDream);
  const [paused,setPaused] = useState(false);
  const [speed,setSpeed] = useState<Speed>(1);
  const playback = useRef({paused,speed});
  const [pacer] = useState(()=>createPacer(()=>setIntro(false)));
  const continueRef = useRef<ReturnType<typeof createPacer>|null>(null);
  const introTimingText=scenePassage(intros[scene],[
    scene > 0 ? deriveEncounterConsequence(data,scene-1)?.text : null,
    scene === 5 ? zoneFriendCallback(data,"concert") : null,
    scene === 5 ? entranceCallback(data,"concert") : null,
    scene === 6 ? zoneFriendCallback(data,"mission") : null,
    scene === 8 ? zoneFriendCallback(data,"farewell") : null,
    scene === 8 ? entranceCallback(data,"farewell") : null,
    scene === 8 ? deriveEnding(data).text : null,
    scene === 8 ? deriveMission(data)?.text : null,
    ...(scene === 8 ? deriveFriendships(data).map(friend=>deriveFriendArc(data,friend.id)?.resolution) : []),
    scene === 8 ? farewellCallback(data) : null,
    scene === 8 ? partnerCallback(data) : null,
    scene === 8 ? priorityCallback(data) : null,
  ]);
  useEffect(()=>{playback.current={paused,speed};},[paused,speed]);
  useEffect(()=>{if(!intro || finished){pacer.cancel();return;} pacer.schedule(sceneReadingDelay(introTimingText,1),playback.current.speed);if(playback.current.paused)pacer.pause();return ()=>pacer.cancel();},[scene,intro,finished,pacer,introTimingText]);
  useEffect(()=>{if(!intro || finished)return;pacer.pause();if(!paused)pacer.resume(speed);},[paused,speed,intro,finished,pacer]);
  const encounter = chooseEncounters(encounterSeed,data).find(item=>item.scene===scene);
  const pending = replayMode ? undefined : nextQuestion(scene,data,skippedQuestions);
  const replayExploring = replayMode && scene === 4 && !replayExplorationDone;
  const availableFriends=deriveFriendships(data).filter(friend=>friend.status === "shared" || friend.status === "quiet");
  const relationshipFriend=availableFriends.find(friend=>friend.id === relationshipFriendId) ?? availableFriends[0];
  const showRelationship=scene === 6 && !relationshipDone && Boolean(relationshipFriend);
  const showEncounter = Boolean(encounter && shouldOfferEncounter(encounterSeed,scene) && !encounterDone && !showRelationship);
  const nextScene = useCallback(()=>{ continueRef.current?.cancel(); if(scene===9){setSession(previous=>collectRun(previous,data,encounterSeed));setFinished(true);return;} setScene(scene+1);setIntro(true);setEncounterDone(false);setRelationshipDone(false);setRelationshipFriendId(null);setEntranceStep("person");setSelection([]);setText("");setError("");setZoneVisit(null);setResponseLine(""); },[scene,data,encounterSeed]);
  function submit() {
    if (!pending) return;
    const values = pending.type === "text" ? (pending.id === "artists" ? text.split(/[,，]/).map(v=>v.trim()).filter(Boolean) : text.trim() ? [text.trim()] : []) : selection;
    const next=answerQuestion(data,pending,values);
    if(!next){setError(pending.id === "budget_max" ? "งบสูงสุดต้องไม่น้อยกว่างบที่สบายใจ หรือเลือกยังไม่แน่ใจ" : pending.id === "artists" ? "คุณเลือกศิลปินได้ไม่เกิน 3 ชื่อ และแต่ละชื่อต้องไม่ซ้ำกัน" : "คุณตรวจสอบจำนวนและตัวเลือกอีกครั้ง");return;}
    setData(next);setResponseLine(responseDialogue(pending.id,values));setSelection([]);setText("");setError("");
  }
  const autoContinue = canAutoContinue({intro,encounterPending:showEncounter || showRelationship,questionPending:Boolean(pending) || replayExploring,finished});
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
  const currentPeriod = pending?.id === "period" ? selection[0] : data.planning.period?.[0];
  const currentDays = pending?.id === "days" ? selection : data.planning.days;
  const currentTheme = pending?.id === "theme" ? text : data.planning.theme?.[0];
  const currentFood = pending?.id === "food" ? selection : data.planning.food;
  const currentDrinks = pending?.id === "drinks" ? selection : data.planning.drinks;
  const currentEnergy = pending?.id === "energy" ? selection : data.planning.energy;
  const currentGenres = pending?.id === "genres" ? selection : data.planning.genres;
  const currentPerf = pending?.id === "performance" ? selection[0] : data.planning.performance?.[0];
  const currentTransport = pending?.id === "transport" ? selection[0] : data.planning.transport?.[0];
  const currentVenue = pending?.id === "venue" ? selection[0] : data.planning.venue?.[0];
  const currentArea = pending?.id === "area" ? selection[0] : data.planning.area?.[0];
  const visualState:SceneVisualState = {
    period: currentPeriod,
    days: currentDays,
    theme: currentTheme,
    venue: currentVenue,
    area: currentArea,
    transport: currentTransport,
    food: currentFood,
    drinks: currentDrinks,
    genres: currentGenres,
    performance: currentPerf,
    energy: currentEnergy,
    visitedZones: data.story.visitedZones,
    endingTitle: scene === 8 ? deriveEnding(data).title : undefined,
  };
  const bearPose:BearPose = scene === 2 ? (intro || showEncounter ? "wave" : "talk") : scene === 3 ? (pending?.id === "drinks" ? "drink" : pending?.id === "food" || pending?.id === "catering" ? "eat" : "talk") : scene === 4 ? (zoneVisit === "Dance Floor" ? "dance" : zoneVisit === "Chill Zone" ? "sit" : zoneVisit ? "cheer" : "walk") : scene === 6 ? (currentEnergy?.includes("นั่งพัก") ? "sit" : pending?.id === "energy" || showRelationship ? "cheer" : "think") : scene === 8 ? "wave" : "stand";
  const activeZoneFriend = zoneVisit ? zoneFriends.find(f => f.zone === zoneVisit)?.id : null;
  const activeNpc:NpcId|null = finished ? null : scene === 2 ? "friendA" : scene === 3 ? "khao" : scene === 4 ? (activeZoneFriend ?? "friendA") : scene === 6 ? (relationshipFriend?.id ?? "ton") : scene === 8 ? (availableFriends[0]?.id ?? "friendA") : null;
  const exploringZones = !intro && !finished && !showEncounter && !showRelationship && (pending?.id === "zones" || replayExploring);
  const zoneWorld = exploringZones ? <ExplorationMap options={pending?.id === "zones" ? available : questions.find(item=>item.id === "zones")?.options ?? []} selected={replayExploring ? [] : selection} visited={data.story.visitedZones} actions={data.story.zoneActions} active={zoneVisit} avatar={currentAvatar} paused={paused} speed={speed} onPausedChange={setPaused} onPhoto={avatar=>setSession(previous=>collectPhoto(previous,avatar))} allowPreferences={!replayExploring} onVisit={zone=>{setZoneVisit(zone);setData(previous=>visitZone(previous,zone));}} onReturn={()=>setZoneVisit(null)} onAction={(zone,action)=>setData(previous=>chooseZoneAction(previous,zone,action))} onToggle={option=>{if(pending?.id === "zones")setSelection(previous=>toggleSelection(pending,previous,option));}} /> : null;
  const sceneWorld = scene === 0 && intro && !finished ? <PlanningNotification/> : scene === 0 && autoContinue && data.planning.days ? <PlanningBoard kind="days" options={questions.find(item=>item.id === "days")?.options ?? []} selected={data.planning.days} onToggle={()=>{}} confirmed avatar={currentAvatar}/> : scene === 8 && !finished ? <FarewellGallery state={data} paused={paused} speed={speed} instant={!intro}/> : scene === 7 && !intro && !finished && !showEncounter && !showRelationship ? <BudgetDesk comfortable={data.planning.budget_comfort?.[0]} maximum={data.planning.budget_max?.[0]} draft={(pending?.id === "budget_comfort" || pending?.id === "budget_max") ? selection[0] : undefined} labels={labels}/> : zoneWorld ?? (!intro && !finished && !showEncounter && !showRelationship && pending
    ? pending.id === "period" || pending.id === "days"
      ? <PlanningBoard kind={pending.id} options={available} selected={selection} avatar={currentAvatar} onToggle={option=>{setError("");setSelection(previous=>toggleSelection(pending,previous,option));}} />
      : pending.id === "area" ? <VenuePlanner kind="area" options={available} selected={selection} onSelect={option=>{setError("");setSelection([option]);}} /> : (pending.id === "genres" || pending.id === "performance" || pending.id === "artists") ? <ConcertEnvironment genres={currentGenres} performance={currentPerf} artists={(pending.id === "artists" ? text.split(/[,，]/).map(value=>value.trim()).filter(Boolean) : data.planning.artists ?? [])}/> : pending.id === "energy" ? <EnergyTickets options={available} selected={selection} onToggle={option=>{setError("");setSelection(previous=>toggleSelection(pending,previous,option));}} /> : pending.id === "food" ? <FoodPlate options={available} selected={selection} avatar={currentAvatar} onToggle={option=>{setError("");setSelection(previous=>previous.includes(option) ? previous.filter(value=>value!==option) : [...previous,option]);}} /> : pending.id === "drinks" ? <BeverageCounter selected={selection} avatar={currentAvatar}/> : pending.id === "transport" ? <TravelEnvironment choice={selection[0]} avatar={currentAvatar}/> : null
    : null);
  const venueActive = !intro && !finished && !showEncounter && !showRelationship && (pending?.id === "venue" || (scene === 1 && autoContinue));
  const themeActive = scene === 2 && !intro && !finished && !showEncounter && pending?.id === "theme";
  const travelActive = !intro && !finished && !showEncounter && !showRelationship && pending?.id === "transport";
  const introduction=<section className="dream-card scene-narration" data-scene-theme={sceneTheme(scene)} aria-live="polite"><div className="scene-copy" tabIndex={0} role="region" aria-label="บทบรรยายฉาก"><p className="dream-kicker">ฉากที่ {scene+1} · {sceneNames[scene]}</p><h1>{sceneNames[scene]}</h1>{scene===9 && <DreamPoster name={name} avatar={currentAvatar} theme={data.planning.theme?.[0]} />}<p><SentenceReveal text={intros[scene]} /></p>{scene > 0 && deriveEncounterConsequence(data,scene-1) && <p><SentenceReveal text={deriveEncounterConsequence(data,scene-1)!.text} /></p>}{scene===5 && zoneFriendCallback(data,"concert") && <p>{zoneFriendCallback(data,"concert")}</p>}{scene===5 && entranceCallback(data,"concert") && <p>{entranceCallback(data,"concert")}</p>}{scene===6 && zoneFriendCallback(data,"mission") && <p>{zoneFriendCallback(data,"mission")}</p>}{scene===8 && zoneFriendCallback(data,"farewell") && <p>{zoneFriendCallback(data,"farewell")}</p>}{scene===8 && entranceCallback(data,"farewell") && <p>{entranceCallback(data,"farewell")}</p>}{scene===8 && <div className="character-response"><strong>{deriveEnding(data).title}</strong><p>{deriveEnding(data).text}</p></div>}{scene===8 && deriveMission(data) && <p>{deriveMission(data)?.text}</p>}{scene===8 && deriveFriendships(data).map(friend=>{const arc=deriveFriendArc(data,friend.id);return arc ? <p key={friend.id}>{arc.resolution}</p> : null;})}{scene===8 && farewellCallback(data) && <p>{farewellCallback(data)}</p>}{scene===8 && partnerCallback(data) && <p>{partnerCallback(data)}</p>}{scene===8 && priorityCallback(data) && <p>{priorityCallback(data)}</p>}</div><div className="dream-playback"><button onClick={()=>setPaused(value=>!value)}>{paused?"เล่นต่อ":"หยุดชั่วคราว"}</button><label>ความเร็ว <select aria-label="ความเร็วเรื่องราว" value={speed} onChange={event=>setSpeed(Number(event.target.value) as Speed)}><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label><button onClick={()=>setIntro(false)}>เริ่มฉาก →</button></div></section>;
  return <main className={`dream-screen dream-scene-${scene}${zoneVisit ? " dream-zone-active" : ""}${scene === 9 && intro ? " dream-poster-scene" : ""}${scene === 5 ? " dream-concert" : ""}${scene === 5 && !intro ? " dream-concert-reveal" : ""}${scene === 7 ? " dream-treasurer" : ""}${venueActive ? " m3-venue" : ""}${travelActive ? " m3-travel" : ""}${themeActive ? " m4-theme" : ""}${finished ? " dream-finished" : ""}`}>{venueActive && <VenueEnvironment choice={pending?.id === "venue" ? selection[0] : data.planning.venue?.[0]} arrival={scene === 1 && autoContinue}/>} {themeActive && <VenueEnvironment choice={data.planning.venue?.[0]}/>}<header className="dream-header"><span>EN66 · คืนรวมรุ่น</span><span>{finished ? "จบฉบับทดลอง" : `${scene+1} / 10`}</span></header>
    <div className={`dream-layout${!finished ? " dream-layout-staged" : ""}${intro && !finished ? " dream-layout-intro" : ""}`}>{!finished && <SceneStage scene={scene} name={name} avatar={currentAvatar} pose={bearPose} npcId={activeNpc} npcMood={responseLine ? "cheer" : "talk"} visualState={visualState} world={sceneWorld} hideActors={Boolean(scene === 8 || themeActive || exploringZones || (!intro && (pending?.id === "energy" || pending?.id === "food" || pending?.id === "drinks" || pending?.id === "venue" || pending?.id === "transport" || pending?.id === "area")))}>{intro && introduction}</SceneStage>}
      {(!intro || finished) && <section className="dream-card" data-scene-theme={!finished ? sceneTheme(scene) : "postgame"} data-question-id={!intro && !showEncounter && !showRelationship ? pending?.id : undefined} aria-live="polite">{finished ? <PostgameHub data={data} session={session} onSessionChange={setSession} roam={roam} onRoamChange={setRoam} name={name} avatar={currentAvatar} onAvatarChange={setCurrentAvatar} onSave={setData} onReplay={()=>{setData(previous=>startReplay(previous));setReplayMode(true);setReplayExplorationDone(false);setEncounterSeed(previous=>previous+1);setSkippedQuestions(new Set());setScene(0);setIntro(true);setEncounterDone(false);setRelationshipDone(false);setRelationshipFriendId(null);setResponseLine("");setFinished(false);}} /> : <>
        <p className="dream-kicker">ฉากที่ {scene+1} · {sceneNames[scene]}</p>
        {encounter && showEncounter ? <div className="encounter-story"><h2>เรื่องเล็ก ๆ ระหว่างทาง</h2>{encounter.id === "entrance" && entranceStep !== "person" ? <>{entranceStep === "outfit" ? <><div className="character-speech"><NpcAvatar id="friendA" size={32} /><div><strong>เพื่อน A</strong><p>คุณนึกภาพว่าเพื่อนในจินตนาการแต่งตัวแบบไหน?</p></div></div><div className="dream-options">{([["casual","สบาย ๆ"],["formal","ชุดสูท"],["gown","ชุดราตรี"]] as const).map(([id,label])=><button key={id} onClick={()=>{setImaginedOutfit(id);setEntranceStep("greeting");}}>{label}</button>)}</div></> : <><div className="character-speech"><NpcAvatar id="friendA" size={32} /><div><strong>เพื่อน A</strong><p>คุณเห็นเพื่อนที่นึกถึงแล้ว จะทักทายอย่างไร?</p></div></div><div className="encounter-avatar"><AvatarRenderer config={{...currentAvatar,fur:"cream",outfit:imaginedOutfit,expression:"smile",accessory:"none"}} pose="wave" /></div><div className="dream-options">{["โบกมือทักทาย","เดินเข้าไปคุย","ยิ้มให้จากตรงนี้"].map(greeting=><button key={greeting} onClick={()=>{setData(previous=>recordGreeting(previous,imaginedOutfit,greeting));setResponseLine(encounterReply(greeting,encounter.id));setEncounterDone(true);}}>{greeting}</button>)}</div></>}</> : <><div className="character-speech"><NpcAvatar id={activeNpc ?? "friendA"} size={32} /><div><strong>เหตุการณ์ตรงหน้า</strong><p>{encounter.prompt}</p></div></div><div className="dream-options">{encounter.choices.map(choice=><button key={choice} onClick={()=>{setData(recordEncounter(data,choice,scene,encounter.id));setResponseLine(encounterReply(choice,encounter.id));if(encounter.id === "entrance" && choice!=="อาหารก่อนเลย") setEntranceStep("outfit"); else setEncounterDone(true);}}>{choice}</button>)}</div></>}<button type="button" className="encounter-skip" onClick={()=>{setEncounterDone(true);setResponseLine("");}}>ข้ามเรื่องนี้</button></div> : showRelationship && relationshipFriend ? <><h2>{`เรื่องต่อกับ ${relationshipFriend.name}`}</h2><p>ลองชวนคุยต่อกับเพื่อนคนนี้ได้ตามสบาย หรือข้ามไปได้ทุกเมื่อ</p>{availableFriends.length>1 && <div className="dream-options" aria-label="เลือกเพื่อนสมมติ">{availableFriends.map(friend=><button type="button" key={friend.id} aria-pressed={relationshipFriend.id === friend.id} onClick={()=>setRelationshipFriendId(friend.id)}>{friend.name}</button>)}</div>}<div className="dream-options">{relationshipOptions(data).map(option=><button type="button" key={option.kind} onClick={()=>{setData(previous=>chooseRelationship(previous,relationshipFriend.id,option.kind));setRelationshipDone(true);}}>{option.label}</button>)}</div><button type="button" onClick={()=>setRelationshipDone(true)}>ข้ามเรื่องนี้</button></> : replayExploring ? <><h2>แวะสำรวจอีกครั้ง</h2><p>การเดินเล่นรอบนี้เป็นเรื่องสมมติและไม่เปลี่ยนความเห็นเกี่ยวกับงานจริง</p>{!zoneVisit && <button type="button" className="dream-next" onClick={()=>setReplayExplorationDone(true)}>สำรวจเสร็จแล้ว</button>}</> : pending ? <>{!zoneVisit && <>{responseLine && <div className="encounter-resolution"><NpcAvatar id={speakerToNpcId(responseLine.split(":")[0])} size={32} /><div><p className="character-response">{responseLine}</p>{encounterDone && <small className="resolution-badge">✦ บันทึกช่วงเวลานี้แล้ว</small>}</div></div>}{pending.id !== "venue" && pending.id !== "transport" && questionDialogue[pending.id] && <div className="character-speech"><NpcAvatar id={speakerToNpcId(questionDialogue[pending.id].speaker)} size={32} /><div><strong>{questionDialogue[pending.id].speaker}</strong><p>“{questionDialogue[pending.id].text}”</p></div></div>}<h2>{pending.prompt}</h2></>}{pending.id === "artist_premium" && <p>ศิลปินที่คุณเสนอ: {data.planning.artists?.join(" / ")} · เป็นคำถามสมมติ ไม่มีข้อเสนอหรือการจองจริง</p>}
          {pending.type === "text" ? <>{pending.id === "theme" ? <ThemeControls value={text} onChange={value=>{setText(value);setError("");}} prompt={pending.prompt}/> : <>{pending.id === "artists" && <div className="ranking-suggestions"><h3>เพื่อน ๆ คุณสนใจสิ่งนี้</h3><p className="dream-hint">ข้อมูลตัวอย่างเพื่อสาธิตเท่านั้น ไม่ใช่ผลตอบจากเพื่อนหรือผลโหวตจริง</p><ol>{sampleRankings.artists.items.map(item=><li key={item.value}><button type="button" onClick={()=>{setError("");setText(previous=>previous.trim() ? `${previous.trim()}, ${item.value}` : item.value);}}>{item.value}</button></li>)}</ol></div>}<textarea aria-label={pending.prompt} maxLength={300} value={text} onChange={e=>{setText(e.target.value);setError("");}} /></>}{pending.id === "artists" && <ArtistLineup artists={text.split(/[,，]/).map(v=>v.trim()).filter(Boolean)} onChange={artists=>{setText(artists.join(", "));setError("");}} />}</> : <>{!zoneVisit && <p className="interaction-label">{interactionNames[pending.id]}</p>}{pending.id === "energy" ? null : (pending.id === "period" || pending.id === "days") ? null : pending.id === "food" ? null : pending.id === "zones" || pending.id === "area" ? null : (pending.id === "venue" || pending.id === "transport") ? <VenuePlanner kind={pending.id} options={available} selected={selection} onSelect={option=>{setError("");setSelection([option]);}} /> : (pending.id === "drinks" || pending.id === "genres" || pending.id === "performance" || pending.id === "budget_comfort" || pending.id === "budget_max" || pending.id === "priorities") ? <PartyInteraction kind={pending.id} options={available} selected={selection} comfortable={data.planning.budget_comfort?.[0]} labels={labels} exclusive={exclusiveOptions[pending.id]} max={pending.type === "multi" ? pending.max : undefined} onToggle={option=>{setError("");setSelection(previous=>toggleSelection(pending,previous,option));}} /> : <div className={`dream-options interaction-${pending.id}`}>{available.map(option=><button key={option} aria-pressed={selection.includes(option)} disabled={pending.type === "multi" && !selection.includes(option) && selection.length >= (pending.max ?? Infinity) && !(exclusiveOptions[pending.id] ?? []).includes(option)} onClick={()=>{setError("");setSelection(previous=>toggleSelection(pending,previous,option));}}>{pending.id === "dress" ? <><DressCodePreview option={option}/><span>{dressLabels[option]}</span></> : labels[option] ?? option}</button>)}</div>}</>}
          {!zoneVisit && pending.type === "multi" && pending.id !== "energy" && <p className="dream-hint">คุณเลือกได้สูงสุด {pending.max} ตัวเลือก · คุณเลือกแล้ว {selection.length}</p>}{error && <p role="alert">{error}</p>}
          {!zoneVisit && questionImportance(pending) === "optional" && <button type="button" onClick={()=>{setSkippedQuestions(previous=>new Set(previous).add(pending.id));setSelection([]);setText("");setError("");setResponseLine("");}}>ข้ามคำถามเพิ่มเติม</button>}
          {!zoneVisit && <button className="dream-next" disabled={!pending.optional && (pending.type === "text" ? !text.trim() : selection.length===0)} onClick={submit}>ยืนยัน →</button>}</> : <>{responseLine && <div className="encounter-resolution"><NpcAvatar id={speakerToNpcId(responseLine.split(":")[0])} size={32} /><p className="character-response">{responseLine}</p></div>}<p>พร้อมไปฉากต่อไปแล้ว</p><div className="dream-playback"><button onClick={()=>setPaused(value=>!value)}>{paused?"เล่นต่อ":"หยุดชั่วคราว"}</button><label>ความเร็ว <select aria-label="ความเร็วเรื่องราว" value={speed} onChange={event=>setSpeed(Number(event.target.value) as Speed)}><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label><button onClick={nextScene}>ไปต่อ →</button></div></>}
      </>}{!finished && !intro && !showEncounter && !showRelationship && !zoneVisit && lastAnswered && <button type="button" className="edit-previous" onClick={editPrevious}>แก้ไขคำตอบก่อนหน้า</button>}</section>}</div></main>;
}
