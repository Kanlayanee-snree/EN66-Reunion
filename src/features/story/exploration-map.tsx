import Image from "next/image";
import { zoneActions, zoneFriends, type StoryRelationship } from "./dream";
import { useEffect, useId, useRef, useState } from "react";
import { beginZone, nextZoneBeat, selectZoneAction, zoneHasSelectedActivity, zonePresentation, zoneResolution } from "./zone-flow";
import { zoneActionReply } from "./story-dialogue";
import { createPacer, readingDelay, type Speed } from "./pacing";
import { PlaybackToggleButton } from "./playback-controls";
import type { AvatarConfig } from "../avatar/config";
import { AvatarRenderer } from "../avatar/avatar-renderer";
import { preparedNpcAssets, resolvePreparedAnimation, resolvePreparedPose } from "../character-playground/pose-assets";
import { createFramePlayer, preloadFrames } from "../character-playground/pose-player";
import { PreparedCharacter, PreparedNpcCharacter } from "../character-playground/prepared-character";

type ZoneRelationshipChoices = {
  selected?: StoryRelationship["kind"];
  options: ReadonlyArray<{kind: StoryRelationship["kind"]; label: string}>;
  onSelect: (kind: StoryRelationship["kind"]) => void;
};

type Props = {
  options:readonly string[]; selected:readonly string[]; visited:readonly string[];
  actions:Readonly<Record<string,string>>; active:string|null; allowPreferences?:boolean; hidePreferenceButtons?:boolean;
  paused?:boolean; speed?:number; onPausedChange?:(paused:boolean)=>void; avatar?:AvatarConfig; onPhoto?:(avatar:AvatarConfig)=>void;
  onVisit:(zone:string)=>void; onReturn:()=>void; onAction:(zone:string,action:string)=>void; onToggle?:(zone:string)=>void;
  relationship?: ZoneRelationshipChoices;
};
const zones:Record<string,{art:string; story:string}> = {
  Photobooth:{art:"zone-photo.webp",story:"พิมถือป้ายพร็อพกลับด้าน แต่รูปออกมาน่าจดจำกว่าที่คิด"},
  Karaoke:{art:"zone-karaoke.webp",story:"โน้ตร้องเพลงจากมุมคาราโอเกะ เพื่อน ๆ หัวเราะและร้องท่อนฮุกตาม"},
  "Game Zone":{art:"zone-game.webp",story:"ต้นชวนต่อสะพานกระดาษ และถือแบบกลับด้านโดยไม่รู้ตัว"},
  "Chill Zone":{art:"zone-chill.webp",story:"คุณพบเมฆที่มุมนั่งพัก เมฆยิ้มและเว้นที่นั่งไว้ให้"},
  "Food Zone":{art:"zone-food.webp",story:"ข้าวพบขนมชิ้นสุดท้ายและเสนอให้แบ่งกัน"},
  "Dance Floor":{art:"zone-dance.webp",story:"แพรชวนลองเต้นท่าง่าย ๆ จะยืนฟังเพลงก็สนุกได้"},
};
export function zoneImage(zone:string|null):string|null { return zone && zones[zone] ? `/images/phase3/${zones[zone].art}` : null; }

export function resolveZoneNpcSrc(zone:string, beat:string, action:string|null):{src:string; name:string}|null {
  if (zone === "Photobooth") {
    if (beat === "arrival" || beat === "setup") return { src: preparedNpcAssets.pim.setup, name: preparedNpcAssets.pim.name };
    if (beat === "choice" || beat === "consequence") return { src: preparedNpcAssets.pim.capture, name: preparedNpcAssets.pim.name };
    return { src: preparedNpcAssets.pim.result, name: preparedNpcAssets.pim.name };
  }
  const isAction = beat === "consequence" || beat === "resolution";
  const v3:Record<string,{name:string;pose:string}> = {
    "Karaoke": {name:"โน้ต",pose:isAction && action === "ร้องเพลงกับเพื่อน" ? "note/sing_cheer" : "note/offer_mic"},
    "Dance Floor": {name:"แพร",pose:isAction && action === "ฟังเพลงอยู่ข้าง ๆ" ? "prae/quiet_listen" : "prae/invite_dance"},
    "Game Zone": {name:"ต้น",pose:isAction && action === "เชียร์ทีม" ? "ton/cheer_build" : "ton/paper_bridge"},
  };
  if(zone === "Food Zone" && isAction && action === "แบ่งขนมกับเพื่อน") return {src:"/images/npc/m9b-v3/khao/share_dessert.webp",name:"ข้าว"};
  if(v3[zone]) return {src:`/images/npc/m9b-v3/${v3[zone].pose}.webp`,name:v3[zone].name};
  const friend = zoneFriends.find(item => item.zone === zone);
  if (!friend) return null;
  const entry = preparedNpcAssets[friend.id as keyof typeof preparedNpcAssets];
  return entry ? { src: entry.cast, name: entry.name } : null;
}

