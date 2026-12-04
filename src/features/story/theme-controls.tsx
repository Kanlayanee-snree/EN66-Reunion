import {sampleRankings} from "./dream";
/** The same editable, explicitly sampled suggestions are used in story and local preview. */
export function ThemeControls({value,onChange,prompt}:{value:string;onChange:(value:string)=>void;prompt:string}) {
 return <><div className="ranking-suggestions"><h3>เพื่อน ๆ คุณสนใจสิ่งนี้</h3><p className="dream-hint">ข้อมูลตัวอย่างเพื่อสาธิตเท่านั้น ไม่ใช่ผลตอบจากเพื่อนหรือผลโหวตจริง</p><ol>{sampleRankings.themes.items.map(item=><li key={item.value}><button type="button" onClick={()=>onChange(item.value)}>{item.value}</button></li>)}</ol><button type="button" onClick={()=>onChange("ไม่เจาะจง")}>ไม่เจาะจง</button></div><textarea aria-label={prompt} maxLength={120} value={value} onChange={event=>onChange(event.target.value)} placeholder="พิมพ์ธีมของคุณเองได้เลย" /></>;
}
