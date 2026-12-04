"use client";
import {useState} from "react";
import {initialAvatar} from "../avatar/config";
import {questions} from "./dream";
import {ThemeControls} from "./theme-controls";
import {SceneStage} from "./scene-stage";
import {VenueEnvironment} from "./travel-scene";
import "../shared/en66-theme.css";
import "./dream.css";

/** Isolated, in-memory inspection of the same stage, venue mapping and theme catalog. */
export function ThemePreview() {
 const [theme,setTheme]=useState("");
 const [venue,setVenue]=useState("ห้องจัดเลี้ยงโรงแรม");
 const [phase,setPhase]=useState<"entrance"|"theme"|"confirmed">("entrance");
 const prompt=questions.find(q=>q.id === "theme")!;
 return <main className={`dream-screen dream-scene-2 m4-theme theme-preview-page`}>
  <VenueEnvironment choice={venue} arrival={phase === "entrance"}/>
  <header className="dream-header"><span>ตัวอย่างฉากทางเข้าและธีม · ข้อมูลชั่วคราว</span></header>
  <nav className="travel-preview-nav"><button onClick={()=>setPhase("entrance")}>ทางเข้า</button><button onClick={()=>setPhase("theme")}>ออกแบบธีม</button></nav>
  <div className="theme-preview-layout">
   <SceneStage scene={2} name="ตัวอย่าง" avatar={initialAvatar} hideActors visualState={{venue,theme}} />
   <section className="dream-card">
    <label>สถานที่สมมติ <select aria-label="สถานที่สมมติ" value={venue} onChange={event=>setVenue(event.target.value)}>{questions.find(q=>q.id === "venue")!.options!.map(option=><option key={option}>{option}</option>)}</select></label>
    {phase === "entrance" ? <><h2>ถึงทางเข้างานแล้ว</h2><p>เพื่อน A: ยินดีต้อนรับ เข้ามาดูห้องงานกัน</p><button className="dream-next" onClick={()=>setPhase("theme")}>เข้าสู่ห้องงาน →</button></> : <><h2>{prompt.prompt}</h2><ThemeControls value={theme} prompt={prompt.prompt} onChange={value=>{setTheme(value);setPhase("theme");}} /><button className="dream-next" disabled={!theme.trim()} onClick={()=>setPhase("confirmed")}>ยืนยัน →</button>{phase === "confirmed" && <p role="status">ยืนยันตัวอย่างแล้ว</p>}</>}
   </section>
  </div>
 </main>;
}
