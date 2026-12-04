"use client";
import {useState} from "react";
import {questions} from "./dream";
import {VenuePlanner} from "./venue-planner";
import {TravelEnvironment,VenueEnvironment} from "./travel-scene";
import "./dream.css";
export function TravelPreview(){
 const [kind,setKind]=useState<"venue"|"transport">("transport");
 const [venue,setVenue]=useState<string[]>([]),[transport,setTransport]=useState<string[]>([]);
 const [confirmed,setConfirmed]=useState(false);
 const q=questions.find(item=>item.id === kind)!;
 const selected=kind === "venue" ? venue : transport;
 return <main className={`dream-screen dream-scene-1 travel-preview-page ${kind === "venue" ? "m3-venue" : "m3-travel"}`}>
  {kind === "venue" && <VenueEnvironment choice={selected[0]} arrival={confirmed}/>}
  <header className="dream-header"><span>ตัวอย่างการเดินทาง · ข้อมูลชั่วคราว</span></header>
  <nav className="travel-preview-nav"><button type="button" onClick={()=>{setKind("transport");setConfirmed(false);}}>การเดินทาง</button><button type="button" onClick={()=>{setKind("venue");setConfirmed(false);}}>สถานที่</button></nav>
  <div className="travel-preview-layout">{kind === "transport" && <TravelEnvironment choice={selected[0]}/>}<section className="dream-card"><h2>{q.prompt}</h2><VenuePlanner kind={kind} options={q.options ?? []} selected={selected} onSelect={value=>{if(kind === "venue")setVenue([value]);else setTransport([value]);setConfirmed(false);}}/><button type="button" className="dream-next" disabled={!selected.length} onClick={()=>{if(kind === "transport")setKind("venue");else setConfirmed(true);}}>ยืนยัน →</button>{confirmed && <p role="status">ยืนยันตัวอย่างแล้ว</p>}</section></div>
 </main>;
}
