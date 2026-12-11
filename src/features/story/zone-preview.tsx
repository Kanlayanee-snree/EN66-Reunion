"use client";
import { useState } from "react";
import { ExplorationMap } from "./exploration-map";
import { chooseZoneAction, initialDream, questions, visitZone } from "./dream";
import "./dream.css";

/** Isolated preview: no registration, persistence or production story state. */
export function ZonePreview() {
  const [data,setData]=useState(initialDream);
  const [active,setActive]=useState<string|null>(null);
  const zones=questions.find(item=>item.id === "zones")?.options ?? [];
  return <main className="dream-screen"><header className="dream-header"><span>ตัวอย่างโซน · ข้อมูลชั่วคราว</span></header><div className="scene-world-objects" style={{margin:"1rem auto",maxWidth:"55rem"}}>
    <ExplorationMap options={zones} selected={[]} visited={data.story.visitedZones} actions={data.story.zoneActions} active={active} allowPreferences={false} onVisit={zone=>{setActive(zone);setData(previous=>visitZone(previous,zone));}} onReturn={()=>setActive(null)} onAction={(zone,action)=>setData(previous=>chooseZoneAction(previous,zone,action))} onToggle={()=>{}}/>
  </div></main>;
}
