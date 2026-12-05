import { AvatarRenderer } from "../avatar/avatar-renderer";
import type { AvatarConfig } from "../avatar/config";
import { resolvePreparedPose } from "../character-playground/pose-assets";
import { PreparedCharacter } from "../character-playground/prepared-character";

type Props = {kind:"period"|"days"; options:readonly string[]; selected:readonly string[]; onToggle:(value:string)=>void; confirmed?:boolean; avatar?:AvatarConfig};

/** A date-free planning board bound to the original timing or day answer. */
export function PlanningBoard({kind,options,selected,onToggle,confirmed=false,avatar}:Props) {
  const targetPose = kind === "period" && selected.length === 0 ? "phone" : "type_desk";
  const resolved = avatar ? resolvePreparedPose(avatar, targetPose) : null;
  const fallbackSeated = avatar && !resolved?.asset ? resolvePreparedPose(avatar, "sit_chairfree") : null;
  const activeAsset = resolved?.asset ?? fallbackSeated?.asset ?? null;
  const activePose = resolved?.asset ? targetPose : "sit_chairfree";

  return <section className="planning-board" data-calendar-confirmed={confirmed} aria-label={kind === "days" ? "ปฏิทินวันว่างสมมติ" : "กระดานช่วงเวลาสมมติ"}>
    <div className="planning-note"><strong>เพื่อน A ฝากโน้ตไว้</strong><span>{kind === "days" ? "เราเริ่มจากชื่อวันก่อน วันที่จริงค่อยตกลงกัน" : "รอให้ทุกคนผ่านสอบหรือโปรเจกต์ก่อนดีไหม"}</span></div>
    {avatar && <svg className="planning-registered-scene" data-registered-stage="planning" viewBox="0 0 1672 941" role="img" aria-label="คุณวางแผนที่โต๊ะในห้อง">
      <image href="/images/opening/room.png" width="1672" height="941"/>
      {activeAsset ? <foreignObject x="880" y="278" width="430" height="442"><div className="zone-registered-bear"><PreparedCharacter asset={activeAsset} config={avatar} poseName={activePose} className="scene-prepared-bear" /></div></foreignObject> : <foreignObject x="200" y="330" width="260" height="390"><div className="planning-fallback-avatar" data-planning-fallback="standing"><AvatarRenderer config={avatar} pose="stand" /></div></foreignObject>}
      <image href="/images/phase3/m9b-v3-1/planning_desk_fg.png" width="1672" height="941" aria-hidden="true"/>
    </svg>}
    <div className="planning-paper"><header><strong>{kind === "days" ? "ปฏิทินวันว่าง" : "ช่วงเวลาที่เป็นไปได้"}</strong><small>{kind === "days" ? "ปฏิทินสมมติ ไม่มีวันที่จัดงานจริง" : "ยังไม่ได้กำหนดวันจริง"}</small></header>
      <div className={`dream-options ${kind === "days" ? "interaction-days" : "planning-period"}`}>
        {options.map(option=><button type="button" key={option} aria-pressed={selected.includes(option)} disabled={confirmed} onClick={()=>onToggle(option)}>{option}</button>)}
      </div>
      {confirmed && <p className="planning-confirmed" role="status">บันทึกวันสะดวกแล้ว</p>}
    </div>
  </section>;
}
