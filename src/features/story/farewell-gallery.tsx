import Image from "next/image";
import {useState} from "react";
import {deriveResult,type DreamState} from "./dream";
const art:Record<string,string>={Photobooth:"zone-photo.png",Karaoke:"zone-karaoke.png","Game Zone":"zone-game.png","Chill Zone":"zone-chill.png","Food Zone":"zone-food.png","Dance Floor":"zone-dance.png"};
const awardNames:Record<string,string>={imagined_evening:"คืนในจินตนาการ",shared_moment:"ช่วงเวลาที่แบ่งกัน",photo_visit:"แวะโฟโต้บูธ",explorer:"นักสำรวจงาน",team_activity:"ทีมข้ามสาขา",quiet_break:"พักในจังหวะของตัวเอง",shared_snack:"ขนมที่แบ่งกัน",music_listener:"มุมนั่งฟังเพลง",karaoke_song:"ท่อนเพลงที่ร้องด้วยกัน",paper_bridge:"สะพานกระดาษ",dance_together:"จังหวะบนฟลอร์",quiet_corner:"มุมพักเงียบ ๆ"};
type Memory={id:string;kind:"visit"|"activity"|"encounter"|"achievement";label:string;image?:string};
/** Only recorded fictional run events can enter this gallery. */
export function collectFarewellMemories(state:DreamState):Memory[] {
 const zones=[...new Set(state.story.visitedZones)].map(zone=>({id:`zone-${zone}`,kind:state.story.zoneActions[zone]?"activity" as const:"visit" as const,label:state.story.zoneActions[zone] ? `${zone} · ${state.story.zoneActions[zone]}` : `แวะ ${zone}`,image:art[zone]}));
 const encounters=[...new Set(Object.values(state.story.encounterChoices))].filter(Boolean).map((choice,index)=>({id:`encounter-${index}`,kind:"encounter" as const,label:choice}));
 const awards=deriveResult(state).achievements.filter(item=>item.eligible).map(item=>({id:`achievement-${item.id}`,kind:"achievement" as const,label:`ความสำเร็จ: ${awardNames[item.id] ?? item.id}`}));
 return [...zones,...encounters,...awards];
}
export function FarewellGallery({state,paused,speed=1,instant=false}:{state:DreamState;paused:boolean;speed?:number;instant?:boolean}) {
 const [revealed,setRevealed]=useState(paused || instant);
 if ((paused || instant) && !revealed) setRevealed(true);
 const memories=collectFarewellMemories(state);
 return <section className="farewell-gallery" aria-label="ความทรงจำในงานสมมติ" data-paused={paused} data-reveal-all={revealed || paused || instant}>
  <h2>ความทรงจำคืนนี้</h2>{memories.length ? <div className="farewell-gallery-items">{memories.map((memory,index)=><figure key={memory.id} className="farewell-memory" data-memory-kind={memory.kind} style={{animationDelay:`${Math.min(index,6)*.35/speed}s`,animationDuration:`${.55/speed}s`}}>{memory.image && <Image src={`/images/phase3/${memory.image}`} alt="ภาพบรรยากาศโซนสมมติ" width={160} height={100}/>}<figcaption>{memory.label}</figcaption></figure>)}</div> : <p>ยังไม่มีความทรงจำ คุณพักผ่อนในงานได้ตามสบาย</p>}
 </section>;
}
