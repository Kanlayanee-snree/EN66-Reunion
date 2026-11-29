export type Question = { id:string; scene:number; prompt:string; type:"single"|"multi"|"text"; options?:string[]; max?:number; optional?:boolean; conditional?:"artist" };
/** Actual counts may only come from a future approved aggregate source. */
export type PopularityRanking = { source:"sample"; items: readonly { value:string }[] } | { source:"respondents"; items: readonly { value:string; respondentCount:number }[]; respondentTotal:number; generatedAt:string };
export const sampleRankings: Record<"themes" | "artists", PopularityRanking> = {
  themes: { source:"sample", items:[{value:"คืนดาว"},{value:"ย้อนวันเรียน"},{value:"เทศกาลสีสัน"},{value:"เรียบง่าย"}] },
  artists: { source:"sample", items:[{value:"ศิลปินตัวอย่าง A"},{value:"ศิลปินตัวอย่าง B"},{value:"ศิลปินตัวอย่าง C"}] },
};
const q = (id:string, scene:number, prompt:string, options:string[], type:Question["type"]="single", max?:number):Question => ({id,scene,prompt,options,type,max});
export const sceneNames = ["สงครามหาวันว่าง", "ออกเดินทาง · 17:30", "เจอกันอีกครั้ง · 18:00", "โต๊ะอาหารมีเรื่อง · 18:30", "เดินเล่นรอบงาน · 19:00", "ไฟดับ ใครขึ้นเวที? · 20:00", "ภารกิจสามใบก่อนหมดแรง · 20:30", "เหรัญญิก Final Boss · 21:30", "อีกห้านาทีก่อนแยกย้าย · 21:55", "อ้าว ยังไม่ได้จัดจริงเหรอ · 22:00"] as const;
/** Fictional story time depends on scene, never wall-clock time or optional actions. */
const sceneClocks = ["ก่อนวันงาน · วางแผน", "17:30 · เดินทางในจินตนาการ", "18:00 · งานจำลอง", "18:30 · งานจำลอง", "19:00 · งานจำลอง", "20:00 · งานจำลอง", "20:30 · งานจำลอง", "21:30 · งานจำลอง", "21:55 · งานจำลอง", "22:00 · กลับสู่ปัจจุบัน"] as const;
export function sceneClock(scene:number):string|null { return sceneClocks[scene] ?? null; }
export const questions:Question[] = [
 q("period",0,"ช่วงไหนสะดวกที่สุดสำหรับคุณ?",["หลังสอบ","หลังจบโปรเจกต์","ได้ทั้งสองช่วง","ยังไม่แน่ใจ"]),
 q("days",0,"คุณสะดวกวันไหน?",["จันทร์–พฤหัสบดี","ศุกร์","เสาร์","อาทิตย์","ยังไม่แน่ใจ"],"multi",5),
 q("venue",1,"คุณชอบสถานที่แบบไหน?",["ห้องจัดเลี้ยงโรงแรม","ร้านอาหารเหมาทั้งร้าน","สถานที่แสดงดนตรี","พื้นที่จัดงานกลางแจ้ง","ยังไม่แน่ใจ"]),
 q("area",1,"พื้นที่ใดเดินทางสะดวกสำหรับคุณ?",["กรุงเทพฯ ชั้นใน","กรุงเทพฯ รอบนอก","ปทุมธานี","พื้นที่ใกล้รถไฟฟ้า","ยังไม่แน่ใจ"]),
 q("transport",1,"คุณอยากเดินทางแบบไหน?",["รถสาธารณะ","รถส่วนตัว","ไปกับเพื่อน","ยังไม่แน่ใจ"]),
 q("transport_needs",1,"คุณต้องการอะไรเป็นพิเศษสำหรับการเดินทาง?",["ใกล้ขนส่งสาธารณะ","ที่จอดรถ","รถรับส่ง","ทางเข้าเข้าถึงได้","ไม่มีเพิ่มเติม"],"multi",5),
 {id:"theme",scene:2,prompt:"คุณอยากให้งานมีธีมแบบไหน?",type:"text"},
 q("dress",2,"ถ้างานเกิดขึ้นจริง คุณอยากให้แต่งตัวแบบไหน?",["กาลา","สมาร์ตแคชชวล","ย้อนยุค","เสื้อช็อป","แฟนซี","ตามสบาย"]),
 q("atmosphere",2,"คุณอยากได้บรรยากาศแบบไหน?",["คึกคัก","สบาย ๆ","ผสมกัน","ยังไม่แน่ใจ"]),
 q("food",3,"คุณอยากให้มีอาหารแบบไหน?",["อาหารไทย","อาหารนานาชาติ","อาหารมังสวิรัติ","ของหวาน","อาหารว่าง"],"multi",5),
 q("drinks",3,"คุณชอบเครื่องดื่มแบบไหน?",["น้ำเปล่าและน้ำอัดลม","ชาและกาแฟ","ม็อกเทล","แอลกอฮอล์จ่ายแยกเมื่อกฎหมายอนุญาต","ไม่แน่ใจ"],"multi",5),
 q("catering",3,"คุณชอบรูปแบบอาหารแบบไหน?",["บุฟเฟต์","โต๊ะจีน","ค็อกเทล","ซุ้มอาหาร","ยังไม่แน่ใจ"]),
 q("diet",3,"คุณมีความต้องการด้านอาหารหรือไม่?",["มังสวิรัติ","ฮาลาล","แพ้อาหาร","อื่น ๆ","ไม่มี","ไม่สะดวกตอบ"],"multi",5),
 q("zones",4,"คุณอยากแวะโซนไหน?",["Photobooth","Karaoke","Game Zone","Chill Zone","Food Zone","Dance Floor"],"multi",6),
 q("facilities",4,"สิ่งอำนวยความสะดวกใดสำคัญสำหรับคุณ?",["ที่นั่งพัก","พื้นที่เงียบ","จุดชาร์จ","ห้องน้ำเข้าถึงได้","ไม่มีเพิ่มเติม"],"multi",5),
 q("genres",5,"คุณชอบดนตรีแนวไหน? เลือกได้สูงสุด 3",["ป๊อป","ร็อก","อินดี้","ฮิปฮอป","ลูกทุ่ง","อิเล็กทรอนิกส์","ไม่เจาะจง"],"multi",3),
 q("performance",5,"คุณชอบการแสดงแบบไหน?",["ศิลปินที่มีชื่อเสียง","วงคัฟเวอร์","ดีเจ","การแสดงนักศึกษา","ไม่มีคอนเสิร์ต","ไม่แน่ใจ"]),
 {id:"artists",scene:5,prompt:"ศิลปินในฝันของคุณสูงสุด 3 ชื่อ เรียงลำดับด้วยเครื่องหมายจุลภาค (ไม่บังคับ ไม่ใช่การจอง)",type:"text",optional:true},
 q("energy",6,"คุณอยากใช้ตั๋วพลังงานสูงสุด 3 ใบกับกิจกรรมใด?",["ภาพหมู่","เกมข้ามสาขา","คาราโอเกะ","ลุ้นรางวัล","เต้น","มินิเกม","พบเพื่อนใหม่","คุยกับเพื่อน","วิดีโอความทรงจำ","ภารกิจร่วมกัน","นั่งพัก"],"multi",3),
 q("partner",6,"คุณอยากร่วมกิจกรรมกับใคร?",["เพื่อนเก่า","เพื่อนใหม่","คนพิเศษในจินตนาการ","สุ่มคู่","ขอเชียร์อยู่ข้าง ๆ"]),
 q("budget_comfort",7,"งบบัตรที่คุณสบายใจ (บาท)",["300","500","700","1000","1500","2000","2001+","unsure"]),
 q("budget_max",7,"งบบัตรสูงสุดที่คุณรับได้ (บาท)",["300","500","700","1000","1500","2000","2001+","unsure"]),
 q("extras",7,"คุณยอมรับค่าใช้จ่ายแยกแบบใดได้?",["เครื่องดื่มเพิ่มเติม","ของที่ระลึก","เดินทาง","ไม่ต้องการจ่ายเพิ่ม","ไม่แน่ใจ"],"multi",5),
 q("priorities",7,"คุณอยากรักษาสิ่งใดไว้สูงสุด 3 อย่าง?",["อาหาร","สถานที่","ศิลปิน","กิจกรรม","ตกแต่ง","โฟโต้บูธ","ของที่ระลึก"],"multi",3),
 { ...q("artist_premium",7,"สำหรับศิลปินในฝันที่คุณระบุไว้ คุณยินดีจ่ายเพิ่มตามสมมติฐานหรือไม่?",["ไม่จ่ายเพิ่ม","ไม่เกิน 300 บาท","301–500 บาท","มากกว่า 500 บาท","ไม่แน่ใจ"]), conditional:"artist" },
 q("closing",8,"คุณอยากปิดท้ายแบบไหน?",["ถ่ายภาพหมู่","ร้องเพลงด้วยกัน","ฉายอวตารรวมในจินตนาการ","เต้นเพลงสุดท้าย","พักคุยกัน"],"multi",3),
 q("attendance",9,"ถ้ามีงานจริง คุณมีแนวโน้มจะเข้าร่วมหรือไม่?",["น่าจะมา","อาจมา ขึ้นกับเงื่อนไข","ไม่น่ามา","ยังไม่แน่ใจ"]),
 q("conditions",9,"อะไรมีผลต่อการตัดสินใจของคุณ? เลือกได้สูงสุด 3",["วันเวลา","ค่าใช้จ่าย","สถานที่","การเดินทาง","เพื่อนที่มา","อาหาร","กิจกรรม","การเข้าถึง"],"multi",3),
 {id:"suggestions",scene:9,prompt:"คุณมีข้อเสนอแนะเพิ่มเติมไหม? (ไม่บังคับ)",type:"text",optional:true},
];
export type DreamState = { planning:Record<string,string[]>; story:{ encounter:string; outfit:string; greeting:string; moments:string[]; encounterChoices:Record<number,string>; visitedZones:string[]; zoneActions:Record<string,string> }; };
export function initialDream():DreamState { return {planning:{},story:{encounter:"",outfit:"",greeting:"",moments:[],encounterChoices:{},visitedZones:[],zoneActions:{}}}; }
/** A replay gets a fresh fictional run and an independent copy of the prior response. */
export function startReplay(state:DreamState):DreamState { return { ...initialDream(), planning:Object.fromEntries(Object.entries(state.planning).map(([id,values])=>[id,[...values]])) }; }
export const zoneActions:Readonly<Record<string,readonly string[]>> = {
  Photobooth:["ถ่ายภาพกับเพื่อน","ชมภาพก่อน"], Karaoke:["ร้องเพลงกับเพื่อน","นั่งฟังเพลง"],
  "Game Zone":["ช่วยต่อสะพาน","เชียร์ทีม"], "Chill Zone":["นั่งพักเงียบ ๆ","คุยเบา ๆ กับเพื่อน"],
  "Food Zone":["แบ่งขนมกับเพื่อน","ดูเมนูก่อน"], "Dance Floor":["เต้นกับเพื่อน","ฟังเพลงอยู่ข้าง ๆ"],
};
export function visitZone(state:DreamState, zone:string):DreamState {
  const zones=questions.find(question=>question.id === "zones")?.options ?? [];
  if (!zones.includes(zone) || state.story.visitedZones.includes(zone)) return state;
  return {...state, story:{...state.story,visitedZones:[...state.story.visitedZones,zone]}};
}
export function chooseZoneAction(state:DreamState, zone:string, action:string):DreamState {
  if (!state.story.visitedZones.includes(zone) || !(zoneActions[zone] ?? []).includes(action)) return state;
  if (state.story.zoneActions[zone] === action) return state;
  return {...state,story:{...state.story,zoneActions:{...state.story.zoneActions,[zone]:action}}};
}
export type FictionalEnding = {id:"memory"|"sweet"|"team"|"quiet"; title:string; text:string};
/** Deterministic priority: photo, shared food, teamwork, then a valid quiet ending. */
export function deriveEnding(state:DreamState):FictionalEnding {
  const actions=state.story.zoneActions;
  if (actions.Photobooth === "ถ่ายภาพกับเพื่อน") return {id:"memory",title:"ภาพที่เก็บไว้",text:"ภาพจากโฟโต้บูธกลายเป็นความทรงจำเล็ก ๆ ของคืนนี้"};
  if (actions["Food Zone"] === "แบ่งขนมกับเพื่อน") return {id:"sweet",title:"ขนมชิ้นสุดท้าย",text:"ขนมที่แบ่งกันทำให้ช่วงท้ายของคืนหวานขึ้นอีกนิด"};
  if (actions["Game Zone"] === "ช่วยต่อสะพาน") return {id:"team",title:"ภารกิจสำเร็จ",text:"สะพานกระดาษยังตั้งอยู่ และเสียงเชียร์ของทีมก็ดังตามมาถึงประตู"};
  return {id:"quiet",title:"คืนที่เป็นจังหวะของคุณ",text:"คุณเก็บช่วงเวลาของคืนนี้ไว้ในแบบที่สบายใจ"};
}
export function farewellCallback(state:DreamState):string|null {
  const first=state.story.visitedZones[0];
  return first ? `ก่อนแยกย้าย คุณนึกถึงช่วงเวลาที่แวะ ${first} ในงานสมมติ${state.story.zoneActions[first] ? ` และเลือก${state.story.zoneActions[first]}` : ""}` : null;
}
export function priorityCallback(state:DreamState):string|null {
  const priorities=state.planning.priorities ?? [];
  return priorities.length ? `คุณนึกถึงสิ่งที่อยากรักษาไว้ในงาน: ${priorities.join(" · ")}` : null;
}
/** Callbacks refer only to the fictional entrance choice, never a real person's identity. */
export function entranceCallback(state:DreamState, beat:"concert"|"farewell"):string|null {
  const person=state.story.encounter;
  if (!person) return null;
  if (person === "อาหารก่อนเลย") return beat === "concert"
    ? "เพื่อน B ยื่นขนมชิ้นเล็กมาให้ แล้วชวนคุณฟังเพลงจากมุมที่สบายใจ"
    : "ก่อนกลับ คุณกับเพื่อน B แบ่งขนมชิ้นสุดท้ายและโบกมือให้กัน";
  if (beat === "concert") return `${person}ที่คุณนึกถึงในจินตนาการชวนฟังเพลง: “เพลงนี้ชอบเหมือนกันเหรอ?”`;
  return state.story.greeting === "ยิ้มให้จากตรงนี้"
    ? `ก่อนกลับ ${person}ในจินตนาการยิ้มตอบคุณจากอีกฝั่งของห้อง`
    : `ก่อนกลับ คุณกับ${person}ในจินตนาการโบกมือให้กัน แล้วนัดว่าจะคุยกันอีก`;
}
export function partnerCallback(state:DreamState):string|null {
  const partner=state.planning.partner?.[0];
  if (!partner) return null;
  if (partner === "ขอเชียร์อยู่ข้าง ๆ") return "คุณนึกถึงเสียงเชียร์จากข้างสนามที่ช่วยให้ทุกคนยิ้มได้";
  if (partner === "สุ่มคู่") return "คุณนึกถึงเพื่อนร่วมทีมสมมติที่ได้พบจากการสุ่มคู่";
  if (partner === "คนพิเศษในจินตนาการ") return "คุณนึกถึงภารกิจที่ทำกับคนพิเศษในจินตนาการ";
  if (partner === "เพื่อนเก่า" || partner === "เพื่อนใหม่") return `คุณนึกถึงภารกิจที่ทำกับ${partner}ในงานสมมติ`;
  return null;
}
export function eligible(question:Question, state:DreamState) { return question.conditional !== "artist" || Boolean(state.planning.artists?.[0]); }
/** Provisional main-path classification; skipped optional questions are absent, not inferred answers. */
const essentialQuestionIds = new Set(["period","days","venue","area","transport_needs","theme","dress","food","drinks","catering","diet","zones","genres","performance","budget_comfort","budget_max","attendance","conditions"]);
export function questionImportance(question:Question):"essential"|"optional" { return essentialQuestionIds.has(question.id) ? "essential" : "optional"; }
export function nextQuestion(scene:number,state:DreamState,skipped:ReadonlySet<string>):Question|undefined {
  return questions.find(item=>item.scene===scene && questionImportance(item) === "essential" && eligible(item,state) && !(item.id in state.planning) && !skipped.has(item.id));
}
export function canAutoContinue(state:{intro:boolean; encounterPending:boolean; questionPending:boolean; finished:boolean}):boolean {
  return !state.intro && !state.encounterPending && !state.questionPending && !state.finished;
}
export function reopenAnswer(state:DreamState, id:string):DreamState {
  if (!(id in state.planning)) return state;
  const planning={...state.planning};
  delete planning[id];
  if (id === "artists") delete planning.artist_premium;
  if (id === "budget_comfort") delete planning.budget_max;
  return {...state,planning};
}
export function moveRanked(values:readonly string[], index:number, direction:-1|1):string[] {
  const next = [...values];
  const target = index + direction;
  if (index < 0 || index >= next.length || target < 0 || target >= next.length) return next;
  [next[index],next[target]] = [next[target],next[index]];
  return next;
}
export function toggleEnergy(selected:readonly string[], option:string):string[] {
  if (selected.includes(option)) return selected.filter(value=>value!==option);
  if (option === "นั่งพัก") return [option];
  const active=selected.filter(value=>value!=="นั่งพัก");
  return active.length < 3 ? [...active,option] : [...active];
}
export const exclusiveOptions:Readonly<Record<string,readonly string[]>> = {
  days:["ยังไม่แน่ใจ"], transport_needs:["ไม่มีเพิ่มเติม"], diet:["ไม่มี","ไม่สะดวกตอบ"],
  facilities:["ไม่มีเพิ่มเติม"], drinks:["ไม่แน่ใจ"], genres:["ไม่เจาะจง"], extras:["ไม่ต้องการจ่ายเพิ่ม","ไม่แน่ใจ"], energy:["นั่งพัก"],
};
export function toggleSelection(question:Question, selected:readonly string[], option:string):string[] {
  if (question.type === "single") return [option];
  if (selected.includes(option)) return selected.filter(value=>value!==option);
  const exclusive=exclusiveOptions[question.id] ?? [];
  if (exclusive.includes(option)) return [option];
  const rest=selected.filter(value=>!exclusive.includes(value));
  return rest.length < (question.max ?? Infinity) ? [...rest,option] : rest;
}
export function budgetValid(comfortable:string | undefined, maximum:string | undefined) { if (comfortable === "unsure" || maximum === "unsure" || !comfortable || !maximum) return true; return parseInt(maximum,10) >= parseInt(comfortable,10); }
export function answerQuestion(state:DreamState, question:Question, answer:string[]):DreamState|null {
  if (state.planning[question.id] || !eligible(question,state)) return null;
  const values = answer.map(x=>x.trim().replace(/\s+/gu," ")).filter(Boolean);
  if (new Set(values.map(value=>value.normalize("NFC").toLocaleLowerCase())).size !== values.length) return null;
  if (question.type === "text" && question.id !== "artists" && values.length > 1) return null;
  if (question.type === "text" && values.some(value => value.length > (question.id === "theme" ? 120 : 300))) return null;
  if ((!question.optional && !values.length) || (question.type === "single" && values.length !== 1) || (question.max && values.length > question.max)) return null;
  if (question.options && values.some(x=>!question.options!.includes(x))) return null;
  if (values.length > 1 && values.some(value=>(exclusiveOptions[question.id] ?? []).includes(value))) return null;
  if (question.id === "energy" && values.includes("นั่งพัก") && values.length > 1) return null;
  if (question.id === "artists" && values.length > 3) return null;
  if (question.id === "budget_max" && !budgetValid(state.planning.budget_comfort?.[0], values[0])) return null;
  return { ...state, planning:{...state.planning,[question.id]:values} };
}
export function seededOrder(seed:number):number[] { let x=seed>>>0; const values=[0,1,2,3,4]; for(let i=values.length-1;i>0;i--){x=(1664525*x+1013904223)>>>0;const j=x%(i+1); [values[i],values[j]]=[values[j],values[i]];} return values; }
export const dimensions = ["social","adventure","music","foodie","chill","teamwork","creativity","sentimental"] as const;
export type Dimension = typeof dimensions[number];
export type BehaviorScores = Record<Dimension,number>;
export type Persona = "หนูแดกงบ"|"แมวคอแตก"|"หมึกทุกภาค"|"คาปิแบตหมด"|"แรคคูนสายลุ้น"|"กบสร้างคอนเทนต์";
/** Provisional association pending approval; the name is not a financial score. */
const personaFor:Record<Dimension,Persona> = {social:"หมึกทุกภาค",adventure:"แรคคูนสายลุ้น",music:"แมวคอแตก",foodie:"หนูแดกงบ",chill:"คาปิแบตหมด",teamwork:"หมึกทุกภาค",creativity:"กบสร้างคอนเทนต์",sentimental:"กบสร้างคอนเทนต์"};
/** Provisional, transparent rules; never use financial, dietary, travel, identity or attendance answers. */
export function scoreBehavior(state:DreamState):BehaviorScores {
  const scores:BehaviorScores = {social:0,adventure:0,music:0,foodie:0,chill:0,teamwork:0,creativity:0,sentimental:0};
  const cues:Record<Dimension,RegExp> = {social:/เพื่อน|คุย|ทัก|ร่วมโต๊ะ|คนที่เคย/,adventure:/สำรวจ|เกม|ภารกิจ|ปริศนา/,music:/เพลง|ดนตรี|คาราโอเกะ|ร้อง/,foodie:/อาหาร|ขนม|ชิม/,chill:/พัก|เงียบ|เชียร์|ชม/,teamwork:/ทีม|ช่วย|ร่วม|ข้ามสาขา/,creativity:/ภาพ|โฟโต้|ถ่าย|สร้าง/,sentimental:/ความทรงจำ|ภาพเก่า|เพื่อนเก่า/};
  for (const value of [...state.story.moments,...Object.values(state.story.zoneActions),...(state.planning.energy ?? [])]) for (const dimension of dimensions) if(cues[dimension].test(value)) scores[dimension]++;
  return scores;
}
/** Explicit editor update: invalid input leaves the original response untouched. */
export function updatePlanningAnswer(state:DreamState,id:string,values:string[]):DreamState|null {
  const question=questions.find(item=>item.id===id);
  if (!question) return null;
  const planning={...state.planning};
  delete planning[id];
  const result=answerQuestion({...state,planning},question,values);
  if (!result || (id === "budget_comfort" && !budgetValid(result.planning.budget_comfort?.[0],result.planning.budget_max?.[0]))) return null;
  if (id === "artists" && JSON.stringify(state.planning.artists ?? []) !== JSON.stringify(result.planning.artists ?? [])) {
    delete result.planning.artist_premium;
  }
  return result;
}
export type AggregateAnswer = {kind:"single"; value:string}|{kind:"multi"; values:string[]}|{kind:"ranked"; values:string[]}|{kind:"text"; value:string}|{kind:"numeric"; value:number}|{kind:"band"; value:string}|{kind:"no-preference"; value:string}|{kind:"skipped"};
/** Local-only projection: raw free text needs review before any future sharing or aggregation. */
export function planningSnapshot(state:DreamState):Record<string,AggregateAnswer> {
  const snapshot:Record<string,AggregateAnswer> = {};
  for (const question of questions) {
    const values=state.planning[question.id];
    if (!values || !eligible(question,state)) continue;
    if (!values.length) { snapshot[question.id]={kind:"skipped"}; continue; }
    if (values.length===1 && ["ไม่เจาะจง","ยังไม่แน่ใจ","ไม่แน่ใจ","ไม่สะดวกตอบ","unsure"].includes(values[0])) { snapshot[question.id]={kind:"no-preference",value:values[0]}; continue; }
    if (question.id === "artists") snapshot[question.id]={kind:"ranked",values:[...values]};
    else if (question.id === "budget_comfort" || question.id === "budget_max") snapshot[question.id]={kind:"band",value:values[0]};
    else if (question.type === "text") snapshot[question.id]={kind:"text",value:values[0]};
    else if (question.type === "multi") snapshot[question.id]={kind:"multi",values:[...values]};
    else snapshot[question.id]={kind:"single",value:values[0]};
  }
  return snapshot;
}
export type FictionalRelationship = {connection:"none"|"friend"|"new_friend"|"imagined"|"independent"; greeted:boolean; cooperation:"none"|"old_friend"|"new_friend"|"imagined"|"random"|"cheering"};
export function deriveRelationship(state:DreamState):FictionalRelationship {
  const choice=state.story.encounter;
  const connection=choice === "อาหารก่อนเลย" ? "independent" : choice === "เพื่อนใหม่" ? "new_friend" : choice === "คนที่เคยแอบชอบในจินตนาการ" ? "imagined" : choice ? "friend" : "none";
  const partners:Record<string,FictionalRelationship["cooperation"]> = {"เพื่อนเก่า":"old_friend","เพื่อนใหม่":"new_friend","คนพิเศษในจินตนาการ":"imagined","สุ่มคู่":"random","ขอเชียร์อยู่ข้าง ๆ":"cheering"};
  return {connection,greeted:Boolean(state.story.greeting),cooperation:partners[state.planning.partner?.[0]] ?? "none"};
}
/** Future aggregates require genuine consenting respondents; no actual counts are produced here. */
export type DreamPartyBoard = { questionId:string; respondentCount:number; optionCounts:Record<string,number>; rankedScores?:Record<string,number> };
export type FutureResult = { personality:BehaviorScores; personaCard:{ signals:BehaviorScores; primary:Dimension|null; secondary:Dimension|null; persona:Persona|null }; dreamPartyPoster:{ theme:string|null; dress:string|null }; nightRecap:{ moments:string[]; visitedZones:string[]; zoneActions:Record<string,string>; relationship:FictionalRelationship }; achievements:{ id:string; eligible:boolean }[] };
export function deriveResult(state:DreamState):FutureResult {
  const scores=scoreBehavior(state);
  const ordered=[...dimensions].sort((a,b)=>scores[b]-scores[a] || dimensions.indexOf(a)-dimensions.indexOf(b));
  const nonzero=ordered.filter(key=>scores[key]>0);
  return { personality:scores, personaCard:{signals:{...scores},primary:nonzero[0] ?? null,secondary:nonzero[1] ?? null,persona:nonzero[0] ? personaFor[nonzero[0]] : null}, dreamPartyPoster:{theme:state.planning.theme?.[0] ?? null,dress:state.planning.dress?.[0] ?? null}, nightRecap:{moments:[...state.story.moments],visitedZones:[...state.story.visitedZones],zoneActions:{...state.story.zoneActions},relationship:deriveRelationship(state)}, achievements:[
    {id:"imagined_evening",eligible:state.story.moments.length>0},
    {id:"shared_moment",eligible:[...state.story.moments,...Object.values(state.story.zoneActions)].some(moment=>/เพื่อน|ร่วม/.test(moment))},
    {id:"photo_visit",eligible:state.story.visitedZones.includes("Photobooth")},
    {id:"explorer",eligible:state.story.visitedZones.length>=3},
    {id:"team_activity",eligible:Boolean(state.planning.energy?.includes("เกมข้ามสาขา"))},
    {id:"quiet_break",eligible:Boolean(state.planning.energy?.includes("นั่งพัก"))},
  ] };
}
export type Encounter = { id:string; scene:number; prompt:string; choices:readonly string[] };
export const encounters:readonly Encounter[] = [
  {id:"ride",scene:1,prompt:"เพื่อนถามว่า ‘แกไปยังไงอะ ขอไปด้วยได้ไหม’",choices:["ชวนไปด้วยกัน","นัดเจอกันที่งาน","ยังไม่แน่ใจ"]},
  {id:"map",scene:1,prompt:"เพื่อน C ส่งแผนที่มา แต่หมุดแรกตกอยู่กลางแม่น้ำ",choices:["ช่วยดูเส้นทางใหม่","รอหมุดที่ถูกต้อง","นัดเจอกันใกล้รถไฟฟ้า"]},
  {id:"shuttle",scene:1,prompt:"มีที่ว่างในรถสมมติหนึ่งที่ เพื่อน ๆ กำลังแบ่งที่นั่งกัน",choices:["ชวนเพื่อนนั่งด้วย","เลือกที่นั่งเงียบ ๆ","เจอกันที่งาน"]},
  {id:"rain",scene:1,prompt:"พยากรณ์อากาศในจินตนาการบอกว่าอาจมีฝน",choices:["ชวนเพื่อนเตรียมร่ม","ตรวจเส้นทางในร่ม","รอดูใกล้วัน"]},
  {id:"entrance",scene:2,prompt:"เมื่อถึงงาน คุณอยากมองหาใครก่อน? ทุกคนเป็นตัวละครสมมติ",choices:["เพื่อนเก่า","เพื่อนร่วมโปรเจกต์","คนที่เคยแอบชอบในจินตนาการ","เพื่อนใหม่","อาหารก่อนเลย"]},
  {id:"seat",scene:3,prompt:"เพื่อนใหม่ถามว่า ‘ตรงนี้มีคนนั่งไหม?’",choices:["ชวนมานั่งด้วยกัน","ยิ้มและชี้ที่นั่ง","ขอพักเงียบ ๆ ก่อน"]},
  {id:"dessert",scene:3,prompt:"เพื่อน B พบขนมหน้าตาคล้ายชิ้นงานโปรเจกต์",choices:["ชวนเพื่อนลองชิม","ถ่ายภาพขนม","เลือกของว่างอย่างอื่น"]},
  {id:"menu",scene:3,prompt:"เพื่อน C ช่วยอ่านป้ายส่วนผสมให้ทุกคน",choices:["ช่วยดูเมนูด้วย","ขอบคุณและเลือกอาหาร","พักรอที่โต๊ะ"]},
  {id:"table",scene:3,prompt:"โต๊ะหนึ่งกำลังสลับที่นั่งเพื่อคุยข้ามสาขา",choices:["ร่วมโต๊ะด้วย","คุยกับเพื่อนเดิม","เลือกมุมเงียบ"]},
  {id:"photo",scene:4,prompt:"คุณพบโฟโต้บูธในจินตนาการ",choices:["ถ่ายภาพกับเพื่อน","ขอชมก่อน","แวะโซนอื่น"]},
  {id:"karaoke",scene:4,prompt:"คาราโอเกะเปิดเพลงที่ทุกคนจำท่อนได้คนละท่อน",choices:["ร้องกับเพื่อน","ช่วยเลือกเพลง","ฟังอยู่ข้าง ๆ"]},
  {id:"game",scene:4,prompt:"เกมต่อสะพานกระดาษกำลังเริ่ม แต่คู่มือกลับด้าน",choices:["ช่วยต่อสะพาน","อ่านคู่มือให้เพื่อน","เชียร์อยู่ข้าง ๆ"]},
  {id:"quiet",scene:4,prompt:"คุณพบมุมพักที่ได้ยินเสียงเพลงแผ่ว ๆ",choices:["ชวนเพื่อนมาพัก","นั่งพักสักครู่","สำรวจต่อ"]},
  {id:"song",scene:5,prompt:"เสียงเพลงดังขึ้น เพื่อน A ถามว่าอยากฟังใกล้เวทีไหม",choices:["ไปฟังกับเพื่อน","ฟังจากที่นั่ง","พักก่อน"]},
  {id:"band",scene:5,prompt:"เพื่อน B เดาว่าวงสมมติจะเล่นเพลงอะไรเป็นเพลงแรก",choices:["ลองเดาด้วยกัน","รอฟังเฉย ๆ","ชวนเพื่อนคุย"]},
  {id:"volume",scene:5,prompt:"เพื่อน C พบมุมที่คุยกันได้โดยไม่ต้องตะโกน",choices:["ไปนั่งกับเพื่อน","ฟังเพลงต่อ","ขอพักเงียบ ๆ"]},
  {id:"lights",scene:5,prompt:"ไฟเวทีเปลี่ยนสีเหมือนวงจรที่เพิ่งต่อสำเร็จ",choices:["ชวนเพื่อนถ่ายภาพ","ดูแสงไฟสักครู่","เดินไปหาที่นั่ง"]},
  {id:"partner",scene:6,prompt:"ถึงภารกิจร่วมกันแล้ว คุณอยากทำอย่างไร?",choices:["ร่วมกับเพื่อนเก่า","ร่วมกับเพื่อนใหม่","ขอเชียร์อยู่ข้าง ๆ"]},
  {id:"puzzle",scene:6,prompt:"ปริศนากระดาษมีคำใบ้ซ่อนอยู่ใต้โต๊ะ",choices:["ช่วยเพื่อนหาคำใบ้","ส่งกำลังใจให้ทีม","พักดูอยู่ข้าง ๆ"]},
  {id:"team",scene:6,prompt:"ทีมต่างสาขากำลังหาคนช่วยถือแบบร่าง",choices:["ช่วยทีมต่างสาขา","ช่วยเพื่อนเก่า","ขอเชียร์อยู่ข้าง ๆ"]},
  {id:"memory",scene:6,prompt:"ภาพเก่าสมัยเรียนปรากฏบนจอสมมติ",choices:["เล่าเรื่องกับเพื่อน","ฟังเรื่องของเพื่อน","นั่งดูเงียบ ๆ"]},
];
export function chooseEncounters(seed:number,state?:DreamState):Encounter[] {
  let value=seed>>>0;
  return [1,2,3,4,5,6].map(scene=>{
    const choices=encounters.filter(item=>item.scene===scene);
    value=(1664525*value+1013904223)>>>0;
    if (scene===3 && state?.story.encounter === "อาหารก่อนเลย") return choices.find(item=>item.id === "dessert")!;
    if (scene===4 && state?.story.greeting === "ยิ้มให้จากตรงนี้") return choices.find(item=>item.id === "quiet")!;
    if (scene===6 && state?.planning.energy?.includes("นั่งพัก")) return choices.find(item=>item.id === "memory")!;
    if (scene===6 && state?.planning.energy?.includes("เกมข้ามสาขา")) return choices.find(item=>item.id === "team")!;
    return choices[value % choices.length];
  });
}
export function recordEncounter(state:DreamState, choice:string, scene:number):DreamState {
  if (scene in state.story.encounterChoices || !encounters.some(item=>item.scene === scene && item.choices.includes(choice))) return state;
  return { ...state, story:{...state.story,encounter:scene === 2 ? choice : state.story.encounter,encounterChoices:{...state.story.encounterChoices,[scene]:choice},moments:[...state.story.moments,choice]} };
}
export function recordGreeting(state:DreamState, outfit:string, greeting:string):DreamState {
  if (state.story.greeting) return state;
  return {...state,story:{...state.story,outfit,greeting,moments:[...state.story.moments,greeting]}};
}
