import Image from "next/image";
import { zoneActions, zoneFriends } from "./dream";
import { useState } from "react";
import { beginZone, nextZoneBeat, selectZoneAction } from "./zone-flow";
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
  if (active && current) return <ZoneEncounter key={active} zone={active} current={current} previous={actions[active]} onReturn={onReturn} onAction={onAction} />;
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

const setup:Record<string,string> = {
  Photobooth:"พิมจัดกรอบภาพและลองตั้งกล้องให้พอดี คุณอยากเก็บภาพแบบไหน",
  Karaoke:"โน้ตส่งไมโครโฟนมาให้ แต่ที่นั่งข้างเวทีก็ยังว่างอยู่",
  "Game Zone":"ต้นวางกระดาษกับแบบสะพานไว้บนโต๊ะ ทีมกำลังหาทางต่อให้ข้ามช่องว่าง",
  "Chill Zone":"เมฆเว้นที่นั่งไว้ข้างหน้าต่าง เพลงจากฟลอร์ดังมาเบา ๆ",
  "Food Zone":"ข้าวเจอขนมชิ้นสุดท้ายและเลื่อนจานมาให้ดู",
  "Dance Floor":"แพรชวนคุณเต้นด้วยกัน หรือจะนั่งฟังเพลงข้างฟลอร์ก็ได้",
};
function ZoneConsequence({zone,action,complete}:{zone:string;action:string;complete:boolean}) {
  if(zone === "Photobooth") return <div className={`zone-visual zone-camera ${complete ? "zone-camera-complete" : ""}`} role="img" aria-label={complete ? "ภาพที่เก็บไว้จากมุมถ่ายภาพ" : "กล้องเตรียมถ่ายภาพ"}><div className="zone-camera-count" aria-hidden="true">3 · 2 · 1</div>{complete && <figure><Image src="/images/phase3/zone-photo.png" alt="" width={320} height={180} loading="eager"/></figure>}</div>;
  if(zone === "Game Zone") return <div className="zone-visual zone-bridge" role="img" aria-label={action === "ช่วยต่อสะพาน" ? "สะพานกระดาษประกอบสำเร็จ" : "ทีมกำลังต่อสะพานกระดาษ"}><span/><span/><span/><span/></div>;
  if(zone === "Karaoke") return <div className="zone-visual zone-music" role="img" aria-label={action === "นั่งฟังเพลง" ? "แสงเพลงจากที่นั่ง" : "จังหวะการร้องเพลง"}><i/><i/><i/><i/><i/></div>;
  if(zone === "Food Zone") return <div className="zone-visual zone-food" role="img" aria-label={action === "แบ่งขนมกับเพื่อน" ? "ขนมสำหรับแบ่งกัน" : "ขนมที่เลือกดู"}><Image src="/images/phase3/food-dessert.png" alt="" width={180} height={120}/>{action === "แบ่งขนมกับเพื่อน" && <Image src="/images/phase3/food-dessert.png" alt="" width={180} height={120}/>}</div>;
  if(zone === "Dance Floor") return <div className={`zone-visual zone-dance ${action === "เต้นกับเพื่อน" ? "zone-dance-moving" : ""}`} role="img" aria-label={action === "เต้นกับเพื่อน" ? "แสงจังหวะเต้นรำ" : "แสงเพลงจากมุมนั่งฟัง"}><i/><i/><i/></div>;
  return <div className="zone-visual zone-window" role="img" aria-label="แสงอุ่นที่มุมพัก"><span/></div>;
}
function ZoneEncounter({zone,current,previous,onReturn,onAction}:{zone:string;current:{art:string;story:string};previous?:string;onReturn:()=>void;onAction:(zone:string,action:string)=>void}) {
  const [flow,setFlow]=useState(()=>beginZone(zone));
  const [followup,setFollowup]=useState<string|null>(null);
  const friend=zoneFriends.find(item=>item.zone===zone);
  function finish(){if(!flow.action)return;onAction(zone,flow.action);setFlow(nextZoneBeat(flow));}
  return <section className="zone-experience" aria-label={`สำรวจ ${zone}`} data-zone-beat={flow.beat}>
    <div className="zone-stage-frame">
      <Image src={`/images/phase3/${current.art}`} alt={`ภาพสถานที่สมมติ ${zone}`} width={1672} height={941} sizes="(max-width:700px) 90vw, 650px" loading="eager" />
      {(flow.beat === "consequence" || flow.beat === "resolution") && flow.action && <ZoneConsequence zone={zone} action={flow.action} complete={flow.beat === "resolution"}/>}
    </div>
    <div className="zone-beat-content"><h3>{zone}</h3>
      {flow.beat === "arrival" && <><p>{current.story}</p><button type="button" onClick={()=>setFlow(nextZoneBeat(flow))}>เข้าไปดู</button></>}
      {flow.beat === "setup" && <><p>{setup[zone]}</p><button type="button" onClick={()=>setFlow(nextZoneBeat(flow))}>เลือกว่าจะทำอะไร</button></>}
      {flow.beat === "choice" && <><p>คุณอยากทำอะไร</p><div className="zone-actions">{(zoneActions[zone] ?? []).map(action=><button type="button" key={action} aria-pressed={previous === action} onClick={()=>setFlow(selectZoneAction(flow,action))}>{action}</button>)}</div></>}
      {flow.beat === "consequence" && flow.action && <><p role="status">{zoneActionReply(zone,flow.action)}</p>{zone === "Dance Floor" && <><p>{flow.action === "เต้นกับเพื่อน" ? "แพรหยุดกลางท่าแล้วหัวเราะ: ลืมแล้วว่าต่อไปต้องก้าวข้างไหน" : "แพรนั่งลงข้างคุณและฟังท่อนโปรดด้วยกัน"}</p><div className="zone-actions">{["ลองด้วยกัน", "อยู่ตรงนี้สักครู่"].map(choice=><button type="button" aria-pressed={followup === choice} key={choice} onClick={()=>setFollowup(choice)}>{choice}</button>)}</div></>}<button type="button" disabled={zone === "Dance Floor" && !followup} onClick={finish}>เก็บช่วงเวลานี้</button><button type="button" onClick={()=>{setFlow({...flow,beat:"choice",action:null});setFollowup(null);}}>เลือกใหม่</button></>}
      {flow.beat === "resolution" && <><p>{friend?.name} เก็บช่วงเวลานี้ไว้กับคุณ</p><p>{flow.action && zoneActionReply(zone,flow.action)}</p>{zone === "Dance Floor" && followup && <p>{followup === "ลองด้วยกัน" ? "คุณกับแพรค่อย ๆ นับจังหวะไปด้วยกัน" : "คุณกับแพรปล่อยให้เพลงดำเนินต่อไปสักครู่"}</p>}<button type="button" onClick={onReturn}>กลับไปดูแผนที่</button></>}
      {flow.beat !== "resolution" && <button type="button" className="zone-return-btn" onClick={onReturn}>กลับไปดูแผนที่</button>}
    </div>
  </section>;
}
