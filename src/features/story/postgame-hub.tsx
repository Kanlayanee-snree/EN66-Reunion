import { useRef, useState } from "react";
import { AvatarRenderer } from "../avatar/avatar-renderer";
import { accessoryOptions, expressionOptions, furOptions, initialAvatar, outfitOptions, randomizeAvatar, type AvatarConfig } from "../avatar/config";
import { chooseZoneAction, deriveResult, questions, visitZone, zoneFriends, type DreamState } from "./dream";
import { ExplorationMap, ZoneConsequence } from "./exploration-map";
import { DreamPoster } from "./dream-poster";
import { PersonalityCard, PersonaPortrait } from "./personality-card";
import { personas, resolvePersonaIdentity } from "./persona-catalog";
import { ResultSharePreview } from "./result-share";
import { downloadResultImage, shareOrDownloadResultImage, type ExportFormat, type ExportKind } from "./result-export";
import { browserDemoMode } from "../registration/player-api";
import { OptionalActivity } from "./optional-activity";
import { OracleBooth } from "./oracle-booth";
import { LateLuckyDrawOptIn } from "./late-draw-optin";
import { PreferenceEditor } from "./preference-editor";
import { activityMemoryLabel, collectPhoto, type AdventureSession } from "./session";
import type { ScoringV21Result, ScoringV22Result, ScoringV23Result, ScoringV24Result, ScoringV25Result, ScoringV26Result, ScoringV27Result } from "./persona-scoring-v2";

