import { budgetValid, moveRanked } from "./dream";
import { NpcAvatar } from "./npc-sprites";
type Kind = "drinks"|"genres"|"performance"|"budget_comfort"|"budget_max"|"priorities";
type Props = {kind:Kind; options:readonly string[]; selected:readonly string[]; onToggle:(value:string)=>void; max?:number; labels?:Record<string,string>; comfortable?:string; exclusive?:readonly string[]};

/** Ticket slots and stations edit the same Energy Ticket answer. */
export function EnergyTickets({options,selected,onToggle}:{options:readonly string[]; selected:readonly string[]; onToggle:(value:string)=>void}) {
  const allocations=selected.filter(value=>value !== "นั่งพัก");
  return <section className="energy-game" aria-label="ตั๋วพลังงานสามใบ">
    <p>คุณแตะกิจกรรมเพื่อใช้ตั๋ว และแตะตั๋วที่ใช้แล้วเพื่อนำออกหรือเปลี่ยนกิจกรรมได้</p>
    <div className="energy-wallet" aria-label={`ตั๋วว่าง ${3-allocations.length} ใบ`}>
      {[0,1,2].map(index=>allocations[index] ? <button type="button" className="energy-ticket allocated" key={index} aria-label={`นำตั๋วออกจาก ${allocations[index]}`} onClick={()=>onToggle(allocations[index])}><small>EN66 · {index+1}</small><span>{allocations[index]}</span><span aria-hidden="true">×</span></button> : <div className="energy-ticket empty" key={index}><small>EN66 · {index+1}</small><span>ตั๋วว่าง</span></div>)}
    </div>
    <p>{`ตั๋วว่าง ${3-allocations.length} ใบ`}{selected.includes("นั่งพัก") ? " · คุณเลือกพักได้โดยไม่ใช้ตั๋ว" : ""}</p>
    <div className="dream-options energy-stations" aria-label="สถานีกิจกรรมสมมติ">{options.map(option=><button type="button" key={option} aria-pressed={selected.includes(option)} disabled={option !== "นั่งพัก" && !selected.includes(option) && allocations.length>=3} onClick={()=>onToggle(option)}><span aria-hidden="true">✦ </span>{option}</button>)}</div>
  </section>;
}

/** The stage edits the same ordered text answer; no booking or additional answer is created. */
export function ArtistLineup({artists,onChange}:{artists:readonly string[]; onChange:(artists:string[])=>void}) {
  return <section className="artist-stage" aria-label="เวทีศิลปินในจินตนาการ">
    <h3>✦ เวทีศิลปินในจินตนาการ ✦</h3><p>คุณปรับลำดับหรือนำรายชื่อออกได้ ยังไม่มีการจองจริง</p>
    {artists.length ? <ol className="artist-order" aria-label="ลำดับศิลปินที่คุณเสนอ">{artists.map((artist,index)=><li key={`${index}-${artist}`}><span>{artist}</span><div><button type="button" disabled={index===0} aria-label={`เลื่อน ${artist} ขึ้น`} onClick={()=>onChange(moveRanked(artists,index,-1))}>↑</button><button type="button" disabled={index===artists.length-1} aria-label={`เลื่อน ${artist} ลง`} onClick={()=>onChange(moveRanked(artists,index,1))}>↓</button><button type="button" aria-label={`นำ ${artist} ออกจากรายการ`} onClick={()=>onChange(artists.filter((_,i)=>i!==index))}>×</button></div></li>)}</ol> : <p>คุณยังไม่เสนอศิลปิน ข้ามข้อนี้ได้</p>}
  </section>;
}

