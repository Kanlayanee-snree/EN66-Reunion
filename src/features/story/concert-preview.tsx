"use client";
import {useState} from "react";
import {questions,toggleSelection} from "./dream";
import {ConcertEnvironment} from "./concert-environment";
import {ArtistLineup,EnergyTickets,PartyInteraction} from "./party-interactions";
import "../shared/en66-theme.css";
import "./dream.css";
export function ConcertPreview(){
 const [confirmed,setConfirmed]=useState(false);
 const [view,setView]=useState<"genres"|"performance"|"artists"|"energy">("genres");
 const [genres,setGenres]=useState<string[]>([]),[performance,setPerformance]=useState<string[]>([]),[energy,setEnergy]=useState<string[]>([]),[artistText,setArtistText]=useState("");
 const artists=artistText.split(/[,，]/).map(value=>value.trim()).filter(Boolean);
 const question=questions.find(q=>q.id===view)!;
 const selection=view==="genres"?genres:view==="performance"?performance:energy;
 function toggle(value:string){const update=(current:string[])=>toggleSelection(question,current,value);if(view==="genres")setGenres(update);else if(view==="performance")setPerformance(update);else setEnergy(update);}
 return <main className={`dream-screen ${view==="energy"?"dream-scene-6":"dream-scene-5"} m5-preview`}><header className="dream-header">ตัวอย่างเวทีและตั๋ว · ข้อมูลชั่วคราว</header><nav className="travel-preview-nav">{([['genres','แนวดนตรี'],['performance','การแสดง'],['artists','ศิลปิน'],['energy','ตั๋วพลังงาน']] as const).map(([id,label])=><button type="button" key={id} onClick={()=>{setView(id);setConfirmed(false);}}>{label}</button>)}</nav><div className="m5-preview-layout"><div className="m5-preview-world">{view==="energy"?<EnergyTickets options={question.options ?? []} selected={energy} onToggle={toggle}/>:<ConcertEnvironment genres={genres} performance={performance[0]} artists={artists}/>}</div><section className="dream-card"><h2>{question.prompt}</h2>{view==="energy"?<p>คุณใช้ตั๋วได้สูงสุดสามใบ หรือเลือกพักโดยไม่ใช้ตั๋ว</p>:view==="artists"?<><label>รายชื่อศิลปินสมมติ<textarea aria-label="รายชื่อศิลปินสมมติ" value={artistText} onChange={event=>setArtistText(event.target.value)}/></label><ArtistLineup artists={artists} onChange={values=>setArtistText(values.join(", "))}/></>:<PartyInteraction kind={view} options={question.options ?? []} selected={selection} max={question.max} onToggle={toggle}/>}<button type="button" className="dream-next" onClick={()=>setConfirmed(true)}>ยืนยันตัวอย่าง</button>{confirmed && <p role="status">ยืนยันตัวอย่างแล้ว</p>}</section></div></main>;
}
