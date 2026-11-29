import { useState } from "react";
import { eligible, questions, questionImportance, sampleRankings, toggleSelection, updatePlanningAnswer, type DreamState } from "./dream";
import { ArtistLineup, EnergyTickets, PartyInteraction } from "./party-interactions";
import { VenuePlanner } from "./venue-planner";

const budgetLabels:Record<string,string> = {"300":"ไม่เกิน 300 บาท","500":"301–500 บาท","700":"501–700 บาท","1000":"701–1,000 บาท","1500":"1,001–1,500 บาท","2000":"1,501–2,000 บาท","2001+":"มากกว่า 2,000 บาท",unsure:"ยังไม่แน่ใจ / ไม่สะดวกตอบ"};

/** Reuses the same validation as the story; no data is saved until the explicit button. */
export function PreferenceEditor({data,onSave,onClose}:{data:DreamState;onSave:(state:DreamState)=>void;onClose:()=>void}) {
  const [id,setId]=useState(questions[0].id);
  const [selection,setSelection]=useState<string[]>(data.planning[id] ?? []);
  const [text,setText]=useState((data.planning[id] ?? []).join(", "));
  const [message,setMessage]=useState("");
  const question=questions.find(item=>item.id===id)!;
  function selectQuestion(nextId:string) { setId(nextId);setSelection(data.planning[nextId] ?? []);setText((data.planning[nextId] ?? []).join(", "));setMessage(""); }
  function save() {
    const values=question.type === "text" ? (id === "artists" ? text.split(/[,，]/).map(value=>value.trim()).filter(Boolean) : text.trim() ? [text.trim()] : []) : selection;
    const next=updatePlanningAnswer(data,id,values);
    if(!next) {setMessage("คุณตรวจสอบคำตอบ จำนวนตัวเลือก และช่วงงบอีกครั้ง");return;}
    onSave(next);setMessage("บันทึกคำตอบนี้ในความจำของเกมแล้ว");
  }
  return <section className="preference-editor" aria-label="แก้ไขความเห็นเกี่ยวกับงาน">
    <h1>แก้ไขความเห็นเกี่ยวกับงาน</h1><p>คุณเลือกคำถามที่อยากตอบหรือแก้ไขได้ ข้อมูลอยู่ในความจำและหายเมื่อรีเฟรช</p>
    <label htmlFor="preference-question">เลือกคำถาม</label><select id="preference-question" value={id} onChange={event=>selectQuestion(event.target.value)}>{questions.map(item=><option key={item.id} value={item.id}>{questionImportance(item)==="optional" ? "เพิ่มเติม · " : "หลัก · "}{item.prompt}</option>)}</select>
    <h2>{question.prompt}</h2>
    {!eligible(question,data) ? <p>คุณต้องเสนอชื่อศิลปินก่อน จึงจะตอบข้อนี้ได้</p> : question.type === "text" ? <>{(id === "artists" || id === "theme") && <div className="ranking-suggestions"><h3>เพื่อน ๆ คุณสนใจสิ่งนี้</h3><p>ข้อมูลตัวอย่างเพื่อสาธิตเท่านั้น ไม่ใช่ผลโหวตจริง</p><ol>{sampleRankings[id === "artists" ? "artists" : "themes"].items.map(item=><li key={item.value}><button type="button" onClick={()=>setText(previous=>id === "artists" && previous.trim() ? `${previous.trim()}, ${item.value}` : item.value)}>{item.value}</button></li>)}</ol></div>}<textarea aria-label={question.prompt} value={text} maxLength={question.id === "theme" ? 120 : 300} onChange={event=>setText(event.target.value)} />{id === "artists" && <ArtistLineup artists={text.split(/[,，]/).map(value=>value.trim()).filter(Boolean)} onChange={artists=>setText(artists.join(", "))} />}</> : id === "energy" ? <EnergyTickets options={question.options ?? []} selected={selection} onToggle={option=>setSelection(previous=>toggleSelection(question,previous,option))} /> : id === "transport" ? <VenuePlanner kind="transport" options={question.options ?? []} selected={selection} onSelect={option=>setSelection([option])} /> : id === "priorities" ? <PartyInteraction kind="priorities" options={question.options ?? []} selected={selection} max={question.max} onToggle={option=>setSelection(previous=>toggleSelection(question,previous,option))} /> : <div className="dream-options">{question.options?.map(option=><button type="button" key={option} aria-pressed={selection.includes(option)} onClick={()=>setSelection(previous=>toggleSelection(question,previous,option))}>{budgetLabels[option] ?? option}</button>)}</div>}
    {question.type === "multi" && <p>คุณเลือกได้สูงสุด {question.max} ตัวเลือก</p>}
    {id === "artists" && <p>คุณเรียงชื่อด้วยเครื่องหมายจุลภาค การเปลี่ยนรายชื่อจะล้างคำตอบค่าใช้จ่ายศิลปินที่เคยตอบไว้</p>}
    {message && <p role="status">{message}</p>}
    <button type="button" className="dream-next" disabled={!eligible(question,data)} onClick={save}>บันทึกคำตอบนี้</button>
    <button type="button" onClick={onClose}>กลับไปหน้าจบเรื่อง</button>
  </section>;
}
