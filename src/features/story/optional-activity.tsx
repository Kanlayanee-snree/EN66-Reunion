import { useState } from "react";
import Image from "next/image";
import { zoneFriends } from "./dream";
import { zoneImage } from "./exploration-map";
import { encounterReply, zoneActionReply } from "./story-dialogue";
import { activityForSeed, collectActivity, type ActivityKind, type AdventureSession } from "./session";

export function OptionalActivity({kind,session,onChange,onClose}:{kind:ActivityKind;session:AdventureSession;onChange:(update:(previous:AdventureSession)=>AdventureSession)=>void;onClose:()=>void}) {
  const [seed,setSeed]=useState(session.activities.length);
  const [choice,setChoice]=useState<string|null>(null);
  const activity=activityForSeed(kind,seed);
  const friend=zoneFriends.find(item=>item.id===activity.id);
  const banner=zoneImage(friend?.zone ?? null) ?? "/images/phase3/scene-exploration-floor-v1.webp";
  const reply=choice ? (friend ? zoneActionReply(friend.zone,choice) : encounterReply(choice,activity.id)) : "";
  function complete(value:string) {
    if(choice) return;
    const attemptId=`${kind}-${session.activities.length}-${seed}`;
    onChange(previous=>collectActivity(previous,{...activity,choice:value},attemptId));
    setChoice(value);
  }
  return <section className="optional-activity"><div className="optional-activity-banner"><Image src={banner} alt="" width={1672} height={941} sizes="(max-width:700px) 90vw, 720px" /></div><p className="dream-kicker">กิจกรรมสมมติ · เล่นได้ตามต้องการ</p><h1>{kind === "connection" ? "ชวนเพื่อนทำภารกิจ" : "เรื่องบังเอิญในงาน"}</h1><p>{kind === "connection" ? "เลือกใช้เวลาร่วมกับเพื่อนสมมติ หรือเลือกจังหวะสบาย ๆ ของคุณ" : "เลือกว่าจะตอบสถานการณ์สมมตินี้อย่างไร แล้วค้นพบเรื่องใหม่ได้อีก"}</p><h2>{activity.prompt}</h2>{choice ? <div className="character-response" role="status"><strong>เก็บช่วงเวลานี้แล้ว</strong><p>{reply}</p><p>ความสำเร็จสมมติถูกเก็บในเซสชันนี้ โดยไม่เปลี่ยนคำตอบงานจริง</p></div> : <div className="dream-options">{activity.choices.map(option=><button type="button" key={option} onClick={()=>complete(option)}>{option}</button>)}</div>}<button type="button" onClick={()=>{setSeed(value=>value+1);setChoice(null);}}>เจอเรื่องใหม่</button><button type="button" onClick={onClose}>กลับไปหน้าจบเรื่อง</button></section>;
}