function resolveZoneBearPose(avatar:AvatarConfig|undefined, zone:string, action:string|null, beat?:string) {
  if (!avatar) return null;
  const scenePresentation = zonePresentation(zone,action);
  const preferred = zone === "Game Zone" && action === "เชียร์ทีม"
    ? "wave_empty"
    : zone === "Food Zone" && action === "แบ่งขนมกับเพื่อน"
      ? "eat"
      : scenePresentation?.pose ?? (zone === "Photobooth"
        ? "wave_empty"
        : zone === "Dance Floor" && (beat === "arrival" || beat === "setup")
          ? "wave_empty"
          : zone === "Dance Floor"
            ? (action === "เต้นกับเพื่อน" ? "dance" : "stand")
            : "stand");
  const primary = resolvePreparedPose(avatar, preferred);
  if (primary.asset) return { asset: primary.asset, pose: preferred, exactAction: true };
  const stand = resolvePreparedPose(avatar, "stand");
  return stand.asset ? { asset: stand.asset, pose: "stand", exactAction: preferred === "stand" } : null;
}

/** Runs only a compatible, fully authored clip; unmount invalidates timers and loads. */
function ZoneAnimatedBear({avatar,kind,paused,speed}:{avatar:AvatarConfig;kind:"sing"|"dance";paused:boolean;speed:number}) {
  const [frame,setFrame]=useState(0);
  const clip=resolvePreparedAnimation(avatar,kind).clip;
  const playback=useRef({paused,speed});
  const controller=useRef<ReturnType<typeof createFramePlayer>|null>(null);
  const ready=useRef(false);
  const reduced=useRef(false);
  useEffect(()=>{
    playback.current={paused,speed};
    const player=controller.current;
    if(!player)return;
    player.setSpeed(speed);
    if(paused || !ready.current || reduced.current) player.pause(); else player.play();
  },[paused,speed]);
  useEffect(()=>{
    if(!clip) return;
    let cancelled=false;
    const media=window.matchMedia("(prefers-reduced-motion: reduce)");
    const frames=clip.order.map(index=>clip.frames[index].src);
    const player=createFramePlayer({frames,frameMs:clip.frameMs,loop:true,reducedIndex:clip.reducedIndex,onFrame:(_src,index)=>setFrame(index),onComplete:()=>{}});
    controller.current=player; ready.current=false; reduced.current=media.matches;
    player.setSpeed(playback.current.speed);
    const change=()=>{reduced.current=media.matches;if(media.matches)player.showReduced();else if(ready.current){player.replay();if(playback.current.paused)player.pause();}};
    media.addEventListener("change",change);
    preloadFrames(frames).then(()=>{if(cancelled)return;ready.current=true;if(media.matches)player.showReduced();else if(!playback.current.paused)player.play();}).catch(()=>{});
    return ()=>{cancelled=true;ready.current=false;media.removeEventListener("change",change);player.cancel();controller.current=null;};
  },[clip]);
  if(!clip)return null;
  return <PreparedCharacter asset={clip.frames[clip.order[frame] ?? clip.order[0]]} config={avatar} poseName={kind} className="zone-cast-bear"/>;
}