type Props = {data:DreamState;session:AdventureSession;onSessionChange:(update:(state:AdventureSession)=>AdventureSession)=>void;name:string;avatar:AvatarConfig;onSave:(data:DreamState)=>void|Promise<void>;onReplay:()=>void|Promise<void>;onAvatarChange:(avatar:AvatarConfig)=>void;roam:DreamState;onRoamChange:(update:(state:DreamState)=>DreamState)=>void;authoritativeScoring?:ScoringV21Result|ScoringV22Result|ScoringV23Result|ScoringV24Result|ScoringV25Result|ScoringV26Result|ScoringV27Result|null;persistenceNotice?:string};
/** Post-game views hold fictional exploration separately from the planning response. */
export function PostgameHub({data,session,onSessionChange,name,avatar,onSave,onReplay,onAvatarChange,roam,onRoamChange,authoritativeScoring,persistenceNotice}:Props) {
  const [view,setView]=useState<"home"|"memory"|"roam"|"preferences"|"avatar"|"poster"|"share"|"connection"|"encounter">("home");
  const [active,setActive]=useState<string|null>(null);
  const [exportFormat,setExportFormat]=useState<ExportFormat>("4:5");
  const [exportError,setExportError]=useState("");
  const [shareMenuOpen,setShareMenuOpen]=useState(false);
  const [shareStatus,setShareStatus]=useState("");
  const shareRef=useRef<HTMLDivElement>(null);
  const heroAvatarRef=useRef<HTMLDivElement>(null);
  const result=deriveResult(data, session.runs[session.runs.length - 1]?.runId ?? 66, authoritativeScoring);
  const matchedProfile = personas.find((p) => p.id === result.personaCard.personaId);
  const personalizedIdentity = matchedProfile ? resolvePersonaIdentity(matchedProfile, data.planning) : null;
  async function download(kind:ExportKind) { try {setExportError("");if(!shareRef.current) throw new Error("ไม่พบภาพสำหรับส่งออก");await downloadResultImage(shareRef.current,kind,result.personaCard.persona,exportFormat,name,personalizedIdentity);} catch {setExportError("ไม่สามารถสร้างภาพได้ในเบราว์เซอร์นี้ คุณยังจับภาพตัวอย่างได้");} }
  async function handleQuickShare(format:ExportFormat, mode:"download"|"share") {
    try {
      setExportError("");
      setShareStatus("");
      if(!heroAvatarRef.current) throw new Error("ไม่พบภาพสำหรับส่งออก");
      if(mode === "share") {
        const outcome = await shareOrDownloadResultImage(heroAvatarRef.current,"personality",result.personaCard.persona,format,name,personalizedIdentity);
        setShareStatus(outcome === "shared" ? "เปิดหน้าต่างแชร์เรียบร้อย" : "บันทึกภาพลงเครื่องแล้ว");
      } else {
        await downloadResultImage(heroAvatarRef.current,"personality",result.personaCard.persona,format,name,personalizedIdentity);
        setShareStatus(format === "9:16" ? "บันทึกภาพ IG Story (9:16) แล้ว" : "บันทึกภาพโพสต์ (4:5) แล้ว");
      }
      setShareMenuOpen(false);
    } catch {
      setExportError("ไม่สามารถสร้างภาพได้ในเบราว์เซอร์นี้ คุณยังจับภาพตัวอย่างได้");
    }
  }
  const achievementLabels:Record<string,string>={imagined_evening:"คืนในจินตนาการ",shared_moment:"ช่วงเวลาที่แบ่งกัน",photo_visit:"แวะโฟโต้บูธ",explorer:"นักสำรวจงาน",team_activity:"ทีมข้ามสาขา",quiet_break:"พักในจังหวะของตัวเอง",shared_snack:"ขนมที่แบ่งกัน",music_listener:"มุมนั่งฟังเพลง",karaoke_song:"ท่อนเพลงที่ร้องด้วยกัน",paper_bridge:"สะพานกระดาษ",dance_together:"จังหวะบนฟลอร์",quiet_corner:"มุมพักเงียบ ๆ"};
  if(view === "poster") return <section><h1>โปสเตอร์ของคุณ</h1><p>โปสเตอร์ส่วนตัวนี้แสดงชื่อและธีมที่คุณเลือก ส่วนตัวอย่างสำหรับแชร์จะไม่แสดงข้อมูลเหล่านั้น</p><DreamPoster name={name} avatar={avatar} theme={data.planning.theme?.[0]} /><button type="button" onClick={()=>setView("share")}>ดูตัวอย่างสำหรับแชร์</button><button type="button" onClick={()=>setView("home")}>กลับไปหน้าจบเรื่อง</button></section>;
  if(view === "share") return <section><h1>ตัวอย่างสำหรับแชร์</h1><p>ภาพส่งออกไม่มีชื่อ สาขา เลขนักศึกษา หรือคำตอบเกี่ยวกับงานจริง และไม่มีการอัปโหลด</p><div className="share-format-toggle" role="group" aria-label="สัดส่วนภาพส่งออก"><button type="button" aria-pressed={exportFormat==="4:5"} onClick={()=>setExportFormat("4:5")}>4:5 ฟีด (1080×1350)</button><button type="button" aria-pressed={exportFormat==="9:16"} onClick={()=>setExportFormat("9:16")}>9:16 สตอรี่ (1080×1920)</button></div><div ref={shareRef}><ResultSharePreview avatar={avatar} persona={result.personaCard.persona} format={exportFormat}/></div><button type="button" onClick={()=>void download("personality")}>ดาวน์โหลด Personality Card</button><button type="button" onClick={()=>void download("poster")}>ดาวน์โหลด Dream Party Poster</button>{exportError && <p role="alert">{exportError}</p>}<button type="button" onClick={()=>setView("poster")}>กลับไปโปสเตอร์</button></section>;
  if(view === "connection" || view === "encounter") return <OptionalActivity kind={view} session={session} onChange={onSessionChange} onClose={()=>setView("home")}/>;
  if(view === "avatar") return <section className="hub-wardrobe"><h1>ปรับอวตาร</h1><p>คุณปรับชุดสำหรับเรื่องสมมติได้ ตัวเลือกนี้ไม่ใช่คำตอบเรื่องการแต่งกายของงานจริง</p><div className="hub-avatar-preview"><AvatarRenderer config={avatar}/></div>{([{key:"fur",label:"สีขน",options:furOptions},{key:"outfit",label:"ชุด",options:outfitOptions},{key:"expression",label:"สีหน้า",options:expressionOptions},{key:"accessory",label:"เครื่องประดับ",options:accessoryOptions}] as const).map(group=><fieldset key={group.key}><legend>{group.label}</legend><div className="dream-options">{group.options.map(option=><button type="button" key={option.id} aria-pressed={avatar[group.key] === option.id} onClick={()=>onAvatarChange({...avatar,[group.key]:option.id})}>{option.label}</button>)}</div></fieldset>)}<p>“{outfitOptions.find(option=>option.id===avatar.outfit)?.reaction}”</p><button type="button" onClick={()=>onAvatarChange(randomizeAvatar())}>สุ่มชุด</button><button type="button" onClick={()=>onAvatarChange(initialAvatar)}>รีเซ็ต</button><button type="button" onClick={()=>setView("home")}>กลับไปหน้าจบเรื่อง</button></section>;
  if(view === "preferences") return <PreferenceEditor data={data} onSave={onSave} onClose={()=>setView("home")} persisted={Boolean(persistenceNotice)} />;
  if(view === "memory") return <section className="memory-book"><h1>Memory Book</h1>{session.photos.length>0 && <section aria-label="ภาพถ่ายในเซสชัน"><h2>ภาพถ่ายกับพิม</h2>{session.photos.map(photo=><div key={photo.key} className="memory-photo"><ZoneConsequence zone="Photobooth" action="ถ่ายภาพกับเพื่อน" complete avatar={photo.avatar}/></div>)}</section>}<section aria-label="คอลเลกชันบุคลิก"><h2>คอลเลกชันบุคลิก · {session.personas.length} / {personas.length}</h2><p>ค้นพบจากเรื่องที่เล่นจบในเซสชันนี้</p><div className="persona-collection">{personas.map(persona=><figure className={session.personas.includes(persona.id) ? "" : "locked"} key={persona.id}><PersonaPortrait id={persona.id}/><figcaption>{persona.name} · {session.personas.includes(persona.id) ? "พบแล้ว" : "ยังไม่พบ"}</figcaption></figure>)}</div></section>{session.activityAchievements.length>0 && <section className="night-recap" aria-label="ความสำเร็จกิจกรรมสมมติ"><h2>กิจกรรมหลังเรื่อง</h2><p>{session.activityAchievements.map(id=>id === "fictional_connection" ? "ช่วงเวลาร่วมกับเพื่อนสมมติ" : "เรื่องบังเอิญในงาน").join(" · ")}</p><p>คุณเก็บช่วงเวลาจากกิจกรรม {session.activities.length} ครั้งในเซสชันนี้</p><ul>{session.activities.map(item=><li key={item.attemptId}>{activityMemoryLabel(item)}</li>)}</ul></section>}<p>ความทรงจำสมมติในรอบนี้อยู่ในความจำและหายเมื่อรีเฟรช แยกจากความเห็นเกี่ยวกับงานจริงที่คุณแก้ไขได้ในเมนู</p><section className="night-recap" aria-label="Night Recap"><small>ENGR66 · NIGHT RECAP</small><h2>เรื่องราวของคุณในคืนนี้</h2><p>{session.runs.at(-1)?.ending.text ?? "คุณเลือกจังหวะของคืนนี้ได้ด้วยตัวเอง"}</p><p>{result.nightRecap.visitedZones.length ? `คุณแวะ ${result.nightRecap.visitedZones.join(" · ")}` : "คุณใช้เวลาในแบบของคุณ"}</p>{Object.values(result.nightRecap.zoneActions).length>0 && <p>{`สิ่งที่คุณเลือกทำ: ${Object.values(result.nightRecap.zoneActions).join(" · ")}`}</p>}</section>{session.runs.length ? session.runs.map((run,index)=><article key={run.sourceId ?? run.runId}><h2>{`คืนที่ ${index+1} · ${run.ending.title}`}</h2><p>{run.ending.text}</p>{run.relationship && <p>{`ความสัมพันธ์สมมติ: ${zoneFriends.find(friend=>friend.id === run.relationship?.friendId)?.name ?? "เพื่อน"} · ${run.relationship.kind === "romance" ? "ค่อย ๆ ทำความรู้จักเป็นพิเศษ" : run.relationship.kind === "friendship" ? "เพื่อนร่วมเรื่อง" : "อยู่เป็นเพื่อนกันเงียบ ๆ"}`}</p>}{run.mission && <p>{`ภารกิจในเรื่อง: ${run.mission.text}`}</p>}{run.arcs.length>0 && <p>{`เรื่องของเพื่อน: ${run.arcs.map(arc=>arc.resolution).join(" · ")}`}</p>}{run.moments.length>0 && <p>{`ช่วงเวลาที่จำได้: ${run.moments.join(" · ")}`}</p>}{run.visitedZones.length>0 && <p>{`สถานที่ที่แวะ: ${run.visitedZones.join(" · ")}`}</p>}{run.friendships.length>0 && <p>{`เพื่อนในเรื่อง: ${run.friendships.map(friend=>`${friend.name} (${friend.status === "shared" ? "ทำกิจกรรมด้วยกัน" : friend.status === "quiet" ? "พบกันแบบสบาย ๆ" : "แวะทักทาย"})`).join(" · ")}`}</p>}{run.achievements.length>0 && <p>{`ความสำเร็จสมมติ: ${run.achievements.map(id=>achievementLabels[id] ?? id).join(" · ")}`}</p>}</article>) : <p>คุณยังไม่มีความทรงจำที่บันทึกไว้</p>}{roam.story.visitedZones.length>0 && <article><h2>เรื่องเล่าจากการสำรวจ</h2><p>{`คุณแวะ ${roam.story.visitedZones.join(" · ")}`}</p>{Object.keys(roam.story.zoneActions).length>0 && <p>{`ช่วงเวลาที่คุณเลือก: ${Object.values(roam.story.zoneActions).join(" · ")}`}</p>}</article>}<button type="button" onClick={()=>setView("home")}>กลับไปหน้าจบเรื่อง</button></section>;
  if(view === "roam") return <section><h1>สำรวจงานอย่างอิสระ</h1><p>คุณแวะโซนสมมติได้โดยไม่เปลี่ยนคำตอบเกี่ยวกับงานจริง</p><ExplorationMap options={questions.find(item=>item.id === "zones")?.options ?? []} selected={[]} visited={roam.story.visitedZones} actions={roam.story.zoneActions} active={active} avatar={avatar} onPhoto={captured=>onSessionChange(previous=>collectPhoto(previous,captured,false))} allowPreferences={false} onVisit={zone=>{onRoamChange(previous=>visitZone(previous,zone));setActive(zone);}} onReturn={()=>setActive(null)} onAction={(zone,action)=>onRoamChange(previous=>chooseZoneAction(previous,zone,action))} onToggle={()=>{}} /><button type="button" onClick={()=>{setActive(null);setView("home");}}>กลับไปหน้าจบเรื่อง</button></section>;
  const shareAction = (
    <div className="persona-share-dropdown" data-share-dropdown="true">
      <button
        type="button"
        className="persona-share-trigger"
        aria-expanded={shareMenuOpen}
        aria-controls="persona-share-menu"
        onClick={() => setShareMenuOpen((open) => !open)}
      >
        <span>บันทึกภาพ / แชร์</span>
        <svg
          className={`persona-share-chevron${shareMenuOpen ? " is-open" : ""}`}
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {shareMenuOpen && (
        <div id="persona-share-menu" className="persona-share-menu" role="menu" aria-label="ตัวเลือกบันทึกภาพและแชร์">
          <button type="button" role="menuitem" onClick={() => void handleQuickShare("9:16", "download")}>
            บันทึกรูป IG Story (9:16)
          </button>
          <button type="button" role="menuitem" onClick={() => void handleQuickShare("4:5", "download")}>
            บันทึกรูปโพสต์ (4:5)
          </button>
          <button type="button" role="menuitem" onClick={() => void handleQuickShare("9:16", "share")}>
            แชร์ภาพตอนนี้
          </button>
        </div>
      )}
      {shareStatus && <p className="persona-share-status" role="status">{shareStatus}</p>}
      {exportError && <p className="persona-share-status" role="alert">{exportError}</p>}
      <button
        type="button"
        className="persona-replay-trigger"
        aria-label="เล่นเรื่องนี้ใหม่ (เก็บชื่อและอวตาร)"
        onClick={onReplay}
      >
        เริ่มเล่นใหม่อีกครั้ง
      </button>
    </div>
  );
  return <section className="postgame-hub"><div ref={heroAvatarRef}><PersonalityCard name={name} avatar={avatar} card={result.personaCard} personalizedIdentity={personalizedIdentity} shareAction={shareAction} /></div><section id="en66-oracle-section" className="postgame-oracle-section"><OracleBooth personaCard={result.personaCard} avatar={avatar} inline /></section>{!browserDemoMode && (Boolean(persistenceNotice) ? <><LateLuckyDrawOptIn /><p><a href="/privacy">จัดการข้อมูลและยกเลิก Lucky Draw</a></p></> : <p className="postgame-return-link"><a href="/start" onClick={() => { try { sessionStorage.removeItem("en66_local_replay"); } catch {} }}>กลับไปหน้าสรุปรอบแรก / สมัคร Lucky Draw →</a></p>)}<nav className="hub-actions" aria-label="เมนูหลังจบเรื่อง">
      <button type="button" className="hub-menu-card hub-menu-poster" aria-label="ดูโปสเตอร์ของคุณ" onClick={()=>setView("poster")}><strong>โปสเตอร์ของคุณ</strong><span>เก็บภาพคืนในจินตนาการ</span></button>
      <button type="button" className="hub-menu-card hub-menu-memory" aria-label="Memory Book" onClick={()=>setView("memory")}><strong>Memory Book</strong><span>ย้อนดูช่วงเวลาที่พบกัน</span></button>
      <button type="button" className="hub-menu-card hub-menu-connection" onClick={()=>setView("connection")}><strong>ชวนเพื่อนทำภารกิจ</strong><span>เลือกกิจกรรมสมมติในแบบของคุณ</span></button>
      <button type="button" className="hub-menu-card hub-menu-encounter" onClick={()=>setView("encounter")}><strong>เรื่องบังเอิญในงาน</strong><span>พบสถานการณ์สมมติอีกครั้ง</span></button>
      <button type="button" className="hub-menu-card hub-menu-avatar" aria-label="ปรับอวตาร" onClick={()=>setView("avatar")}><strong>ห้องแต่งตัว</strong><span>เปลี่ยนลุคให้หมีของคุณ</span></button>
      <button type="button" className="hub-menu-card hub-menu-roam" aria-label="สำรวจงานอย่างอิสระ" onClick={()=>setView("roam")}><strong>เดินเล่นรอบงาน</strong><span>กลับไปแวะโซนที่ชอบ</span></button>
      <button type="button" className="hub-menu-card hub-menu-preferences" aria-label="แก้ไขความเห็นเกี่ยวกับงาน" onClick={()=>setView("preferences")}><strong>ความเห็นเกี่ยวกับงาน</strong><span>ตอบหรือแก้ไขได้ตามต้องการ</span></button>
    </nav><p className="postgame-footer-notice">{persistenceNotice ?? (browserDemoMode ? "จบเรื่องราวฉบับทดลอง · ทุกอย่างเป็นเรื่องจำลอง ไม่ยืนยันการเข้าร่วมงานจริง ข้อมูลอยู่ในความจำและหายเมื่อรีเฟรช" : "รอบเล่นซ้ำในเครื่อง · ไม่บันทึกทับคำตอบเดิมในฐานข้อมูล")}</p></section>;
}
