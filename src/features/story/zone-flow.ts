import { zoneActions } from "./dream";
export type ZoneBeat = "arrival" | "setup" | "choice" | "consequence" | "resolution";
export type ZoneFlow = {zone:string;beat:ZoneBeat;action:string|null};
export function beginZone(zone:string):ZoneFlow { return {zone,beat:"arrival",action:null}; }
export function nextZoneBeat(state:ZoneFlow):ZoneFlow {
  if(state.beat === "arrival") return {...state,beat:"setup"};
  if(state.beat === "setup") return {...state,beat:"choice"};
  if(state.beat === "consequence" && state.action) return {...state,beat:"resolution"};
  return state;
}
export function selectZoneAction(state:ZoneFlow,action:string):ZoneFlow {
  return state.beat === "choice" && (zoneActions[state.zone] ?? []).includes(action) ? {...state,beat:"consequence",action} : state;
}

/** Presentation only; actions and state remain owned by the existing zone flow. */
export function zonePresentation(zone:string,action:string|null):{mode:'sing'|'dance'|'listen'|'build'|'cheer'|'rest'|'chat'|'share-food'|'browse-food';pose:string}|null {
 if(zone==='Karaoke' && action==='ร้องเพลงกับเพื่อน') return {mode:'sing',pose:'mic_cheer'};
 if(zone==='Karaoke' && action==='นั่งฟังเพลง') return {mode:'listen',pose:'sit_chairfree'};
 if(zone==='Dance Floor' && action==='เต้นกับเพื่อน') return {mode:'dance',pose:'dance'};
 if(zone==='Dance Floor' && action==='ฟังเพลงอยู่ข้าง ๆ') return {mode:'listen',pose:'stand'};
 if(zone==='Game Zone' && action==='ช่วยต่อสะพาน') return {mode:'build',pose:'stand'};
 if(zone==='Game Zone' && action==='เชียร์ทีม') return {mode:'cheer',pose:'stand'};
 if(zone==='Chill Zone' && action==='นั่งพักเงียบ ๆ') return {mode:'rest',pose:'stand'};
 if(zone==='Chill Zone' && action==='คุยเบา ๆ กับเพื่อน') return {mode:'chat',pose:'stand'};
 if(zone==='Food Zone' && action==='แบ่งขนมกับเพื่อน') return {mode:'share-food',pose:'stand'};
 if(zone==='Food Zone' && action==='ดูเมนูก่อน') return {mode:'browse-food',pose:'stand'};
 return null;
}

/** Short choice-specific closure; no planning preferences are changed. */
export function zoneResolution(zone:string,action:string):string|null {
 if(zone==='Game Zone' && action==='ช่วยต่อสะพาน') return 'ต้นวางชิ้นสุดท้ายลงบนโต๊ะ แล้วชวนคุณดูสะพานที่ช่วยกันต่อ';
 if(zone==='Game Zone' && action==='เชียร์ทีม') return 'ต้นโบกมือขอบคุณ เสียงเชียร์ของคุณส่งทีมไปถึงเส้นชัย';
 if(zone==='Chill Zone' && action==='นั่งพักเงียบ ๆ') return 'คุณกับเมฆพักเงียบ ๆ ด้วยกันสักครู่ ก่อนพร้อมกลับไปเดินเล่น';
 if(zone==='Chill Zone' && action==='คุยเบา ๆ กับเพื่อน') return 'บทสนทนาค่อย ๆ จบลง เมฆยิ้มและชวนคุณแวะมาอีก';
 if(zone==='Food Zone' && action==='แบ่งขนมกับเพื่อน') return 'ข้าวยิ้มให้คุณ ก่อนชวนกันกลับไปเดินเล่น';
 if(zone==='Food Zone' && action==='ดูเมนูก่อน') return 'คุณกับข้าวดูเมนูไปด้วยกัน แล้วค่อยกลับไปสำรวจต่อ';
 return null;
}
