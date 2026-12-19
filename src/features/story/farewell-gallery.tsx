import Image from "next/image";
import {useState} from "react";
import {deriveResult,type DreamState} from "./dream";
import type {PhotoMemory} from "./session";
import {AvatarRenderer} from "../avatar/avatar-renderer";
import {preparedNpcAssets} from "../character-playground/pose-assets";
import {PreparedNpcCharacter} from "../character-playground/prepared-character";
import {ThaiText} from "./thai-text";
const art:Record<string,string>={Photobooth:"zone-photo.webp",Karaoke:"zone-karaoke.webp","Game Zone":"zone-game.webp","Chill Zone":"zone-chill.webp","Food Zone":"zone-food.webp","Dance Floor":"zone-dance.webp"};
const awardNames:Record<string,string>={imagined_evening:"คืนรวมรุ่นแสนพิเศษ",shared_moment:"ช่วงเวลาที่แบ่งกัน",photo_visit:"แวะโฟโต้บูธ",explorer:"นักสำรวจงาน",team_activity:"ทีมข้ามสาขา",quiet_break:"พักในจังหวะของตัวเอง",shared_snack:"ขนมที่แบ่งกัน",music_listener:"มุมนั่งฟังเพลง",karaoke_song:"ท่อนเพลงที่ร้องด้วยกัน",paper_bridge:"สะพานกระดาษ",dance_together:"จังหวะบนฟลอร์",quiet_corner:"มุมพักเงียบ ๆ"};
type Memory={id:string;kind:"visit"|"activity"|"encounter"|"achievement";label:string;image?:string};
/** Only recorded fictional run events can enter this gallery. */
export function collectFarewellMemories(state:DreamState):Memory[] {
 const zones=[...new Set(state.story.visitedZones)].map(zone=>({id:`zone-${zone}`,kind:state.story.zoneActions[zone]?"activity" as const:"visit" as const,label:state.story.zoneActions[zone] ? `${zone} · ${state.story.zoneActions[zone]}` : `แวะ ${zone}`,image:art[zone]}));
 const encounters=[...new Set(Object.values(state.story.encounterChoices))].filter(Boolean).map((choice,index)=>({id:`encounter-${index}`,kind:"encounter" as const,label:choice}));
 const awards=deriveResult(state).achievements.filter(item=>item.eligible).map(item=>({id:`achievement-${item.id}`,kind:"achievement" as const,label:`ความสำเร็จ: ${awardNames[item.id] ?? item.id}`}));
 return [...zones,...encounters,...awards];
}
export function FarewellGallery({
  state,
  paused,
  speed = 1,
  instant = false,
  photos = [],
  runPhotos,
  closing = [],
}: {
  state: DreamState;
  paused: boolean;
  speed?: number;
  instant?: boolean;
  photos?: readonly PhotoMemory[];
  runPhotos?: readonly PhotoMemory[];
  closing?: readonly string[];
}) {
 const [revealed,setRevealed]=useState(paused || instant);
 if ((paused || instant) && !revealed) setRevealed(true);
 const visiblePhotos = runPhotos ?? photos;
 const memories=collectFarewellMemories(state);
 const visualMemories=memories.filter(item=>Boolean(item.image));
 const badgeMemories=memories.filter(item=>!item.image);
 return <section className="farewell-gallery farewell-scrapbook" aria-label="ความทรงจำคืนนี้" data-paused={paused} data-reveal-all={revealed || paused || instant}>
  <h2>ความทรงจำคืนนี้</h2>
  {closing.length > 0 && (
    <div className="farewell-closing-strip" data-centered-strip="true" aria-label="ช่วงปิดท้ายที่เลือก">
      {closing.map((item) => (
        <span key={item} className="farewell-closing-badge" data-closing-badge={item}>✦ <ThaiText text={item} /></span>
      ))}
    </div>
  )}
  {memories.length || visiblePhotos.length ? <div className="farewell-scrapbook-layout">
   {(visiblePhotos.length > 0 || visualMemories.length > 0) && <div className="farewell-gallery-items farewell-scrapbook-polaroids">
    {visiblePhotos.slice(0,2).map((photo,index)=><figure key={`photo-${photo.key}`} className="farewell-memory farewell-polaroid-photo" data-memory-kind="photo" style={{animationDelay:`${index*.2/speed}s`,animationDuration:`${.45/speed}s`}}><div className="farewell-photo-frame"><AvatarRenderer config={photo.avatar} pose="wave"/><PreparedNpcCharacter src={preparedNpcAssets.pim.capture} alt="พิมในภาพถ่ายที่ระลึก" className="farewell-photo-npc"/></div><figcaption>ภาพถ่ายที่ระลึกกับพิม</figcaption></figure>)}
    {visualMemories.map((memory,index)=><figure key={memory.id} className="farewell-memory farewell-polaroid-zone" data-memory-kind={memory.kind} style={{animationDelay:`${Math.min(index,5)*.25/speed}s`,animationDuration:`${.45/speed}s`}}>{memory.image && <Image src={`/images/phase3/${memory.image}`} alt="ภาพบรรยากาศโซนกิจกรรม" width={160} height={100}/>}<figcaption><ThaiText text={memory.label} /></figcaption></figure>)}
   </div>}
   {badgeMemories.length > 0 && <div className="farewell-keepsake-ribbons" aria-label="ป้ายความทรงจำที่เก็บได้">
    {badgeMemories.map((memory,index)=><span key={memory.id} className="farewell-memory farewell-ribbon-pill" data-memory-kind={memory.kind} style={{animationDelay:`${Math.min(index,6)*.18/speed}s`}}>✦ <ThaiText text={memory.label} /></span>)}
   </div>}
  </div> : <p className="farewell-empty-note">ยังไม่มีความทรงจำ คุณพักผ่อนในงานได้ตามสบาย</p>}
 </section>;
}