/** Decorative garment sketches describe event dress codes; they are not avatar configuration. */
export function DressCodePreview({option}:{option:string}) {
  const formal=option === "กาลา", smart=option === "สมาร์ตแคชชวล", retro=option === "ย้อนยุค", workshop=option === "เสื้อช็อป", fancy=option === "แฟนซี";
  if (formal) return <svg className="dress-code-preview" viewBox="0 0 80 80" aria-hidden="true" focusable="false">
    <path d="M28 43h24l3 29H43l-3-21-3 21H25z" fill="#373255" stroke="#f4ca83" strokeWidth="1.5"/>
    <path d="M27 12 17 17 11 40l10 3 4-13-1 24h32l-1-24 4 13 10-3-6-23-10-5-13 8z" fill="#49436d" stroke="#f4ca83" strokeWidth="2" strokeLinejoin="round"/>
    <path d="m28 13 12 17 12-17-5 23-7 8-7-8z" fill="#fff0d9"/><path d="m28 13 5 22 7 9-10-5 2-4-5-3z M52 13l-5 22-7 9 10-5-2-4 5-3z" fill="#8272b3"/>
    <path d="m33 25 7 4 7-4-2 8-5-3-5 3z" fill="#f4ca83"/><circle cx="40" cy="47" r="1.4" fill="#f4ca83"/>
  </svg>;
  if (retro) return <svg className="dress-code-preview" viewBox="0 0 80 80" aria-hidden="true" focusable="false">
    <path d="M28 43h24l6 29H43l-3-18-3 18H22z" fill="#8272b3" stroke="#f4ca83" strokeWidth="2"/>
    <path d="M27 13 17 18 10 35l10 4 5-10-1 20q16 5 32 0l-1-20 5 10 10-4-7-17-10-5q-13 12-26 0z" fill="#bca9db" stroke="#f4ca83" strokeWidth="2" strokeLinejoin="round"/>
    <path d="M27 13 40 27 53 13 M24 44q16 4 32 0" fill="none" stroke="#fff0d9" strokeWidth="2"/><circle cx="31" cy="34" r="2.2" fill="#fff0d9"/><circle cx="48" cy="36" r="2.2" fill="#fff0d9"/><circle cx="40" cy="41" r="2.2" fill="#fff0d9"/>
  </svg>;
  if (fancy) return <svg className="dress-code-preview" viewBox="0 0 80 80" aria-hidden="true" focusable="false">
    <path d="M27 25 13 34 6 67q34 12 68 0l-7-33-14-9q-13 10-26 0z" fill="#8272b3" stroke="#f4ca83" strokeWidth="2" strokeLinejoin="round"/>
    <path d="M28 25q12 12 24 0 M18 64q22 6 44 0" fill="none" stroke="#fff0d9" strokeWidth="2"/>
    <path d="m40 36 2.5 7 7.5.2-6 4.5 2.2 7.1-6.2-4.2-6.2 4.2 2.2-7.1-6-4.5 7.5-.2z" fill="#f4ca83"/>
    <path d="m30 19 10-15 10 15z" fill="#bca9db" stroke="#f4ca83" strokeWidth="2"/><circle cx="40" cy="5" r="2" fill="#f4ca83"/>
  </svg>;
  const fill=workshop ? "#354562" : "#e7d7f4";
  return <svg className="dress-code-preview" viewBox="0 0 80 80" aria-hidden="true" focusable="false">
    <path d="M27 17 16 22 8 37 19 42 23 34 23 69Q40 73 57 69V34L61 42 72 37 64 22 53 17Q49 24 40 24T27 17Z" fill={fill} stroke="#f4ca83" strokeWidth="2" strokeLinejoin="round"/>
    {(workshop || smart) && <><path d="M28 18 40 33 52 18 M40 33V68" fill="none" stroke={smart ? "#8272b3" : "#fff0d9"} strokeWidth="2"/><path d="M44 39h8v6h-8z" fill="none" stroke="#f4ca83" strokeWidth="1.5"/></>}
    {!smart && !workshop && <path d="M31 19Q40 30 49 19 M28 61Q40 64 52 61" fill="none" stroke="#8272b3" strokeWidth="2"/>}
  </svg>;
}

/** Music choices share the scene's stage rather than rendering a second copy of its artwork. */
function ConcertBoard({options,selected,onToggle,max,exclusive=[]}:Pick<Props,"options"|"selected"|"onToggle"|"max"|"exclusive">) {
  return <section className="concert-board" aria-label="เลือกเสียงเพลงสำหรับเวทีสมมติ">
    <div className="concert-stage" aria-label="เวทีสมมติ"><div className="concert-reveal" aria-hidden="true"><span>✦</span><span>♪</span><span>✦</span></div><div className={`concert-eq ${selected.length ? "active" : ""}`} aria-hidden="true"><span/><span/><span/><span/><span/></div><strong>✦ เวทีในจินตนาการ ✦</strong><p>{selected.length ? selected.join(" · ") : "ไฟค่อย ๆ สว่าง เวทีสมมติรอเสียงเพลงจากคุณ"}</p><small>ยังไม่มีการจองศิลปิน</small></div>
    <div className="dream-options concert-choices">{options.map(option=><button type="button" key={option} aria-pressed={selected.includes(option)} disabled={Boolean(max && !selected.includes(option) && !exclusive.includes(option) && selected.length>=max)} onClick={()=>onToggle(option)}>{option}</button>)}</div>
  </section>;
}

