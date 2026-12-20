"use client";
import {useState} from "react";
import Link from "next/link";
import {answerQuestion,initialDream,questions,reopenAnswer,toggleSelection} from "./dream";
import {PlanningNotification} from "./planning-notification";
import {PlanningBoard} from "./planning-board";
import {TravelEnvironment} from "./travel-scene";
import "../shared/en66-theme.css";
import "./dream.css";
/** Local preview reuses the actual planning catalog and answer model. */
export function PlanningPreview(){
 const [state,setState]=useState(initialDream),[kind,setKind]=useState<"notification"|"period"|"days"|"confirmed"|"travel">("notification"),[selected,setSelected]=useState<string[]>([]),[error,setError]=useState(false);
 const question=questions.find(item=>item.id === (kind === "period" ? "period" : "days"))!;
 function confirm(){const next=answerQuestion(state,question,selected);if(!next){setError(true);return;}setState(next);setSelected([]);setError(false);setKind(kind === "period" ? "days" : "confirmed");}
 function edit(id:"period"|"days"){const old=state.planning[id] ?? [];setState(previous=>reopenAnswer(previous,id));setSelected(old);setError(false);setKind(id);}
 return <main className={`dream-screen ${kind === "travel"?"dream-scene-1":"dream-scene-0"} planning-preview-page`}><header className="dream-header">ตัวอย่างวางแผน · ข้อมูลชั่วคราว</header><nav className="travel-preview-nav"><Link href="/preview">ดูบทสนทนาเปิดเรื่อง</Link><button onClick={()=>edit("period")}>แก้ช่วงเวลา</button><button onClick={()=>edit("days")}>แก้วันสะดวก</button></nav><div className="planning-preview-layout"><div className="planning-preview-world scene-world-objects">{kind === "notification" ? <PlanningNotification/> : kind === "travel" ? <TravelEnvironment/> : <PlanningBoard kind={kind === "period" ? "period" : "days"} options={question.options ?? []} selected={kind === "confirmed" ? state.planning.days ?? [] : selected} confirmed={kind === "confirmed"} onToggle={value=>{setError(false);setSelected(previous=>toggleSelection(question,previous,value));}}/>}</div><section className="dream-card">{kind === "notification" ? <><h2>ข้อความจากกลุ่ม ENGR66</h2><p>เพื่อน ๆ ชวนคุณลองหาช่วงที่สะดวกด้วยกัน</p><button className="dream-next" onClick={()=>setKind("period")}>เปิดกระดานวางแผน →</button></> : kind === "travel" ? <><h2>ออกเดินทางในจินตนาการ</h2><p>คุณยังไม่ได้เลือกสถานที่หรือเส้นทางจริง</p><Link href="/travel-preview">ดูตัวอย่างการเดินทาง →</Link></> : kind === "confirmed" ? <><h2>บันทึกวันสะดวกแล้ว</h2><p>งานจำลองเวลา 18:00–22:00 น. ยังไม่มีวันที่จัดงานจริง</p><button className="dream-next" onClick={()=>setKind("travel")}>ไปต่อ →</button></> : <><h2>{question.prompt}</h2>{error && <p role="alert">คุณเลือกอย่างน้อยหนึ่งตัวเลือก</p>}<button className="dream-next" onClick={confirm}>ยืนยัน →</button></>}</section></div></main>;
}