/** Map hotspots open encounters. The highlighted zones reflect the current activity choices. */
export function ExplorationMap({options,selected,visited,actions,active,avatar,onVisit,onReturn,onAction,onToggle,onPhoto,allowPreferences=true,hidePreferenceButtons=false,paused=false,speed=1,onPausedChange,relationship}:Props) {
  const legendId = useId();
  const current=active ? zones[active] : undefined;
  if (active && current) return <ZoneEncounter key={active} zone={active} current={current} previous={actions[active]} avatar={avatar} paused={paused} speed={speed} onPausedChange={onPausedChange} onReturn={onReturn} onAction={onAction} onPhoto={onPhoto} relationship={relationship} />;
  return <section className="exploration-hub" aria-label="สำรวจแผนที่งานสมมติ">
    <p>แตะหมายเลขเพื่อแวะสำรวจได้ฟรี</p>
    <div className="exploration-floorplan">
      <Image src="/images/phase3/floorplan-v1.webp" alt="แผนผังงานสมมติ มีโซนถ่ายภาพ ร้องเพลง เล่นเกม พัก รับประทานอาหาร และเต้นรำ" width={1672} height={941} unoptimized fetchPriority="high" loading="eager" />
      {options.map((zone,index)=>{
        const wasVisited = visited.includes(zone);
        const hasActivity = zoneHasSelectedActivity(zone, selected);
        return <button type="button" key={zone} className={`zone-hotspot zone-hotspot-${index}`} data-zone={zone} data-zone-selected={hasActivity} aria-label={`สำรวจ ${zone}${wasVisited ? " (เยี่ยมชมแล้ว)" : ""}`} aria-describedby={hasActivity ? `${legendId}-${index}` : undefined} onClick={()=>onVisit(zone)}>
          <span aria-hidden="true">{index+1}</span>
          {hasActivity && <span className="zone-allocated" aria-hidden="true">★</span>}
          {wasVisited && <span className="zone-visited" aria-hidden="true">✓</span>}
        </button>;
      })}
    </div>
    <ol className="zone-legend">{options.map((zone,index)=><li key={zone}><span>{index+1}.</span> {zone}{zoneHasSelectedActivity(zone, selected) && <><span aria-hidden="true"> ★</span><span className="sr-only" id={`${legendId}-${index}`}>มีกิจกรรมที่เลือกไว้</span></>}{visited.includes(zone) && <span aria-label="เยี่ยมชมแล้ว"> ✓</span>}</li>)}</ol>
    {allowPreferences && !hidePreferenceButtons && onToggle && <><p>คุณเลือกโซนที่สนใจแยกจากการแวะสำรวจ แล้วกดยืนยันเพื่อไปต่อได้</p>
    <div className="dream-options zone-preferences" aria-label="โซนที่คุณสนใจ">{options.map(zone=><button type="button" key={zone} aria-pressed={selected.includes(zone)} onClick={()=>onToggle(zone)}>{zone}</button>)}</div></>}
  </section>;
}

