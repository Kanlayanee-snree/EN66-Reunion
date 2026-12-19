import { useState } from "react";
import { activeQuestions, eligible, questions, questionImportance, sampleRankings, toggleSelection, updatePlanningAnswer, type DreamState } from "./dream";
import { ArtistLineup, DressCodeControls, EnergyTickets, PartyInteraction } from "./party-interactions";
import { VenuePlanner } from "./venue-planner";

const budgetLabels:Record<string,string> = {"300":"ไม่เกิน 300 บาท","500":"301–500 บาท","700":"501–700 บาท","1000":"701–1,000 บาท","1500":"1,001–1,500 บาท","2000":"1,501–2,000 บาท","2001+":"มากกว่า 2,000 บาท",decline:"ไม่สะดวกตอบ","น่าจะมา":"ไปแน่นอน","อาจมา ขึ้นกับเงื่อนไข":"อาจจะไป ขึ้นกับเงื่อนไข","ไม่น่ามา":"ไม่น่าไป"};

export function preparePreferenceEdit(data:DreamState,id:string,values:string[],artistPremium:string):DreamState|null {
  const next=updatePlanningAnswer(data,id,values);
  if (!next) return null;
  if (id === "artists" && values.length && !next.planning.artist_premium) return updatePlanningAnswer(next,"artist_premium",[artistPremium]);
  return next;
}

/** Reuses the same validation as the story; no data is saved until the explicit button. */
export function PreferenceEditor({data,onSave,onClose,persisted=false}:{data:DreamState;onSave:(state:DreamState)=>void|Promise<void>;onClose:()=>void;persisted?:boolean}) {
  const [id,setId]=useState(questions[0].id);
  const [selection,setSelection]=useState<string[]>(data.planning[id] ?? []);
  const [text,setText]=useState((data.planning[id] ?? []).join(", "));
  const [message,setMessage]=useState("");
  const [saving,setSaving]=useState(false);
  const [artistPremium,setArtistPremium]=useState("");
  const question=questions.find(item=>item.id===id)!;
  function selectQuestion(nextId:string) { setId(nextId);setSelection(data.planning[nextId] ?? []);setText((data.planning[nextId] ?? []).join(", "));setMessage(""); }
  async function save() {
    const values=question.type === "text" ? (id === "artists" ? text.split(/[,，]/).map(value=>value.trim()).filter(Boolean) : text.trim() ? [text.trim()] : []) : selection;
    const next=persisted ? preparePreferenceEdit(data,id,values,artistPremium) : updatePlanningAnswer(data,id,values);
    if(!next) {setMessage("คุณตรวจสอบคำตอบ จำนวนตัวเลือก และช่วงงบอีกครั้ง");return;}
    setSaving(true);setMessage("");
    try {await onSave(next);setMessage(persisted ? "บันทึกคำตอบนี้แล้ว" : "บันทึกคำตอบนี้ในความจำของเกมแล้ว");}
    catch {setMessage("ยังบันทึกคำตอบนี้ไม่ได้ กรุณาลองอีกครั้ง");}
    finally {setSaving(false);}
  }
  return <section className="preference-editor" aria-label="แก้ไขความเห็นเกี่ยวกับงาน">
    <h1>แก้ไขความเห็นเกี่ยวกับงาน</h1><p>{persisted ? "คุณเลือกคำถามที่อยากตอบหรือแก้ไข แล้วกดบันทึกเพื่อยืนยัน" : "คุณเลือกคำถามที่อยากตอบหรือแก้ไขได้ ข้อมูลอยู่ในความจำและหายเมื่อรีเฟรช"}</p>
    <label htmlFor="preference-question">เลือกคำถาม</label><select id="preference-question" value={id} onChange={event=>selectQuestion(event.target.value)}>{activeQuestions.map(item=><option key={item.id} value={item.id}>{questionImportance(item)==="optional" ? "เพิ่มเติม · " : "หลัก · "}{item.prompt}</option>)}</select>
    <h2>{question.prompt}</h2>
    {!eligible(question,data) ? <p>คุณต้องเสนอชื่อศิลปินก่อน จึงจะตอบข้อนี้ได้</p> : id === "dress" ? <DressCodeControls value={text} onChange={setText} prompt={question.prompt} /> : question.type === "text" ? <>{id === "theme" && <div className="ranking-suggestions"><h3>ไอเดียธีมแนะนำ</h3><p>ตัวอย่างแนวคิดสำหรับเลือกหรือปรับแก้เอง (ไม่ใช่ผลโหวตจากเพื่อน)</p><ol>{sampleRankings.themes.items.map(item=><li key={item.value}><button type="button" onClick={()=>setText(item.value)}>{item.value}</button></li>)}</ol></div>}{id === "artists" && <p className="dream-hint">พิมพ์ชื่อศิลปินที่อยากชวนมาได้สูงสุด 3 ชื่อ คั่นด้วยเครื่องหมายจุลภาค</p>}<textarea aria-label={question.prompt} value={text} maxLength={question.id === "theme" ? 120 : 300} onChange={event=>setText(event.target.value)} />{id === "artists" && <ArtistLineup artists={text.split(/[,，]/).map(value=>value.trim()).filter(Boolean)} onChange={artists=>setText(artists.join(", "))} />}</> : id === "energy" ? <EnergyTickets options={question.options ?? []} selected={selection} onToggle={option=>setSelection(previous=>toggleSelection(question,previous,option))} /> : id === "transport" ? <VenuePlanner kind="transport" options={question.options ?? []} selected={selection} onSelect={option=>setSelection([option])} /> : id === "priorities" ? <PartyInteraction kind="priorities" options={question.options ?? []} selected={selection} max={question.max} onToggle={option=>setSelection(previous=>toggleSelection(question,previous,option))} /> : <div className="dream-options">{question.options?.map(option=><button type="button" key={option} aria-pressed={selection.includes(option)} onClick={()=>setSelection(previous=>toggleSelection(question,previous,option))}>{budgetLabels[option] ?? option}</button>)}</div>}
    {question.type === "multi" && <p>{question.max ? `คุณเลือกได้สูงสุด ${question.max} ตัวเลือก` : "เลือกได้มากกว่า 1 ข้อ"}</p>}
    {id === "artists" && <p>คุณเรียงชื่อด้วยเครื่องหมายจุลภาค การเปลี่ยนรายชื่อจะล้างคำตอบค่าใช้จ่ายศิลปินที่เคยตอบไว้</p>}
    {persisted && id === "artists" && text.trim() && JSON.stringify(text.split(/[,，]/).map(value=>value.trim()).filter(Boolean)) !== JSON.stringify(data.planning.artists ?? []) && <label>{questions.find(item=>item.id==="artist_premium")!.prompt}<select value={artistPremium} onChange={event=>setArtistPremium(event.target.value)}><option value="">เลือกคำตอบ</option>{questions.find(item=>item.id==="artist_premium")!.options!.map(option=><option key={option} value={option}>{option}</option>)}</select></label>}
    {message && <p role="status">{message}</p>}
    <button type="button" className="dream-next" disabled={saving || !eligible(question,data)} onClick={()=>void save()}>{saving ? "กำลังบันทึก..." : "บันทึกคำตอบนี้"}</button>
    <button type="button" onClick={onClose}>กลับไปหน้าจบเรื่อง</button>
  </section>;
}
