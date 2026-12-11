"use client";
import {useState} from "react";
import {answerQuestion,initialDream,questions,reopenAnswer,visitZone,chooseZoneAction} from "./dream";
import {BudgetDesk} from "./budget-desk";
import {FarewellGallery} from "./farewell-gallery";
import {PartyInteraction} from "./party-interactions";
import "../shared/en66-theme.css";
import "./dream.css";
const labels:Record<string,string>={"300":"ไม่เกิน 300 บาท","500":"301–500 บาท","700":"501–700 บาท","1000":"701–1,000 บาท","1500":"1,001–1,500 บาท","2000":"1,501–2,000 บาท","2001+":"มากกว่า 2,000 บาท","unsure":"ยังไม่แน่ใจ / ไม่สะดวกตอบ"};
export function TreasurerPreview(){
 const [state,setState]=useState(initialDream),[kind,setKind]=useState<"budget_comfort"|"budget_max"|"farewell">("budget_comfort"),[selection,setSelection]=useState<string[]>([]),[error,setError]=useState(false),[paused,setPaused]=useState(false),[speed,setSpeed]=useState(1);
 const question=questions.find(q=>q.id===kind);
 function confirm(){if(!question)return;const next=answerQuestion(state,question,selection);if(!next){setError(true);return;}setState(next);setSelection([]);setError(false);if(kind==="budget_comfort")setKind("budget_max");}
 function edit(id:"budget_comfort"|"budget_max"){setState(previous=>reopenAnswer(previous,id));setKind(id);setSelection([]);setError(false);}
 return <main className={`dream-screen ${kind === "farewell"?"dream-scene-8":"dream-scene-7"} m6-preview`}><header className="dream-header">ตัวอย่างเหรัญญิกและความทรงจำ · ข้อมูลชั่วคราว</header><nav className="travel-preview-nav"><button onClick={()=>edit("budget_comfort")}>แก้งบที่สบายใจ</button><button onClick={()=>edit("budget_max")}>แก้งบสูงสุด</button><button onClick={()=>setKind("farewell")}>ช่วงอำลา</button></nav><div className="m6-preview-layout"><div className="m6-preview-world">{kind === "farewell" ? <FarewellGallery state={state} paused={paused} speed={speed}/> : <BudgetDesk comfortable={state.planning.budget_comfort?.[0]} maximum={state.planning.budget_max?.[0]} draft={selection[0]} labels={labels}/>}</div><section className="dream-card">{kind === "farewell" ? <><h2>ช่วงอำลา</h2><p>ตัวอย่างความทรงจำจากเหตุการณ์สมมติ</p><button onClick={()=>setState(previous=>chooseZoneAction(visitZone(previous,"Photobooth"),"Photobooth","ถ่ายภาพกับเพื่อน"))}>เพิ่มความทรงจำตัวอย่าง</button><button onClick={()=>setPaused(value=>!value)}>{paused?"เล่นต่อ":"หยุดชั่วคราว"}</button><label>ความเร็ว <select aria-label="ความเร็วเรื่องราว" value={speed} onChange={event=>setSpeed(Number(event.target.value))}><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label></> : question && <><h2>{question.prompt}</h2><PartyInteraction kind={kind} options={question.options ?? []} selected={selection} labels={labels} comfortable={state.planning.budget_comfort?.[0]} onToggle={value=>{setSelection([value]);setError(false);}}/>{error && <p role="alert">คุณตรวจสอบจำนวนและตัวเลือกอีกครั้ง</p>}<button className="dream-next" onClick={confirm}>ยืนยัน →</button></>}</section></div></main>;
}