/** Visual interactions retain the original normalized question values. */
export function PartyInteraction({kind,options,selected,onToggle,max,labels={},comfortable,exclusive=[]}:Props) {
  const budget=kind === "budget_comfort" || kind === "budget_max";
  const stage=kind === "genres" || kind === "performance";
  if (stage) return <ConcertBoard options={options} selected={selected} onToggle={onToggle} max={max} exclusive={exclusive} />;
  const amount=budget && selected[0] !== "unsure" ? Number.parseInt(selected[0] ?? "",10) : NaN;
  return <div className={`party-interaction party-${kind}`}>
    {kind === "drinks" && <div className="drink-tray" data-world-prop="drinks"><strong>เมนูเครื่องดื่มสมมติ</strong><p>{selected.length ? `คุณเลือก ${selected.join(" · ")}` : "คุณเลือกเครื่องดื่มที่อยากให้มีได้"}</p>{selected.length > 0 && <div className="drink-serving-bar" aria-hidden="true">{selected.map(item=><span className="drink-glass-chip" key={item}><svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 6 H18 L16 20 H8 Z" fill="#fff0d9" stroke="#f4ca83" strokeWidth="1.6"/><path d="M12 6 L14.5 2 H17" fill="none" stroke="#f4ca83" strokeWidth="1.6"/><path d="M7.5 13 H16.5 L16 19 H8 Z" fill="#bca9db"/></svg><span>{item}</span></span>)}</div>}</div>}
    {budget && <div className="budget-display"><div className="budget-receipt"><div className="receipt-header"><NpcAvatar id="treasurer" size={28} /><strong>เครื่องคิดเลขของเหรัญญิก</strong></div>{Number.isFinite(amount) ? <><meter min={0} max={2001} value={amount} aria-label="ช่วงงบที่คุณเลือก" aria-valuetext={labels[selected[0]] ?? selected[0]} /><p>ช่วงที่คุณเลือก: {labels[selected[0]] ?? selected[0]}</p></> : <p>คุณยังไม่ระบุช่วงงบ</p>}{kind === "budget_max" && comfortable && <p>ช่วงที่คุณสบายใจ: {labels[comfortable] ?? comfortable}</p>}{kind === "budget_max" && !budgetValid(comfortable,selected[0]) && <p role="status">งบสูงสุดที่คุณเลือกต่ำกว่าช่วงที่คุณสบายใจ คุณเปลี่ยนช่วงใดช่วงหนึ่งได้</p>}<small>ตัวเลขเป็นช่วงสมมติ ไม่ใช่ราคาบัตรจริง</small></div><div className="budget-calculator" aria-hidden="true"><span className="calc-lcd">{Number.isFinite(amount) ? (labels[selected[0]] ?? selected[0]) : "EN66 ---"}</span><span>7　8　9</span><span>4　5　6</span><span>1　2　3</span><span>0　＋　＝</span></div></div>}
    {kind === "priorities" && <div className="priority-display"><strong>{`สิ่งที่คุณปกป้องไว้ ${selected.length} จาก ${max ?? 3}`}</strong><p>คุณเลือกสิ่งสำคัญจากด้านล่าง และแตะดาวเพื่อนำออกได้</p><div className="priority-slots" aria-label="สิ่งที่คุณเลือกปกป้อง">{selected.map(option=><button type="button" key={option} aria-label={`นำ ${option} ออกจากสิ่งที่ปกป้อง`} onClick={()=>onToggle(option)}><span aria-hidden="true">★ </span>{option}<span aria-hidden="true"> ×</span></button>)}{selected.length < (max ?? 3) && <span className="priority-empty">{`ช่องว่าง ${(max ?? 3)-selected.length} ช่อง`}</span>}</div><small>ความปลอดภัยและการเข้าถึงเป็นพื้นฐานสำหรับทุกคน</small></div>}
    <div className={`dream-options party-choices party-choices-${kind}`}>
      {options.map(option=><button type="button" key={option} aria-pressed={selected.includes(option)} disabled={Boolean(max && !selected.includes(option) && !exclusive.includes(option) && selected.length>=max)} onClick={()=>onToggle(option)}>{kind === "drinks" && <svg className="drink-icon-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7 H17 L15.5 20 H8.5 Z" fill="#fff0d9" stroke="#f4ca83" strokeWidth="1.6"/><path d="M12 7 L14.5 2.5 H17" fill="none" stroke="#f4ca83" strokeWidth="1.6" strokeLinecap="round"/><path d="M8.5 13 H15.5" stroke="#a99bd5" strokeWidth="2"/></svg>}{kind === "priorities" && <span aria-hidden="true">✦ </span>}{labels[option] ?? option}</button>)}
    </div>
  </div>;
}