const setup:Record<string,string> = {
  Photobooth:"พิมจัดกรอบภาพและลองตั้งกล้องให้พอดี คุณอยากเก็บภาพแบบไหน",
  Karaoke:"โน้ตส่งไมโครโฟนมาให้ แต่ที่นั่งข้างเวทีก็ยังว่างอยู่",
  "Game Zone":"ต้นวางกระดาษกับแบบสะพานไว้บนโต๊ะ ทีมกำลังหาทางต่อให้ข้ามช่องว่าง",
  "Chill Zone":"เมฆเว้นที่นั่งไว้ข้างหน้าต่าง เพลงจากฟลอร์ดังมาเบา ๆ",
  "Food Zone":"ข้าวเจอขนมชิ้นสุดท้ายและเลื่อนจานมาให้ดู",
  "Dance Floor":"แพรชวนคุณเต้นด้วยกัน หรือจะนั่งฟังเพลงข้างฟลอร์ก็ได้",
};
export function ZoneConsequence({zone,action,complete,avatar}:{zone:string;action:string;complete:boolean;avatar?:AvatarConfig}) {
  if(zone === "Photobooth") {
    const resolvedBear = complete ? resolveZoneBearPose(avatar, "Photobooth", action) : null;
    const isCapture = action === "ถ่ายภาพกับเพื่อน";
    const hasPersonalizedPhoto = Boolean(complete && isCapture && avatar);
    return <div className={`zone-visual zone-camera ${complete ? "zone-camera-complete" : ""}`} role="img" aria-label={hasPersonalizedPhoto ? "ภาพถ่ายที่ระลึกกับพิม" : complete ? "ภาพถ่ายส่วนบุคคลยังไม่พร้อม" : "กล้องเตรียมถ่ายภาพ"}>
      {!complete && isCapture && <div className="zone-camera-count" aria-hidden="true"><span>3</span><span>2</span><span>1</span></div>}
      {hasPersonalizedPhoto && avatar ? (
        <div className="zone-photo-strip" data-photo-strip="personalized">
          <div className="zone-photo-strip-frame">
            {resolvedBear?.asset ? (
              <PreparedCharacter asset={resolvedBear.asset} config={avatar} poseName={resolvedBear.pose} className="zone-photo-bear" />
            ) : (
              <div className="zone-photo-bear"><AvatarRenderer config={avatar} pose="wave" /></div>
            )}
            <PreparedNpcCharacter src={preparedNpcAssets.pim.capture} alt="พิมถ่ายภาพใน Photobooth" className="zone-photo-npc" />
          </div>

        </div>
      ) : complete && <p className="zone-photo-unavailable">{isCapture ? "ยังไม่มีภาพถ่ายที่ตรงกับตัวละครที่เลือก" : "ยังไม่ได้ถ่ายภาพ"}</p>}
    </div>;
  }
  if(zone === "Game Zone") return <div className="zone-visual zone-bridge" role="img" aria-label={action === "ช่วยต่อสะพาน" ? "สะพานกระดาษประกอบสำเร็จ" : "ทีมกำลังต่อสะพานกระดาษ"}><span/><span/><span/><span/></div>;
  if(zone === "Karaoke") return <div className="zone-visual zone-music" role="img" aria-label={action === "นั่งฟังเพลง" ? "แสงเพลงจากที่นั่ง" : "จังหวะการร้องเพลง"}><i/><i/><i/><i/><i/></div>;
  if(zone === "Food Zone") return null; // Buffet is part of the environment; no invented plate selection.
  if(zone === "Dance Floor") return <div className={`zone-visual zone-dance ${action === "เต้นกับเพื่อน" ? "zone-dance-moving" : ""}`} role="img" aria-label={action === "เต้นกับเพื่อน" ? "แสงจังหวะเต้นรำ" : "แสงเพลงจากมุมนั่งฟัง"}><i/><i/><i/></div>;
  return <div className="zone-visual zone-window" role="img" aria-label="แสงอุ่นที่มุมพัก"><span/></div>;
}
function ZoneEncounter({zone,current,previous,avatar,paused,speed,onPausedChange,onReturn,onAction,onPhoto,relationship}:{zone:string;current:{art:string;story:string};previous?:string;avatar?:AvatarConfig;paused:boolean;speed:number;onPausedChange?:(paused:boolean)=>void;onReturn:()=>void;onAction:(zone:string,action:string)=>void;onPhoto?:(avatar:AvatarConfig)=>void;relationship?:ZoneRelationshipChoices}) {
  const [flow,setFlow]=useState(()=>beginZone(zone));
  const [localPaused,setLocalPaused]=useState(false);
  const effectivePaused=paused || localPaused;
  const [capturedAvatar,setCapturedAvatar]=useState<AvatarConfig|undefined>();
  const friend=zoneFriends.find(item=>item.zone===zone);
  const npc=resolveZoneNpcSrc(zone, flow.beat, flow.action);
  const bear=resolveZoneBearPose(avatar, zone, flow.action, flow.beat);
  const seated=zone === "Chill Zone" && avatar ? resolvePreparedPose(avatar,"sit_chairfree").asset : null;
  const presentation=zonePresentation(zone,flow.action);
  const animation = flow.beat === "consequence" && presentation?.mode === "sing" ? "sing" : flow.beat === "consequence" && presentation?.mode === "dance" ? "dance" : null;
  const animated = avatar && animation && resolvePreparedAnimation(avatar,animation).clip;
  const showCast = Boolean(npc) && !(zone === "Photobooth" && flow.beat === "resolution" && bear);
  const stageBackdrop = zone === "Photobooth"
    ? (flow.beat === "resolution" && flow.action === "ถ่ายภาพกับเพื่อน"
      ? "url(/images/phase3/m9b-v2/photobooth-tabletop-print.webp)"
      : "url(/images/phase3/m9b-v2/photobooth-backdrop-clean.webp)")
    : `url(/images/phase3/${current.art})`;

  // Automatically unfold arrival -> setup -> choice when entering a zone (stops at meaningful choice)
  const playbackRef = useRef({ effectivePaused, speed });
  const pacerRef = useRef<ReturnType<typeof createPacer> | null>(null);
  useEffect(() => {
    playbackRef.current = { effectivePaused, speed };
  }, [effectivePaused, speed]);
  useEffect(() => {
    if (flow.beat !== "arrival" && flow.beat !== "setup") return;
    const text = flow.beat === "arrival" ? current.story : setup[zone];
    const pacer = createPacer(() => setFlow((prev) => nextZoneBeat(prev)));
    pacerRef.current = pacer;
    pacer.schedule(Math.max(1800, readingDelay(text, 1)), playbackRef.current.speed as Speed);
    if (playbackRef.current.effectivePaused) pacer.pause();
    return () => {
      pacer.cancel();
      if (pacerRef.current === pacer) pacerRef.current = null;
    };
  }, [flow.beat, zone, current.story]);
  useEffect(() => {
    const pacer = pacerRef.current;
    if (!pacer) return;
    pacer.pause();
    if (!effectivePaused) pacer.resume(speed as Speed);
  }, [effectivePaused, speed]);

  function finish(){if(!flow.action)return;if(zone === "Photobooth") { setCapturedAvatar(avatar ? {...avatar} : undefined); if(flow.action === "ถ่ายภาพกับเพื่อน" && avatar && bear) onPhoto?.({...avatar}); }onAction(zone,flow.action);setFlow(nextZoneBeat(flow));}
  return <section className="zone-experience" aria-label={`สำรวจ ${zone}`} data-zone-beat={flow.beat} data-zone-paused={effectivePaused} data-zone-speed={speed} data-zone-seated={Boolean(seated)} data-zone-kind={zone} data-activity-mode={presentation?.mode ?? "arrival"}>
    <div className="zone-stage-frame" data-scene-environment={zone} role="img" aria-label={`ภาพสถานที่สมมติ ${zone}`} style={{backgroundImage:stageBackdrop}}>
      {zone === "Chill Zone" && seated && avatar ? <svg className="zone-registered-stage" data-registered-stage="chill" viewBox="860 60 680 881" preserveAspectRatio="xMidYMid slice" aria-label="มุมนั่งพักกับเมฆ">
        <image href="/images/phase3/zone-chill.webp" width="1672" height="941" aria-hidden="true"/>
        <foreignObject x="1080" y="330" width="164" height="202"><div className="zone-registered-bear"><PreparedCharacter asset={seated} config={avatar} poseName="sit_chairfree" /></div></foreignObject>
        <image href="/images/npc/m9b-v3/mek/seated_relaxed.webp" x="1225" y="301" width="145" height="240" preserveAspectRatio="xMidYMax meet" aria-label="เมฆในมุมนั่งพัก"/>
        <image href="/images/phase3/m9b-v3-1/chill_sofa_fg.webp" width="1672" height="941" aria-hidden="true"/>
      </svg> : zone === "Game Zone" && npc ? <svg className="zone-registered-stage" data-registered-stage="game" viewBox="460 20 710 921" preserveAspectRatio="xMidYMid slice" aria-label="โต๊ะเกมและเพื่อน">
        <image href="/images/phase3/zone-game.webp" width="1672" height="941" aria-hidden="true"/>
        {avatar && <foreignObject x="590" y="286" width="218" height="320"><div className="zone-registered-bear">{bear ? <PreparedCharacter asset={bear.asset} config={avatar} poseName={bear.pose} /> : <AvatarRenderer config={avatar} pose="stand" />}</div></foreignObject>}
        <image href={npc.src} x="822" y="212" width="218" height="398" preserveAspectRatio="xMidYMax meet" aria-label={`${npc.name} ในโซน ${zone}`}/>
        <image href="/images/phase3/m9b-v3-1/game_table_fg.webp" width="1672" height="941" aria-hidden="true"/>
      </svg> : showCast && npc && (
        <div className="zone-cast-layer" data-zone-cast={zone}>
          {avatar && animation && animated ? <ZoneAnimatedBear avatar={avatar} kind={animation} paused={effectivePaused} speed={speed}/> : avatar && bear ? <PreparedCharacter asset={bear.asset} config={avatar} poseName={bear.pose} className="zone-cast-bear" /> : avatar && <div className="zone-cast-bear"><AvatarRenderer config={avatar} pose="stand" /></div>}
          <PreparedNpcCharacter src={npc.src} alt={`${npc.name} ในโซน ${zone}`} className="zone-cast-npc" />
        </div>
      )}
      {(zone === "Karaoke" || zone === "Dance Floor" || zone === "Game Zone" || zone === "Chill Zone") && presentation && <div className={`activity-light activity-light-${presentation.mode}`} aria-hidden="true"/>}
      {avatar && presentation && bear && !bear.exactAction && <p className="activity-art-missing" role="status">ภาพท่านี้ยังไม่พร้อมสำหรับตัวเลือกของคุณ</p>}
      {zone === "Photobooth" && flow.beat !== "resolution" && <><Image className="booth-camera-fg" src="/images/phase3/m9b-v2/photobooth-camera-tripod-fg.webp" alt="" width={327} height={702} unoptimized/><Image className="booth-chest-fg" src="/images/phase3/m9b-v2/photobooth-prop-chest-fg.webp" alt="" width={637} height={521} unoptimized/></>}
      {(flow.beat === "consequence" || flow.beat === "resolution") && flow.action && <ZoneConsequence zone={zone} action={flow.action} complete={flow.beat === "resolution"} avatar={flow.beat === "resolution" ? capturedAvatar : avatar}/>}
    </div>
    <div className="zone-beat-content" key={`${zone}-${flow.beat}`}><h3>{zone}</h3>
      {flow.beat === "arrival" && <><p className="zone-spatial-line">{current.story}</p><div className="zone-inline-controls"><PlaybackToggleButton paused={effectivePaused} onToggle={()=>onPausedChange ? onPausedChange(!effectivePaused) : setLocalPaused(!effectivePaused)} /><button type="button" className="dream-next" onClick={()=>setFlow(nextZoneBeat(flow))}>ต่อไป →</button><button type="button" className="zone-return-btn" onClick={onReturn}>กลับไปดูแผนที่</button></div></>}
      {flow.beat === "setup" && <><p className="zone-spatial-line">{setup[zone]}</p><div className="zone-inline-controls"><PlaybackToggleButton paused={effectivePaused} onToggle={()=>onPausedChange ? onPausedChange(!effectivePaused) : setLocalPaused(!effectivePaused)} /><button type="button" className="dream-next" onClick={()=>setFlow(nextZoneBeat(flow))}>ต่อไป →</button><button type="button" className="zone-return-btn" onClick={onReturn}>กลับไปดูแผนที่</button></div></>}
      {flow.beat === "choice" && <><p className="zone-spatial-line">{setup[zone]}</p><div className="zone-actions">{(zoneActions[zone] ?? []).map(action=><button type="button" key={action} aria-pressed={previous === action} onClick={()=>setFlow(selectZoneAction(flow,action))}>{action}</button>)}</div><button type="button" className="zone-return-btn" onClick={onReturn}>กลับไปดูแผนที่</button></>}
      {animation && animated && <button type="button" onClick={()=>onPausedChange ? onPausedChange(!effectivePaused) : setLocalPaused(!effectivePaused)}>{effectivePaused ? "เล่นภาพเคลื่อนไหวต่อ" : "หยุดภาพเคลื่อนไหว"}</button>}
      {flow.beat === "consequence" && flow.action && <><p role="status" className="zone-spatial-line">{zoneActionReply(zone,flow.action)}</p><div className="zone-inline-controls"><button type="button" className="dream-next" onClick={finish}>เก็บช่วงเวลานี้</button><button type="button" onClick={()=>setFlow({...flow,beat:"choice",action:null})}>เลือกใหม่</button><button type="button" className="zone-return-btn" onClick={onReturn}>กลับไปดูแผนที่</button></div></>}
      {flow.beat === "resolution" && <>
        <p className="zone-spatial-line">{(flow.action && zoneResolution(zone,flow.action)) || `${friend?.name} เก็บช่วงเวลานี้ไว้กับคุณ`}</p>

        {relationship && friend && <>
          <p>คุยต่อกับ{friend.name}ในเรื่องสมมติ (ข้ามได้)</p>
          <div className="zone-actions" role="group" aria-label={`คุยต่อกับ${friend.name}`}>
            {relationship.options.map(({kind, label})=><button type="button" key={kind} data-relationship-choice={kind} aria-pressed={relationship.selected === kind} onClick={()=>relationship.onSelect(kind)}>{kind === "romance" ? "ลองจีบแบบค่อยเป็นค่อยไป" : label}</button>)}
          </div>
        </>}
        <button type="button" className="dream-next" onClick={onReturn}>กลับไปดูแผนที่</button>
      </>}
    </div>
  </section>;
}
