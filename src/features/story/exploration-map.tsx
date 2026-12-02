import Image from "next/image";
import { zoneActions, zoneFriends } from "./dream";
import { NpcAvatar, NpcSprite } from "./npc-sprites";
import { zoneActionReply } from "./story-dialogue";

type Props = {
  options:readonly string[]; selected:readonly string[]; visited:readonly string[];
  actions:Readonly<Record<string,string>>; active:string|null; allowPreferences?:boolean;
  onVisit:(zone:string)=>void; onReturn:()=>void; onAction:(zone:string,action:string)=>void; onToggle:(zone:string)=>void;
};
const zones:Record<string,{art:string; story:string}> = {
  Photobooth:{art:"zone-photo.png",story:"พิมถือป้ายพร็อพกลับด้าน แต่รูปออกมาน่าจดจำกว่าที่คิด"},
  Karaoke:{art:"zone-karaoke.png",story:"โน้ตร้องเพลงจากมุมคาราโอเกะ เพื่อน ๆ หัวเราะและร้องท่อนฮุกตาม"},
  "Game Zone":{art:"zone-game.png",story:"ต้นชวนต่อสะพานกระดาษ และถือแบบกลับด้านโดยไม่รู้ตัว"},
  "Chill Zone":{art:"zone-chill.png",story:"คุณพบเมฆที่มุมนั่งพัก เมฆยิ้มและเว้นที่นั่งไว้ให้"},
  "Food Zone":{art:"zone-food.png",story:"ข้าวพบขนมชิ้นสุดท้ายและเสนอให้แบ่งกัน"},
  "Dance Floor":{art:"zone-dance.png",story:"แพรชวนลองเต้นท่าง่าย ๆ จะยืนฟังเพลงก็สนุกได้"},
};
export function zoneImage(zone:string|null):string|null { return zone && zones[zone] ? `/images/phase3/${zones[zone].art}` : null; }

/** Exploration and the explicit zone-preference draft are intentionally independent. */
export function ExplorationMap({options,selected,visited,actions,active,onVisit,onReturn,onAction,onToggle,allowPreferences=true}:Props) {
  const current=active ? zones[active] : undefined;
  const friend=zoneFriends.find(item=>item.zone===active);
  if (active && current) return <section className="zone-experience" aria-label={`สำรวจ ${active}`}>
    <div className="zone-stage-frame">
      <Image src={`/images/phase3/${current.art}`} alt={`ภาพสถานที่สมมติ ${active}`} width={1672} height={941} sizes="(max-width:700px) 90vw, 650px" loading="eager" />
      {friend && <div className="zone-stage-npc"><NpcSprite id={friend.id} mood={actions[active] ? "cheer" : "talk"} /></div>}
    </div>
    <h3>{active}</h3>{friend && <p className="zone-friend-badge"><NpcAvatar id={friend.id} size={26} /><span>{friend.name} · {friend.role}</span></p>}<p>{current.story}</p>
    <div className="zone-actions">{(zoneActions[active] ?? []).map(action=><button type="button" key={action} aria-pressed={actions[active] === action} onClick={()=>onAction(active,action)}>{action}</button>)}</div>
    {actions[active] && <div className="zone-resolution" data-zone-effect={friend?.id ?? "zone"}><p role="status">{zoneActionReply(active,actions[active])}</p><small>เก็บช่วงเวลานี้ไว้ในความทรงจำแล้ว</small></div>}
    <button type="button" className="zone-return-btn" onClick={onReturn}>กลับไปดูแผนที่</button>
  </section>;
  return <section className="exploration-hub" aria-label="สำรวจแผนที่งานสมมติ">
    <p>คุณลองแวะสำรวจได้ตามสบาย การสำรวจไม่ใช่การเลือกโซนที่สนใจ</p>
    <div className="exploration-floorplan">
      <Image src="/images/phase3/floorplan-v1.png" alt="แผนผังงานสมมติ มีโซนถ่ายภาพ ร้องเพลง เล่นเกม พัก รับประทานอาหาร และเต้นรำ" width={1672} height={941} sizes="(max-width:700px) 90vw, 650px" loading="eager" />
      {options.map((zone,index)=><button type="button" key={zone} className={`zone-hotspot zone-hotspot-${index}`} aria-label={`สำรวจ ${zone}${visited.includes(zone) ? " (เยี่ยมชมแล้ว)" : ""}`} onClick={()=>onVisit(zone)}><span aria-hidden="true">{index+1}</span>{visited.includes(zone) && <span className="zone-visited" aria-hidden="true">✓</span>}</button>)}
    </div>
    <ol className="zone-legend">{options.map((zone,index)=><li key={zone}><span>{index+1}.</span> {zone}{visited.includes(zone) && <span aria-label="เยี่ยมชมแล้ว"> ✓</span>}</li>)}</ol>
    {allowPreferences && <><p>คุณเลือกโซนที่สนใจแยกจากการแวะสำรวจ แล้วกดยืนยันเพื่อไปต่อได้</p>
    <div className="dream-options zone-preferences" aria-label="โซนที่คุณสนใจ">{options.map(zone=><button type="button" key={zone} aria-pressed={selected.includes(zone)} onClick={()=>onToggle(zone)}>{zone}</button>)}</div></>}
  </section>;
}
