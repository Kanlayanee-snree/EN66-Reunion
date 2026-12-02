import type { DreamState } from "./dream";

/** Stable identifiers are independent from player-facing names. Order breaks ties. */
export const personas = [
  {id:"foodie",name:"หนูกินงบ",description:"นักชิมผู้ตามหาเรื่องอร่อยในทุกมุมงาน"},
  {id:"music",name:"แมวคอแตก",description:"คนรักเสียงเพลงที่เก็บท่อนโปรดไว้ในใจ"},
  {id:"social",name:"หมึกทุกภาค",description:"นักทักทายที่ชอบเปิดบทสนทนากับเพื่อนใหม่"},
  {id:"chill",name:"คาปิแบตหมด",description:"นักพักผู้รู้จักจังหวะสบาย ๆ ของตัวเอง"},
  {id:"adventure",name:"แรคคูนสายลุ้น",description:"นักสำรวจที่อยากรู้ว่ามุมถัดไปมีอะไร"},
  {id:"creativity",name:"กบสร้างคอนเทนต์",description:"นักสร้างสรรค์ที่มองเห็นเรื่องเล่าผ่านภาพ"},
  {id:"friendship",name:"หมาเพื่อนเยอะ",description:"เพื่อนคู่คิดที่ชอบแบ่งเวลาให้กัน"},
  {id:"romance",name:"ต่ายแอบใจเต้น",description:"นักฝันที่เลือกเปิดพื้นที่ให้เรื่องหวานในจินตนาการ"},
  {id:"leadership",name:"จิ้งจอกนักวางแผน",description:"นักประสานงานที่ช่วยให้ทีมเดินต่อด้วยกัน"},
  {id:"sentimental",name:"แฮมสเตอร์นักสะสม",description:"นักเก็บความทรงจำที่ให้ค่ากับเรื่องเล็ก ๆ"},
  {id:"competitive",name:"เพนกวินติดเกม",description:"นักท้าทายที่สนุกกับการลงมือทำภารกิจ"},
  {id:"wildcard",name:"เป็ดทุกวงการ",description:"นักลองที่สนุกได้หลากหลายมุมของงาน"},
] as const;
export type PersonaId=typeof personas[number]["id"];
export type Persona=typeof personas[number]["name"];
type ScoredId=Exclude<PersonaId,"wildcard"|"romance">;
const choices:Record<ScoredId,readonly string[]>={
  foodie:["อาหารก่อนเลย","ชวนเพื่อนลองชิม","เลือกของว่างอย่างอื่น","ช่วยดูเมนูด้วย","ขอบคุณและเลือกอาหาร","แบ่งขนมกับเพื่อน","ดูเมนูก่อน","แบ่งขนมระหว่างฟังเพลง"],
  music:["นั่งฟังเพลง","ร้องเพลงกับเพื่อน","ร้องกับเพื่อน","ช่วยเลือกเพลง","ฟังอยู่ข้าง ๆ","ฟังเพลงต่อ","ไปฟังกับเพื่อน","ฟังจากที่นั่ง","ชวนข้าวคุยเรื่องเพลง","ชวนแพรฟังเพลง","นั่งฟังใกล้ฟลอร์"],
  social:["ชวนเพื่อนนั่งด้วย","ชวนไปด้วยกัน","เพื่อนใหม่","ชวนมานั่งด้วยกัน","ร่วมโต๊ะด้วย","ร่วมกับเพื่อนใหม่","ชวนเพื่อนคุย"],
  chill:["นั่งพักเงียบ ๆ","นั่งพักสักครู่","ขอพักเงียบ ๆ ก่อน","เลือกมุมเงียบ","พักก่อน","ขอพักเงียบ ๆ","พักดูอยู่ข้าง ๆ","นั่งดูเงียบ ๆ"],
  adventure:["สำรวจต่อ","แวะโซนอื่น","ช่วยดูเส้นทางใหม่","ลองเดาด้วยกัน","เดินไปหาที่นั่ง"],
  creativity:["ถ่ายภาพกับเพื่อน","ถ่ายภาพขนม","ชวนเพื่อนถ่ายภาพ","ดูแสงไฟสักครู่"],
  friendship:["คุยกับเพื่อนเดิม","ชวนเพื่อนมาพัก","ช่วยเพื่อนเก่า","ร่วมกับเพื่อนเก่า","คุยเบา ๆ กับเพื่อน","ส่งกำลังใจให้ทีม"],
  leadership:["ช่วยทีมต่างสาขา","ช่วยอ่านแบบให้เพื่อน","อ่านคู่มือให้เพื่อน","ช่วยต้นดูภาพสะพาน"],
  sentimental:["เล่าเรื่องกับเพื่อน","ฟังเรื่องของเพื่อน","ชมภาพก่อน","ขอชมก่อน"],
  competitive:["ช่วยต่อสะพาน","ช่วยเพื่อนหาคำใบ้","ช่วยประกอบด้วยกัน","ลองท่าเต้นกับแพร"],
};
export type PersonaScore={id:PersonaId;score:number;evidence:string[]};
export function scorePersonas(state:DreamState,relationship:"friendship"|"romance"|"quiet"|null):PersonaScore[] {
  const actions=[...state.story.moments,...Object.values(state.story.zoneActions)];
  const result=personas.map(({id}):PersonaScore=>{
    if(id === "romance") return {id,score:relationship === "romance" ? 3 : 0,evidence:relationship === "romance" ? ["ลองทำความรู้จักแบบพิเศษ"] : []};
    if(id === "wildcard") return {id,score:0,evidence:[]};
    const evidence=actions.filter(action=>choices[id].includes(action));
    if(id === "friendship" && relationship === "friendship") return {id,score:evidence.length+3,evidence:["ชวนคุยกันแบบเพื่อน",...evidence]};
    return {id,score:evidence.length,evidence};
  });
  const active=result.filter(item=>item.score>0 && item.id!=="romance");
  const distinctActions=new Set(active.flatMap(item=>item.evidence));
  if(active.length>=4 && distinctActions.size>=4 && Math.max(...active.map(item=>item.score))<=2*Math.min(...active.map(item=>item.score))) {
    const wildcard=result.find(item=>item.id === "wildcard")!;
    wildcard.score=Math.max(...result.map(item=>item.score))+1;
    wildcard.evidence=[...distinctActions].slice(0,4);
  }
  return result;
}
