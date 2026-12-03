"use client";
import { useState } from "react";
import { AvatarRenderer } from "../avatar/avatar-renderer";
import { accessoryOptions, expressionOptions, furOptions, initialAvatar, outfitOptions, type AvatarConfig } from "../avatar/config";
import { resolvePose, type PoseName } from "./pose-assets";
import { ModularBear, type ModularPose } from "./modular-bear";
import { NpcSprite, type NpcId } from "../story/npc-sprites";
import { clipCatalog, clipFor, type ActorKind, type ClipId } from "./rig";
import "./playground.css";

const friends: {id:NpcId; label:string}[] = [{id:"pim",label:"พิม"},{id:"khao",label:"ข้าว"},{id:"note",label:"โน้ต"},{id:"ton",label:"ต้น"},{id:"mek",label:"เมฆ"},{id:"prae",label:"แพร"}];
export function CharacterPlayground() {
  const [actor,setActor]=useState<ActorKind>("npc");
  const [friend,setFriend]=useState<NpcId>("pim");
  const [clip,setClip]=useState<ClipId>("wave");
  const [config,setConfig]=useState<AvatarConfig>(initialAvatar);
  const [playing,setPlaying]=useState(true);
  const [speed,setSpeed]=useState("1");
  const [reduced,setReduced]=useState(false);
  const [environment,setEnvironment]=useState("floor");
  const [revision,setRevision]=useState(0);
  const [debug,setDebug]=useState(false);
  const available=clipFor(actor,clip).available && (actor !== "bear" || config.outfit === "casual" || config.outfit === "formal");
  const pose:ModularPose = clip === "sit" ? "sit" : clip === "wave" ? "wave" : "stand";
  const poseNames:Partial<Record<ClipId,PoseName>> = {idle:"standing",sit:"seated",wave:"wave",talk:"talking",eat:"eating",drink:"drinking",dance:"dancing",photo:"photo"};
  const poseName=poseNames[clip];
  const poseAsset = poseName ? resolvePose(config,poseName) : null;
  return <main className="rig-lab"><header><h1>ห้องทดลองตัวละคร</h1><p>ตัวอย่างงานระหว่างพัฒนา · การเคลื่อนไหวส่วนใหญ่ยังไม่พร้อม</p></header>
    <div className="rig-layout"><div className="rig-stage" data-environment={environment} data-compare={actor === "bear"} aria-label="พื้นที่แสดงตัวละคร">
      {environment === "desk" && <div className="rig-chair" aria-hidden="true" />}
      <div key={`${actor}-${clip}-${revision}`} className="rig-character" data-actor={actor} data-clip={available ? clip : "unavailable"} data-playing={playing && !reduced} style={{"--rig-duration":`${2 / Number(speed)}s`} as React.CSSProperties} role="img" aria-label={actor === "bear" ? "หมีตามชุดที่เลือก" : `ตัวละคร ${friends.find(item=>item.id===friend)?.label}`}>
        {actor === "bear" ? <AvatarRenderer config={config}/> : <NpcSprite id={friend} mood={clip === "wave" && available ? "cheer" : "idle"}/>}
      </div>
      {actor === "bear" && <div key={`${clip}-${revision}`} className="rig-modular" data-reduced={reduced} data-playing={playing && !reduced} style={{"--rig-duration":`${2 / Number(speed)}s`} as React.CSSProperties}><ModularBear config={config} pose={available ? pose : "stand"} debug={debug}/></div>}
      {actor === "bear" && <><span className="rig-reference-label">ต้นฉบับ</span><span className="rig-modular-label">แบบแยกชิ้น · ถูกปฏิเสธ</span></>}
      {environment === "desk" && <div className="rig-desk" aria-hidden="true"><div className="rig-laptop" /></div>}
    </div>
    <section className="rig-controls" aria-label="ตัวควบคุมตัวอย่าง">
      <label>ตัวละคร<select value={actor} onChange={e=>setActor(e.target.value as ActorKind)}><option value="bear">หมี</option><option value="npc">เพื่อน</option></select></label>
      {actor === "npc" && <label>เพื่อน<select value={friend} onChange={e=>setFriend(e.target.value as NpcId)}>{friends.map(item=><option value={item.id} key={item.id}>{item.label}</option>)}</select></label>}
      {actor === "bear" && <>
        <label>สีขน<select value={config.fur} onChange={e=>setConfig({...config,fur:e.target.value as AvatarConfig["fur"]})}>{furOptions.map(o=><option key={o.id} value={o.id}>{o.label}</option>)}</select></label>
        <label>ชุด<select value={config.outfit} onChange={e=>setConfig({...config,outfit:e.target.value as AvatarConfig["outfit"]})}>{outfitOptions.map(o=><option key={o.id} value={o.id}>{o.label}</option>)}</select></label>
        <label>สีหน้า<select value={config.expression} onChange={e=>setConfig({...config,expression:e.target.value as AvatarConfig["expression"]})}>{expressionOptions.map(o=><option key={o.id} value={o.id}>{o.label}</option>)}</select></label>
        <label>เครื่องประดับ<select value={config.accessory} onChange={e=>setConfig({...config,accessory:e.target.value as AvatarConfig["accessory"]})}>{accessoryOptions.map(o=><option key={o.id} value={o.id}>{o.label}</option>)}</select></label>
      </>}
      <label>ท่าทาง<select value={clip} onChange={e=>{setClip(e.target.value as ClipId);if(actor === "bear" && e.target.value === "sit") setEnvironment("desk");setRevision(n=>n+1);}}>{clipCatalog.map(([id,label])=><option value={id} key={id}>{actor === "bear" && id === "idle" ? "ยืน" : label}{clipFor(actor,id).available ? "" : " · ยังไม่พร้อม"}</option>)}</select></label>
      {actor === "bear" && <p>ภาพท่าสมบูรณ์: {poseAsset?.status ?? "MISSING"} · {poseAsset?.reason ?? (poseAsset ? "ใช้ตัวละครต้นฉบับ" : "ยังไม่มีภาพท่านี้") }</p>}
      <p role="status">{available ? "ตัวอย่างทดลอง: ยังรอการตรวจงานภาพ" : "ท่านี้ยังไม่พร้อม ตัวละครแสดงภาพนิ่ง"}</p>
      <label>ฉาก<select value={environment} onChange={e=>setEnvironment(e.target.value)}><option value="floor">พื้นโล่ง</option><option value="desk">โต๊ะและเก้าอี้</option></select></label>
      <label>ความเร็ว<select value={speed} onChange={e=>setSpeed(e.target.value)}><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label>
      {actor === "bear" && <label className="rig-check"><input type="checkbox" checked={debug} onChange={e=>setDebug(e.target.checked)}/> แสดงตำแหน่งข้อต่อขณะยืน</label>}
      <label className="rig-check"><input type="checkbox" checked={reduced} onChange={e=>setReduced(e.target.checked)}/> ลดการเคลื่อนไหว</label>
      <div className="rig-actions"><button type="button" onClick={()=>setPlaying(!playing)}>{playing ? "หยุดชั่วคราว" : "เล่นต่อ"}</button><button type="button" onClick={()=>{setRevision(n=>n+1);setPlaying(true);}}>เล่นใหม่</button></div>
    </section></div>
  </main>;
}
