"use client";
import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { outfitOptions, type AvatarConfig } from "../avatar/config";
import { preparedPoseAssets, resolvePreparedPose } from "./pose-assets";
import { createFramePlayer, preloadFrames } from "./pose-player";

const poses = ["stand", "sit_chairfree", "wave_star", "wave_empty", "walk", "phone", "type_desk", "eat", "drink", "mic_cheer", "dance"] as const;
const animations = { wave: [0,1,2,3,2,3,1], walk: [0,1,2,3] } as const;
type Player = ReturnType<typeof createFramePlayer>;
export function PreparedPreview({config, reduced, speed}:{config:AvatarConfig;reduced:boolean;speed:string}) {
 const filterId=useId().replace(/:/g, "");
 const [pose,setPose]=useState<string>("stand");
 const [background,setBackground]=useState("dark");
 const [animation,setAnimation]=useState<"none"|"wave"|"walk">("none");
 const [frame,setFrame]=useState(0);
 const [playing,setPlaying]=useState(false);
 const [loaded,setLoaded]=useState(false);
 const player=useRef<Player|null>(null);
 const resolved=resolvePreparedPose(config,pose);
 const animationCompatible=config.outfit==="casual" && config.fur==="light" && config.expression==="blank" && config.accessory==="none";
 useEffect(()=>{
  if(animation==="none" || !animationCompatible) return;
  const frames=animations[animation].map(index=>`/images/poses/m9b/anim/bear-casual-${animation}-stabilized-f${index}.png`);
  let cancelled=false;
  const controller=createFramePlayer({frames,frameMs:animation === "wave" ? 180 : 185,reducedIndex:animation === "wave" ? 2 : 0,loop:true,onFrame:(_src,index)=>setFrame(index),onComplete:()=>{}});
  player.current=controller;
  preloadFrames(frames).then(()=>{if(!cancelled) setLoaded(true);}).catch(()=>{if(!cancelled) setLoaded(false);});
  return ()=>{cancelled=true;controller.cancel();player.current=null;};
 },[animation,animationCompatible,reduced]);
 useEffect(()=>{player.current?.setSpeed(Number(speed));},[speed,animation]);
 useEffect(()=>{if(reduced) player.current?.showReduced(); else if(playing && loaded) player.current?.play(); else player.current?.pause();},[reduced,playing,loaded,animation]);
 const framePath=animation!=="none" && animationCompatible ? `/images/poses/m9b/anim/bear-casual-${animation}-stabilized-f${animations[animation][Math.min(frame,animations[animation].length-1)]}.png` : null;
 return <section className="prepared-review" aria-label="ภาพท่า M9B">
  <h2>ภาพท่าสมบูรณ์ M9B · ทดลอง</h2><p>ภาพต้นฉบับพร้อมท่าทางใหม่ รอการตรวจภาพโดยผู้ใช้ ทดลองสีขนทุกชุดในท่ายืนและเครื่องประดับชุดเสื้อยืด สีหน้าเพิ่มเติมยังไม่รองรับ</p>
  <label>ท่า M9B <select value={pose} onChange={e=>setPose(e.target.value)}>{poses.map(p=><option key={p} value={p}>{p}</option>)}</select></label>{" "}
  <label>พื้นหลัง <select value={background} onChange={e=>setBackground(e.target.value)}><option value="dark">เข้ม</option><option value="light">อ่อน</option></select></label>
  <div className="prepared-stage" data-background={background}>
   {resolved.asset ? <svg className="prepared-avatar" viewBox={`0 0 ${resolved.asset.width} ${resolved.asset.height}`} role="img" aria-label={`ภาพทดลอง ${config.outfit} ${pose} ${config.fur} ${config.accessory}`}>
    <defs><mask id={`fur-${filterId}`} maskUnits="userSpaceOnUse" x="0" y="0" width={resolved.asset.width} height={resolved.asset.height}><image href={`/images/poses/m9b/masks/${config.outfit}-stand-fur-mask.png`} width={resolved.asset.width} height={resolved.asset.height}/></mask><filter id={`color-${filterId}`} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={config.fur === "cream" ? ".30 .59 .11 0 .17 .30 .59 .11 0 .12 .30 .59 .11 0 .08 0 0 0 1 0" : config.fur === "dark" ? ".21 .41 .08 0 .04 .21 .41 .08 0 -.04 .21 .41 .08 0 -.08 0 0 0 1 0" : ".30 .59 .11 0 0 .30 .59 .11 0 0 .30 .59 .11 0 0 0 0 0 1 0"}/></filter></defs>
    <image href={resolved.asset.src} width={resolved.asset.width} height={resolved.asset.height}/>
    {config.fur!=="light" && <image data-layer="fur" href={resolved.asset.src} width={resolved.asset.width} height={resolved.asset.height} mask={`url(#fur-${filterId})`} filter={`url(#color-${filterId})`}/>}
    {config.accessory!=="none" && <image data-layer="accessory" href={`/images/poses/m9b/accessories/${config.accessory}.svg`} x={config.accessory==="flower" ? 220 : config.accessory==="glasses" ? 91 : 109} y={config.accessory==="flower" ? 1 : config.accessory==="glasses" ? 50 : config.accessory==="crown" ? 3 : 228} width={config.accessory==="glasses" ? 173 : config.accessory==="flower" ? 49 : 100} height={config.accessory==="glasses" ? 72 : config.accessory==="flower" ? 49 : 50}/>}
   </svg> : <p role="status">{resolved.reason}</p>}
  </div>
  <details><summary>ตารางท่าที่มีตามชุด</summary><table><thead><tr><th>ชุด</th>{poses.map(p=><th key={p}>{p}</th>)}</tr></thead><tbody>{outfitOptions.map(outfit=><tr key={outfit.id}><th>{outfit.label}</th>{poses.map(p=><td key={p}>{preparedPoseAssets.some(a=>a.outfit===outfit.id && a.pose===p)?"ทดลอง":"—"}</td>)}</tr>)}</tbody></table></details>
  <h3>เฟรมเคลื่อนไหวทดลอง · ชุดเสื้อยืดเท่านั้น</h3><p>ภาพแต่ละเฟรมยังรอตรวจความต่อเนื่องและขอบ ไม่ใช้ในเกมหลัก</p>
  <label>คลิป <select value={animation} onChange={e=>{setAnimation(e.target.value as typeof animation);setLoaded(false);setPlaying(false);setFrame(0);}}><option value="none">ปิด</option><option value="wave">โบกมือ</option><option value="walk">เดิน</option></select></label>
  {animation!=="none" && (animationCompatible ? <><div className="prepared-stage" data-background={background}>{framePath && <Image src={framePath} width={335} height={383} alt={`เฟรม ${frame+1} ของ ${animation}`} unoptimized/>}</div><p>เฟรม {frame+1} · {loaded ? "พร้อม" : "กำลังโหลดหรือโหลดไม่สำเร็จ"}</p><button type="button" disabled={!loaded || reduced} onClick={()=>setPlaying(!playing)}>{playing?"หยุดชั่วคราว":"เล่น"}</button>{" "}<button type="button" disabled={!loaded || reduced} onClick={()=>{player.current?.replay();setPlaying(true);}}>เล่นใหม่</button></> : <p role="status">คลิปนี้ยังไม่รองรับชุดหรือการปรับแต่งที่เลือก</p>)}
 </section>;
}
