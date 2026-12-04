type Props = {kind:"period"|"days"; options:readonly string[]; selected:readonly string[]; onToggle:(value:string)=>void; confirmed?:boolean};

/** A date-free planning board bound to the original timing or day answer. */
export function PlanningBoard({kind,options,selected,onToggle,confirmed=false}:Props) {
  return <section className="planning-board" data-calendar-confirmed={confirmed} aria-label={kind === "days" ? "ปฏิทินวันว่างสมมติ" : "กระดานช่วงเวลาสมมติ"}>
    <div className="planning-note"><strong>เพื่อน A ฝากโน้ตไว้</strong><span>{kind === "days" ? "เราเริ่มจากชื่อวันก่อน วันที่จริงค่อยตกลงกัน" : "รอให้ทุกคนผ่านสอบหรือโปรเจกต์ก่อนดีไหม"}</span></div>
    <div className="planning-paper"><header><strong>{kind === "days" ? "ปฏิทินวันว่าง" : "ช่วงเวลาที่เป็นไปได้"}</strong><small>{kind === "days" ? "ปฏิทินสมมติ ไม่มีวันที่จัดงานจริง" : "ยังไม่ได้กำหนดวันจริง"}</small></header>
      <div className={`dream-options ${kind === "days" ? "interaction-days" : "planning-period"}`}>
        {options.map(option=><button type="button" key={option} aria-pressed={selected.includes(option)} disabled={confirmed} onClick={()=>onToggle(option)}>{option}</button>)}
      </div>
      {confirmed && <p className="planning-confirmed" role="status">บันทึกวันสะดวกแล้ว</p>}
    </div>
  </section>;
}
