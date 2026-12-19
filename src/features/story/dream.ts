import { evaluatePersonalityV27, personas, type PersonaId, type PersonaScore, type ScoringV21Result, type ScoringV22Result, type ScoringV23Result, type ScoringV24Result, type ScoringV25Result, type ScoringV26Result, type ScoringV27Result } from "./persona-catalog";
export type { Persona, ScoringV2Result, ScoringV21Result, ScoringV22Result, ScoringV23Result, ScoringV24Result, ScoringV25Result, ScoringV26Result, ScoringV27Result } from "./persona-catalog";
export type Question = { id:string; scene:number; prompt:string; type:"single"|"multi"|"text"; options?:string[]; max?:number; optional?:boolean; conditional?:"artist"; retired?:boolean };
/** Actual counts may only come from a future approved aggregate source. */
export type PopularityRanking = { source:"sample"; items: readonly { value:string }[] } | { source:"respondents"; items: readonly { value:string; respondentCount:number }[]; respondentTotal:number; generatedAt:string };
export const sampleRankings: Record<"themes" | "artists", PopularityRanking> = {
  themes: { source:"sample", items:[{value:"คืนดาว"},{value:"ย้อนวันเรียน"},{value:"เทศกาลสีสัน"},{value:"เรียบง่าย"}] },
  artists: { source:"sample", items:[{value:"ศิลปินตัวอย่าง A"},{value:"ศิลปินตัวอย่าง B"},{value:"ศิลปินตัวอย่าง C"}] },
};
const q = (id:string, scene:number, prompt:string, options:string[], type:Question["type"]="single", max?:number):Question => ({id,scene,prompt,options,type,max});
export const sceneNames = ["สงครามหาวันว่าง", "ออกเดินทาง", "เจอกันอีกครั้ง", "โต๊ะอาหารมีเรื่อง", "เดินเล่นรอบงาน", "ไฟดับ ใครขึ้นเวที?", "ภารกิจสามใบก่อนหมดแรง", "เหรัญญิก Final Boss", "อีกห้านาทีก่อนแยกย้าย", "อ้าว ยังไม่ได้จัดจริงเหรอ"] as const;
/** Fictional story time depends on scene, never wall-clock time or optional actions. */
const sceneClocks = ["ก่อนวันงาน · วางแผน", "17:30 · ออกเดินทาง", "18:00 · ทางเข้างาน", "18:30 · โต๊ะอาหาร", "19:00 · สำรวจงาน", "20:00 · เวทีคอนเสิร์ต", "20:30 · กิจกรรมรอบงาน", "21:30 · โต๊ะเหรัญญิก", "21:55 · ก่อนแยกย้าย", "22:00 · กลับสู่ความจริง"] as const;
export function sceneClock(scene:number):string|null { return sceneClocks[scene] ?? null; }
export const dressCodeSuggestions = ["กาลา","สมาร์ตแคชชวล","ย้อนยุค","แฟนซี","ตามสบาย"] as const;
export const questions:Question[] = [
 q("period",0,"ช่วงไหนที่พ้นเดดไลน์แล้วหายใจโล่งสุด?",["หลังสอบ","หลังจบโปรเจกต์","ได้ทั้งสองช่วง"]),
 q("days",0,"วันไหนในสัปดาห์ที่แวบมาเจอกันได้สะดวก?",["จันทร์–พฤหัสบดี","ศุกร์","เสาร์","อาทิตย์"],"multi",5),
 q("venue",1,"ถ้าเหมาพื้นที่ไว้เฉพาะรุ่นเรา อยากจัดที่ไหน?",["ห้องจัดเลี้ยงโรงแรม","ร้านอาหารเหมาทั้งร้าน","สถานที่แสดงดนตรี","พื้นที่จัดงานกลางแจ้ง"]),
 q("area",1,"ถ้าจะนัดเจอกัน คุณสะดวกเดินทางไปโซนไหนบ้าง?",["กรุงเทพฯ ชั้นใน","กรุงเทพฯ รอบนอก","ปทุมธานี","พื้นที่ใกล้รถไฟฟ้า"],"multi"),
 q("transport",1,"ปกติคุณถนัดเดินทางมางานแบบไหนที่สุด?",["รถสาธารณะ","รถส่วนตัว","ไปกับเพื่อน"]),
 q("transport_needs",1,"มีเรื่องการเดินทางอะไรที่อยากให้เตรียมเผื่อไว้ไหม?",["ใกล้ขนส่งสาธารณะ","ที่จอดรถ","รถรับส่ง","ทางเข้าเข้าถึงได้","ไม่มีเพิ่มเติม"],"multi",5),
 {id:"theme",scene:2,prompt:"คุณได้ปากกาเขียนป้ายหน้างาน จะตั้งธีมคืนนี้ว่าอะไร?",type:"text"},
 {id:"dress",scene:2,prompt:"เพื่อนทักมาขอไอเดียแต่งตัว นัดกันมาในลุคไหนดี?",type:"text"},
 q("food",3,"เพื่อนฝากจัดจานให้ทั้งโต๊ะ จะตักอะไรไปแบ่งกันบ้าง?",["อาหารไทย","อาหารนานาชาติ","ของหวาน","อาหารว่าง"],"multi",4),
 q("drinks",3,"คนเฝ้าบาร์กำลังเขียนเมนู เติมเครื่องดื่มอะไรดี?",["น้ำเปล่าและน้ำอัดลม","ชาและกาแฟ","ม็อกเทล","แอลกอฮอล์จ่ายแยกเมื่อกฎหมายอนุญาต"],"multi",5),
 q("catering",3,"โต๊ะเราคุยกันติดลมแล้ว เสิร์ฟแบบไหนถึงจะสะดวก?",["บุฟเฟต์","โต๊ะจีน","ค็อกเทล","ซุ้มอาหาร"]),
 { ...q("zones",4,"เดินสำรวจแล้ว อยากให้มีโซนไหนในคืนนี้บ้าง?",["Photobooth","Karaoke","Game Zone","Chill Zone","Food Zone","Dance Floor"],"multi",6), retired:true },
 q("energy",4,"คืนนี้อยากทำอะไรที่สุด? เลือกได้สูงสุด 3 อย่าง",["ภาพหมู่","เกมข้ามสาขา","คาราโอเกะ","ลุ้นรางวัล","เต้น","มินิเกม","พบเพื่อนใหม่","คุยกับเพื่อน","วิดีโอความทรงจำ","ภารกิจร่วมกัน","ชิมอาหาร","นั่งพัก"],"multi",3),
 q("genres",5,"ไฟเวทีมาแล้ว! คืนนี้ขอแนวเพลงเปิดฟลอร์สูงสุด 3 แนว",["ป๊อป","ร็อก","อินดี้","ฮิปฮอป","ลูกทุ่ง","อิเล็กทรอนิกส์","ไม่เจาะจง"],"multi",3),
 q("performance",5,"พิธีกรส่งคิวเวทีมาให้ คุณอยากจัดโชว์แบบไหน?",["ศิลปินที่มีชื่อเสียง","วงคัฟเวอร์","ดีเจ","การแสดงนักศึกษา","ไม่มีคอนเสิร์ต"]),
 {id:"artists",scene:5,prompt:"ศิลปินในฝันสูงสุด 3 ชื่อ คั่นด้วยเครื่องหมายจุลภาค (ไม่บังคับ)",type:"text",optional:true},
 q("table_challenge",6,"พิธีกรเรียกโต๊ะเราลงแข่ง อีกนาทีเดียวเริ่มเกม คุณจะทำอะไร?",["รีบขึ้นเวทีเลย","ขอวางแผนเอาชนะก่อน","ช่วยคิดโชว์ให้ไม่เหมือนใคร","รับหน้าที่จัดทีมและแบ่งงาน","ขอเป็นกองเชียร์ตัวตึง","ขอนั่งดูชิล ๆ ดีกว่า"]),
 { ...q("partner",6,"กิจกรรมสนุก ๆ แบบนี้ ปกติชอบลุยกับใครหรือเชียร์อยู่ข้าง ๆ?",["เพื่อนเก่า","เพื่อนใหม่","คนพิเศษในจินตนาการ","สุ่มคู่","ขอเชียร์อยู่ข้าง ๆ"]), retired: true },
 q("budget_comfort",7,"ถ้าซื้อบัตรเข้างาน คุณสบายใจที่จะจ่ายในช่วงราคาเท่าไหร่?",["300","500","700","1000","1500","2000","2001+","decline"]),
 q("budget_max",7,"ถ้างานออกมาตรงใจมาก ๆ คุณยอมจ่ายค่าบัตรได้สูงสุดเท่าไหร่?",["300","500","700","1000","1500","2000","2001+","decline"]),
 { ...q("extras",7,"ถ้ามีค่าใช้จ่ายแยกหน้างาน แบบไหนบ้างที่คุณยังโอเค?",["เครื่องดื่มเพิ่มเติม","ของที่ระลึก","เดินทาง","ไม่ต้องการจ่ายเพิ่ม"],"multi",5), retired: true },
 { ...q("priorities",7,"ถ้าต้องเลือกเก็บไว้ก่อน อยากรักษาสิ่งใดไว้สูงสุด 3 อย่าง?",["อาหาร","สถานที่","ศิลปิน","กิจกรรม","ตกแต่ง","โฟโต้บูธ","ของที่ระลึก"],"multi",3), retired: true },
 { ...q("artist_premium",7,"สำหรับศิลปินในฝันที่เสนอไว้ ถ้าต้องลงขันเพิ่มอีกนิด คุณไหวแถวไหน?",["ไม่จ่ายเพิ่ม","ไม่เกิน 300 บาท","301–500 บาท","มากกว่า 500 บาท"]), conditional:"artist" },
 q("closing",8,"ไฟในห้องเริ่มสว่าง อีกห้านาทีต้องลา ขอทำอะไรส่งท้ายบ้าง?",["ถ่ายภาพหมู่","ร้องเพลงด้วยกัน","ฉายอวตารรวมในจินตนาการ","เต้นเพลงสุดท้าย","พักคุยกัน"],"multi",3),
 q("attendance",9,"ตื่นแล้ว! ถ้ามีงานรวมรุ่นจริง ๆ คุณมีแนวโน้มจะมาร่วมไหม?",["น่าจะมา","อาจมา ขึ้นกับเงื่อนไข","ไม่น่ามา"]),
 q("conditions",9,"อะไรที่มีผลต่อการตัดสินใจมากที่สุด? เลือกได้สูงสุด 3",["วันเวลา","ค่าใช้จ่าย","สถานที่","การเดินทาง","เพื่อนที่มา","อาหาร","กิจกรรม","การเข้าถึง"],"multi",3),
 {id:"suggestions",scene:9,prompt:"มีไอเดียหรืออยากฝากอะไรถึงทีมจัดงานไหม? (ไม่บังคับ)",type:"text",optional:true},
];
export type BehavioralScenarioId = "solo_friend" | "stage_spotlight" | "last_15_min";
export type BehavioralScenario = { id: BehavioralScenarioId; scene: 3 | 5 | 8; kicker: string; title: string; prompt: string; speaker: string; choices: readonly string[] };
export const behavioralScenarios: readonly BehavioralScenario[] = [
  {
    id: "solo_friend",
    scene: 3,
    kicker: "สถานการณ์ระหว่างเดินในงาน",
    title: "เพื่อนต่างสาขาที่มุมห้อง",
    prompt: "ระหว่างเดินในงาน คุณเห็นเพื่อนต่างสาขานั่งอยู่คนเดียว",
    speaker: "ข้าว",
    choices: ["เข้าไปชวนคุย", "ชวนเพื่อนในกลุ่มไปด้วยกัน", "ยิ้มทักทายแล้วเดินต่อ", "เอาขนมไปฝากแล้วค่อยว่ากัน"],
  },
  {
    id: "stage_spotlight",
    scene: 5,
    kicker: "สถานการณ์หน้าเวที",
    title: "ไฟเวทีดับกลางเพลงฮิต!",
    prompt: "ระหว่างคอนเสิร์ต ไฟเวทีดับกะทันหันกลางเพลงฮิต ทั้งห้องเงียบไปสองวิ คุณจะทำอะไร?",
    speaker: "โน้ต",
    choices: [
      "เปิดแฟลชมือถือแล้วร้องต่อให้ทั้งห้องร้องตาม",
      "ท้าโต๊ะข้าง ๆ แข่งเปิดแฟลชและร้องประสานเสียงดูว่าโต๊ะไหนดังกว่า",
      "หยิบมือถือเก็บภาพบรรยากาศไฟมืด ๆ ไว้เป็นตำนาน",
      "อาศัยจังหวะนี้พักหูแล้วแวะเติมของว่างเงียบ ๆ",
    ],
  },
  {
    id: "last_15_min",
    scene: 8,
    kicker: "หลังจบงานหลัก",
    title: "ชวนไปต่อรอบดึก",
    prompt: "จบงานหลักแล้ว เพื่อนชวนไปนั่งต่อรอบดึก ทั้งที่พรุ่งนี้คุณมีธุระตอนเช้า คุณจะ...",
    speaker: "พิม",
    choices: [
      "ไปต่อเลย! คืนแบบนี้ไม่ได้มีบ่อย ๆ พรุ่งนี้ค่อยว่ากัน",
      "แวะไปนั่งแป๊บเดียวขอคุยกับเพื่อนให้หายคิดถึงก่อนกลับ",
      "ช่วยเช็กทางกลับบ้านให้เพื่อน แล้วค่อยแยกย้ายอย่างปลอดภัย",
      "ยิ้มปฏิเสธนุ่ม ๆ แล้วกลับไปพักเก็บความทรงจำดี ๆ ของคืนนี้",
    ],
  },
];
export type DreamState = { planning:Record<string,string[]>; story:{ encounter:string; outfit:string; greeting:string; moments:string[]; encounterChoices:Record<number,string>; encounterIds:Record<number,string>; scenarioChoices?:Partial<Record<BehavioralScenarioId,string>>; visitedZones:string[]; zoneActions:Record<string,string>; relationship:StoryRelationship|null }; };
export function initialDream():DreamState { return {planning:{},story:{encounter:"",outfit:"",greeting:"",moments:[],encounterChoices:{},encounterIds:{},visitedZones:[],zoneActions:{},relationship:null}}; }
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
/** A revised relationship changes the eligible mission; discard its dependent record. */
function withoutEncounter(story:DreamState["story"],scene:number):DreamState["story"] {
  const choice=story.encounterChoices[scene];
  if (!choice) return story;
  const encounterChoices={...story.encounterChoices};
  delete encounterChoices[scene];
  const encounterIds={...story.encounterIds};
  delete encounterIds[scene];
  const index=story.moments.lastIndexOf(choice);
  const moments=index < 0 ? story.moments : [...story.moments.slice(0,index),...story.moments.slice(index+1)];
  return {...story,encounterChoices,encounterIds,moments};
}
function withoutMission(story:DreamState["story"]):DreamState["story"] { return withoutEncounter(story,6); }
export function chooseZoneAction(state:DreamState, zone:string, action:string):DreamState {
  if (!state.story.visitedZones.includes(zone) || !(zoneActions[zone] ?? []).includes(action)) return state;
  if (state.story.zoneActions[zone] === action) return state;
  const friendId=zoneFriends.find(friend=>friend.zone === zone)?.id;
  const invalidates=state.story.relationship?.friendId === friendId;
  const invalidatesConcert=Boolean(friendId && concertFriendChoices[friendId]?.includes(state.story.encounterChoices[5] ?? ""));
  const withoutConcert=invalidatesConcert ? withoutEncounter(state.story,5) : state.story;
  const missionDependsOnConcert=invalidatesConcert && (!state.story.relationship || state.story.relationship.friendId === friendId);
  const story=invalidates || missionDependsOnConcert ? withoutMission(withoutConcert) : withoutConcert;
  return {...state,story:{...story,zoneActions:{...story.zoneActions,[zone]:action},relationship:invalidates ? null : story.relationship}};
}
export type FictionalEnding = {id:"memory"|"sweet"|"team"|"dance"|"song"|"connection"|"friendship"|"quiet"|"buffet"|"secret"; title:string; text:string};
/** Secret, explicit relationship, shared activities, independent food, then quiet. */
export function deriveEnding(state:DreamState):FictionalEnding {
  const actions=state.story.zoneActions;
  const relationship=activeStoryRelationship(state);
  if (actions.Photobooth === "ชมภาพก่อน" && actions["Chill Zone"] === "นั่งพักเงียบ ๆ" && actions.Karaoke === "นั่งฟังเพลง") return {id:"secret",title:"มุมลับของคืนดาว",text:"คุณมองภาพเก่า พักฟังเพลง แล้วพบว่าคืนนี้มีมุมเล็ก ๆ ที่เป็นของคุณเอง"};
  if (relationship?.kind === "romance") return {id:"connection",title:"บทสนทนาที่ไม่คาดคิด",text:`คุณกับ${relationship.name}แลกยิ้มให้กัน ก่อนตกลงว่าจะค่อย ๆ ทำความรู้จักกันต่อในคืนนี้`};
  if (relationship?.kind === "friendship") return {id:"friendship",title:"เพื่อนร่วมเรื่อง",text:`${relationship.name}ชวนคุณเก็บเรื่องเล็ก ๆ ของคืนนี้ไว้ แล้วโบกมือลาเหมือนเพิ่งเริ่มบทสนทนาบทใหม่`};
  if (actions.Photobooth === "ถ่ายภาพกับเพื่อน") return {id:"memory",title:"ภาพที่เก็บไว้",text:"ภาพจากโฟโต้บูธกลายเป็นความทรงจำเล็ก ๆ ของคืนนี้"};
  if (actions["Food Zone"] === "แบ่งขนมกับเพื่อน") return {id:"sweet",title:"ขนมชิ้นสุดท้าย",text:"ขนมที่แบ่งกันทำให้ช่วงท้ายของคืนหวานขึ้นอีกนิด"};
  if (actions["Game Zone"] === "ช่วยต่อสะพาน") return {id:"team",title:"ภารกิจสำเร็จ",text:"สะพานกระดาษยังตั้งอยู่ และเสียงเชียร์ของทีมก็ดังตามมาถึงประตู"};
  if (actions["Dance Floor"] === "เต้นกับเพื่อน") return {id:"dance",title:"เพลงสุดท้าย",text:"คุณกับเพื่อนเก็บจังหวะเพลงสุดท้ายไว้ ก่อนโบกมือจากฟลอร์"};
  if (actions.Karaoke === "ร้องเพลงกับเพื่อน") return {id:"song",title:"ท่อนที่ร้องด้วยกัน",text:"ท่อนเพลงที่จำได้คนละท่อนกลายเป็นเสียงหัวเราะก่อนกลับ"};
  if (state.story.encounter === "คนที่เคยแอบชอบในจินตนาการ" && state.story.greeting) return {id:"connection",title:"บทสนทนาที่ไม่คาดคิด",text:"คุณยิ้มให้บทสนทนาสมมติเล็ก ๆ ที่เกิดขึ้นในคืนนี้"};
  if (state.story.encounter === "เดินไปหาคนพิเศษที่อยากเจอ") return {id:"connection",title:"บทสนทนาที่ไม่คาดคิด",text:"คุณเดินไปทักทายคนพิเศษที่อยากเจอ และได้รอยยิ้มอบอุ่นกลับมา"};
  if (state.story.encounter === "อาหารก่อนเลย") return {id:"buffet",title:"นักสำรวจบุฟเฟต์",text:"คุณเริ่มต้นคืนด้วยการสำรวจโต๊ะอาหาร และเดินกลับพร้อมเรื่องเล่าอร่อย ๆ ของตัวเอง"};
  if (deriveMission(state)?.participation === "collaborated") return {id:"team",title:"ภารกิจสำเร็จ",text:"คุณเก็บช่วงเวลาที่ช่วยกันทำภารกิจไว้ ก่อนโบกมือลาเพื่อน ๆ"};
  return {id:"quiet",title:"คืนที่เป็นจังหวะของคุณ",text:"คุณเก็บช่วงเวลาของคืนนี้ไว้ในแบบที่สบายใจ"};
}
/** พิม is a fictional photography-loving friend; only the player's fictional action is used. */
export function zoneFriendCallback(state:DreamState,beat:"concert"|"farewell"|"mission"):string|null {
  if (beat === "mission") {
    const relationship=activeStoryRelationship(state);
    const friends=deriveFriendships(state);
    const friend=friends.find(item=>item.id === relationship?.friendId) ?? friends.find(item=>item.status === "shared" || item.status === "quiet");
    if (!friend) return null;
    const lines:Record<ZoneFriend["id"],{shared:string;quiet:string}> = {
      pim:{shared:"พิมยื่นภาพที่ถ่ายด้วยกันให้ทีมใช้เป็นแบบ แล้วชวนคุณดูคำใบ้",quiet:"พิมวางภาพตัวอย่างไว้ใกล้คุณ จะช่วยดูหรือพักชมก็ได้"},
      khao:{shared:"ข้าวแบ่งขนมที่เหลือให้ทีมก่อนเริ่มภารกิจ แล้วชวนคุณช่วยกันคิด",quiet:"ข้าวชี้ที่นั่งข้างโต๊ะไว้ให้คุณดูภารกิจตามสบาย"},
      note:{shared:"โน้ตฮัมท่อนเพลงที่ร้องด้วยกันระหว่างช่วยทีมจัดอุปกรณ์",quiet:"โน้ตชวนคุณนั่งฟังเพลงและเชียร์ทีมจากมุมที่ไม่วุ่นวาย"},
      ton:{shared:"ต้นชวนคุณใช้วิธีต่อสะพานที่ลองด้วยกันมาช่วยทีมอีกครั้ง",quiet:"ต้นยกนิ้วให้คุณจากโต๊ะภารกิจ เสียงเชียร์ช่วยทีมได้เหมือนเดิม"},
      mek:{shared:"เมฆชวนคุณนำไอเดียที่คุยกันเงียบ ๆ มาช่วยแก้โจทย์",quiet:"เมฆเว้นที่นั่งสงบไว้ให้คุณพักดูภารกิจโดยไม่ต้องเร่ง"},
      prae:{shared:"แพรชวนคุณนับจังหวะเหมือนตอนเต้น เพื่อช่วยทีมประกอบชิ้นงาน",quiet:"แพรยืนฟังเพลงข้างคุณและชวนเชียร์ทีมจากขอบห้อง"},
    };
    return lines[friend.id][friend.status === "shared" ? "shared" : "quiet"];
  }
  const selected=beat === "farewell" ? activeStoryRelationship(state) : null;
  const selectedZone=selected && zoneFriends.find(friend=>friend.id === selected.friendId)?.zone;
  const actionFor=(zone:string)=>!selectedZone || selectedZone === zone ? state.story.zoneActions[zone] : undefined;
  const photo=actionFor("Photobooth");
  if (photo === "ถ่ายภาพกับเพื่อน") return beat === "concert" ? "พิม เพื่อนช่างภาพ ยกกล้องให้ดู: รูปเมื่อกี้มีใครถือป้ายกลับด้านด้วย" : "พิมโบกมือให้คุณ แล้วบอกว่าจะเก็บรูปของคืนนี้ไว้ให้ดี";
  if (photo === "ชมภาพก่อน") return beat === "concert" ? "พิม เพื่อนช่างภาพ ยิ้มให้จากข้างเวที: ถ้าอยากดูภาพอีก เราอยู่แถวนี้นะ" : "พิมยิ้มให้คุณจากข้างกล้อง โดยไม่เร่งให้ถ่ายรูป";
  const food=actionFor("Food Zone");
  if (food === "แบ่งขนมกับเพื่อน") return beat === "concert" ? "ข้าว เพื่อนรักของอร่อย ยื่นกระดาษเช็ดมือให้: ขนมเมื่อกี้อร่อยจนลืมฟังเสียงเพลงเลย" : "ข้าวโบกมือจากโต๊ะขนม แล้วขอบคุณที่แบ่งชิ้นสุดท้ายกัน";
  if (food === "ดูเมนูก่อน") return beat === "concert" ? "ข้าว เพื่อนรักของอร่อย กระซิบว่าเมนูที่คุณเล็งไว้ยังอยู่ที่โต๊ะนะ" : "ข้าวชวนคุณจดเมนูที่ชอบไว้ แล้วค่อยโบกมือจากกัน";
  const music=actionFor("Karaoke");
  if (music === "ร้องเพลงกับเพื่อน") return beat === "concert" ? "โน้ต เพื่อนรักเสียงเพลง ยิ้มให้: ท่อนฮุกเมื่อกี้ยังติดหูอยู่เลย" : "โน้ตฮัมท่อนที่ร้องด้วยกัน แล้วโบกมือให้คุณก่อนกลับ";
  if (music === "นั่งฟังเพลง") return beat === "concert" ? "โน้ต เพื่อนรักเสียงเพลง ชี้ที่นั่งเงียบ ๆ ให้: ฟังจากตรงนี้ก็เพราะนะ" : "โน้ตยิ้มให้จากมุมฟังเพลง แล้วขอบคุณที่นั่งเป็นเพื่อน";
  const game=actionFor("Game Zone");
  if (game === "ช่วยต่อสะพาน") return beat === "concert" ? "ต้น เพื่อนต่อโปรเจกต์ ส่งรูปสะพานกระดาษมาให้: รอบนี้อ่านแบบถูกด้านแล้ว" : "ต้นโบกมือให้คุณ แล้วหัวเราะกับสะพานกระดาษที่ทีมช่วยกันต่อ";
  if (game === "เชียร์ทีม") return beat === "concert" ? "ต้น เพื่อนต่อโปรเจกต์ ยกนิ้วให้: เสียงเชียร์เมื่อกี้ช่วยทีมไว้เยอะเลย" : "ต้นขอบคุณคุณสำหรับกำลังใจข้างสนาม ก่อนแยกย้ายกลับ";
  const chill=actionFor("Chill Zone");
  if (chill === "คุยเบา ๆ กับเพื่อน") return beat === "concert" ? "เมฆ เพื่อนมุมสงบ เห็นคุณจากที่นั่งและชวนคุยเรื่องเพลงเบา ๆ" : "เมฆบอกว่าดีใจที่ได้คุยกันตรงมุมเงียบ ๆ ก่อนโบกมือลา";
  if (chill === "นั่งพักเงียบ ๆ") return beat === "concert" ? "เมฆ เพื่อนมุมสงบ เว้นที่นั่งข้าง ๆ ไว้ให้โดยไม่เร่งชวนคุย" : "เมฆยิ้มให้คุณจากมุมพัก เป็นการลาที่ไม่ต้องพูดเยอะ";
  const dance=actionFor("Dance Floor");
  if (dance === "เต้นกับเพื่อน") return beat === "concert" ? "แพร เพื่อนชอบเต้น หัวเราะกับท่าเต้นที่คุณช่วยกันคิด" : "แพรโบกมือลาพร้อมท่าเต้นท่อนสั้นที่ทำด้วยกัน";
  if (dance === "ฟังเพลงอยู่ข้าง ๆ") return beat === "concert" ? "แพร เพื่อนชอบเต้น ยิ้มให้คุณจากข้างฟลอร์: ฟังจากตรงนี้ก็สนุกนะ" : "แพรโบกมือให้คุณจากข้างฟลอร์ ก่อนเพลงสุดท้ายจบ";
  return null;
}
export function farewellCallback(state:DreamState):string|null {
  const first=state.story.visitedZones[0];
  return first ? `ก่อนแยกย้าย คุณนึกถึงช่วงเวลาที่แวะ ${first} ในคืนนี้${state.story.zoneActions[first] ? ` และเลือก${state.story.zoneActions[first]}` : ""}` : null;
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
    : "ก่อนกลับ เพื่อน B โบกมือลาจากมุมขนมให้คุณ";
  if (person === "เดินเข้าไปหาแก๊งเพื่อนเก่า") return beat === "concert"
    ? "แก๊งเพื่อนเก่าที่เจอกันหน้างานโบกมือเรียกคุณมาฟังท่อนฮุกด้วยกัน"
    : "ก่อนกลับ แก๊งเพื่อนเก่านัดแนะกันว่าจะไม่หายหน้าไปอีก";
  if (person === "เข้าไปทำความรู้จักเพื่อนใหม่") return beat === "concert"
    ? "เพื่อนใหม่ที่เพิ่งคุยกันหน้างานหันมาชวนคุณทายเพลงถัดไป"
    : "ก่อนกลับ เพื่อนใหม่ยิ้มให้และบอกว่าดีใจที่ได้รู้จักกันคืนนี้";
  if (person === "เดินไปหาคนพิเศษที่อยากเจอ") return beat === "concert"
    ? "คนพิเศษที่อยากเจอหันมายิ้มให้ข้างเวที: “เพลงนี้เพราะดีนะ”"
    : "ก่อนกลับ คนพิเศษที่คุณเดินไปหาโบกมือลาพร้อมรอยยิ้มส่งท้ายคืนนี้";
  if (person === "เดินสุ่มไปแจมสักกลุ่ม") return beat === "concert"
    ? "กลุ่มเพื่อนที่คุณไปแจมด้วยหน้างานยกมือเชียร์เพลงไปด้วยกัน"
    : "ก่อนกลับ กลุ่มเพื่อนที่คุณไปแจมด้วยโบกมือให้เหมือนรู้จักกันมานาน";
  if (person === "ยิ้มทักทายแล้วขอเดินดูงานก่อน") return beat === "concert"
    ? "เพื่อนที่ทักกันตรงทางเข้ายิ้มให้จากอีกฝั่งของห้องอย่างเป็นกันเอง"
    : "ก่อนกลับ คุณยิ้มทักทายเพื่อน ๆ รอบห้องในจังหวะที่สบายใจ";
  if (!state.story.greeting) return null;
  const personLabel = person.endsWith("ในจินตนาการ") ? person : `${person}ในจินตนาการ`;
  if (beat === "concert") return `${person}ที่คุณนึกถึงในจินตนาการชวนฟังเพลง: “เพลงนี้ชอบเหมือนกันเหรอ?”`;
  if (state.story.greeting === "ยิ้มให้จากตรงนี้") return `ก่อนกลับ ${personLabel}ยิ้มตอบคุณจากอีกฝั่งของห้อง`;
  if (state.story.greeting === "โบกมือทักทาย") return `ก่อนกลับ คุณกับ${personLabel}โบกมือให้กันอีกครั้ง`;
  return `ก่อนกลับ ${personLabel}ขอบคุณสำหรับบทสนทนาที่คุณเดินเข้าไปเริ่ม`;
}
export function partnerCallback(state:DreamState):string|null {
  const cooperation=deriveRelationship(state).cooperation;
  if (cooperation === "cheering") return "คุณนึกถึงเสียงเชียร์จากข้างสนามที่ช่วยให้ทุกคนยิ้มได้";
  if (cooperation === "imagined") return "คุณนึกถึงภารกิจที่ทำกับเพื่อนในเรื่องสมมติ";
  if (cooperation === "old_friend" || cooperation === "new_friend") return `คุณนึกถึงภารกิจที่ทำกับ${cooperation === "old_friend" ? "เพื่อนเก่า" : "เพื่อนใหม่"}ในคืนนี้`;
  return null;
}
export function eligible(question:Question, state:DreamState) { return question.conditional !== "artist" || Boolean(state.planning.artists?.[0]); }
/** Provisional main-path classification; skipped optional questions are absent, not inferred answers. */
const essentialQuestionIds = new Set(["period","days","venue","area","transport_needs","theme","dress","food","drinks","catering","energy","genres","performance","budget_comfort","budget_max","attendance","conditions"]);
export function questionImportance(question:Question):"essential"|"optional" { return essentialQuestionIds.has(question.id) ? "essential" : "optional"; }
export function hasActiveAnswer(question:Question,state:DreamState):boolean {
  if (!(question.id in state.planning)) return false;
  const values=state.planning[question.id];
  if (!values.length) return true;
  if (question.id === "dress" && values.includes("เสื้อช็อป")) return false;
  if (question.options && values.some(value=>!question.options!.includes(value))) return false;
  return true;
}
export const activeQuestions:Question[] = questions.filter((item)=>!item.retired);
export function displaySceneOf(question:Question):number {
  return question.id === "venue" ? 2 : question.scene;
}
export function nextQuestion(scene:number,state:DreamState,skipped:ReadonlySet<string>):Question|undefined {
  return questions.find(item=>item.scene===scene && !item.retired && item.id !== "suggestions" && eligible(item,state) && !hasActiveAnswer(item,state) && !skipped.has(item.id));
}
export function nextDisplayQuestion(scene:number,state:DreamState,skipped:ReadonlySet<string>):Question|undefined {
  return questions.find(item=>displaySceneOf(item)===scene && !item.retired && item.id !== "suggestions" && eligible(item,state) && !hasActiveAnswer(item,state) && !skipped.has(item.id));
}
/** An explicit skip has no selected value; artist changes invalidate dependent pricing. */
export function skipOptionalQuestion(state:DreamState,id:string):DreamState|null {
  const question=questions.find(item=>item.id===id);
  if (!question || questionImportance(question)!=="optional" || !eligible(question,state)) return null;
  const planning={...state.planning,[id]:[]};
  if (id === "artists") delete planning.artist_premium;
  return {...state,planning};
}
/** A replay's ticket activity is independent of saved planning answers. */
export function replayQuestion(scene:number, energyDone:boolean):Question|undefined {
  return scene === 4 && !energyDone ? questions.find(question=>question.id === "energy") : undefined;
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
  transport_needs:["ไม่มีเพิ่มเติม"], genres:["ไม่เจาะจง"], extras:["ไม่ต้องการจ่ายเพิ่ม"], energy:["นั่งพัก"],
};
export function toggleSelection(question:Question, selected:readonly string[], option:string):string[] {
  if (question.type === "single") return [option];
  if (selected.includes(option)) return selected.filter(value=>value!==option);
  const exclusive=exclusiveOptions[question.id] ?? [];
  if (exclusive.includes(option)) return [option];
  const rest=selected.filter(value=>!exclusive.includes(value));
  return rest.length < (question.max ?? Infinity) ? [...rest,option] : rest;
}
export function budgetValid(comfortable:string | undefined, maximum:string | undefined) { if (["unsure","decline"].includes(comfortable ?? "") || ["unsure","decline"].includes(maximum ?? "") || !comfortable || !maximum) return true; return parseInt(maximum,10) >= parseInt(comfortable,10); }
export function answerQuestion(state:DreamState, question:Question, answer:string[]):DreamState|null {
  if (hasActiveAnswer(question,state) || !eligible(question,state)) return null;
  const values = answer.map(x=>x.trim().replace(/\s+/gu," ")).filter(Boolean);
  if (new Set(values.map(value=>value.normalize("NFC").toLocaleLowerCase())).size !== values.length) return null;
  if (question.type === "text" && question.id !== "artists" && values.length > 1) return null;
  if (question.type === "text" && values.some(value => value.length > (question.id === "theme" || question.id === "dress" ? 120 : 300))) return null;
  if ((!question.optional && !values.length) || (question.type === "single" && values.length !== 1) || (question.max && values.length > question.max)) return null;
  if (question.id === "dress" && values.includes("เสื้อช็อป")) return null;
  if (question.options && values.some(x=>!question.options!.includes(x))) return null;
  if (values.length > 1 && values.some(value=>(exclusiveOptions[question.id] ?? []).includes(value))) return null;
  if (question.id === "energy" && values.includes("นั่งพัก") && values.length > 1) return null;
  if (question.id === "artists" && values.length > 3) return null;
  if (question.id === "budget_max" && !budgetValid(state.planning.budget_comfort?.[0], values[0])) return null;
  return { ...state, planning:{...state.planning,[question.id]:values} };
}
/** Generates a positive 31-bit per-playthrough seed (replaces hardcoded 66 for fresh runs). */
export function generatePlaythroughSeed(previousSeed?: number): number {
  let next = 0;
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    next = (buf[0] & 0x7fffffff) || 1;
  } else {
    next = (Math.floor(Math.random() * 0x7ffffffe) + 1) & 0x7fffffff;
  }
  if (previousSeed !== undefined && next === previousSeed) {
    next = ((next + 1) & 0x7fffffff) || 1;
  }
  return next;
}
export function seededOrder(seed:number):number[] { let x=seed>>>0; const values=[0,1,2,3,4]; for(let i=values.length-1;i>0;i--){x=(1664525*x+1013904223)>>>0;const j=x%(i+1); [values[i],values[j]]=[values[j],values[i]];} return values; }
export const dimensions = ["social","adventure","music","foodie","chill","teamwork","creativity","sentimental"] as const;
export type Dimension = typeof dimensions[number];
export type BehaviorScores = Record<Dimension,number>;
const behaviorCues:Record<Dimension,RegExp> = {social:/เพื่อน|คุย|ทัก|ร่วมโต๊ะ|คนที่เคย/,adventure:/สำรวจ|เกม|ภารกิจ|ปริศนา/,music:/เพลง|ดนตรี|คาราโอเกะ|ร้อง/,foodie:/อาหาร|ขนม|ชิม/,chill:/พัก|เงียบ|เชียร์|ชม/,teamwork:/ทีม|ช่วย|ร่วม|ข้ามสาขา/,creativity:/ภาพ|โฟโต้|ถ่าย|สร้าง/,sentimental:/ความทรงจำ|ภาพเก่า|เพื่อนเก่า/};
function fictionalActions(state:DreamState):string[] { return [...state.story.moments,...Object.values(state.story.zoneActions)]; }
/** Provisional, transparent rules; never use financial, dietary, travel, identity or attendance answers. */
export function scoreBehavior(state:DreamState):BehaviorScores {
  const scores:BehaviorScores = {social:0,adventure:0,music:0,foodie:0,chill:0,teamwork:0,creativity:0,sentimental:0};
  for (const value of fictionalActions(state)) for (const dimension of dimensions) if(behaviorCues[dimension].test(value)) scores[dimension]++;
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
export type AggregateAnswer = {kind:"single"; value:string}|{kind:"multi"; values:string[]}|{kind:"ranked"; values:string[]}|{kind:"text"; value:string}|{kind:"numeric"; value:number}|{kind:"band"; value:string}|{kind:"no-preference"|"uncertain"|"declined"|"none"|"uncertain-or-declined"; value:string}|{kind:"skipped"|"not-applicable"};
/** Decode legacy states only; this does not make retired options active or aggregate them. */
export function legacyAnswerState(value:string):"uncertain"|"uncertain-or-declined"|"declined"|null {
  if (value === "unsure") return "uncertain-or-declined";
  if (value === "ยังไม่แน่ใจ" || value === "ไม่แน่ใจ") return "uncertain";
  if (value === "ไม่สะดวกตอบ" || value === "decline") return "declined";
  return null;
}
/** Local-only projection: raw free text needs review before any future sharing or aggregation. */
export function planningSnapshot(state:DreamState):Record<string,AggregateAnswer> {
  const snapshot:Record<string,AggregateAnswer> = {};
  for (const question of questions) {
    const values=state.planning[question.id];
    if (!eligible(question,state)) {
      if (question.conditional === "artist" && "artists" in state.planning) snapshot[question.id]={kind:"not-applicable"};
      continue;
    }
    if (!values) continue;
    if (!values.length) { snapshot[question.id]={kind:"skipped"}; continue; }
    // Retired option values are retained in legacy state but never projected as active votes.
    if (question.id === "dress") {
      if (values.includes("เสื้อช็อป")) continue;
      snapshot[question.id] = (dressCodeSuggestions as readonly string[]).includes(values[0])
        ? { kind: "single", value: values[0] }
        : { kind: "text", value: values[0] };
      continue;
    }
    if (question.options && values.some(value=>!question.options!.includes(value))) continue;
    if (values.length === 1) {
      const value = values[0];
      if (value === "ไม่เจาะจง") { snapshot[question.id]={kind:"no-preference",value}; continue; }
      if (["ยังไม่แน่ใจ"].includes(value)) { snapshot[question.id]={kind:"uncertain",value}; continue; }
      if (value === "ไม่สะดวกตอบ" || value === "decline") { snapshot[question.id]={kind:"declined",value}; continue; }
      if (value === "unsure") { snapshot[question.id]={kind:"uncertain-or-declined",value}; continue; }
      if (["ไม่มี","ไม่มีเพิ่มเติม","ไม่ต้องการจ่ายเพิ่ม","ไม่มีคอนเสิร์ต"].includes(value)) { snapshot[question.id]={kind:"none",value}; continue; }
    }
    if (question.id === "artists") snapshot[question.id]={kind:"ranked",values:[...values]};
    else if (question.id === "budget_comfort" || question.id === "budget_max") snapshot[question.id]={kind:"band",value:values[0]};
    else if (question.type === "text") snapshot[question.id]={kind:"text",value:values[0]};
    else if (question.type === "multi") snapshot[question.id]={kind:"multi",values:[...values]};
    else snapshot[question.id]={kind:"single",value:values[0]};
  }
  return snapshot;
}
/** Fictional friendships are derived from visited places and current in-story actions. */
export type ZoneFriend = {id:"pim"|"khao"|"note"|"ton"|"mek"|"prae"; name:string; zone:string; role:string; sharedAction:string; quietAction:string};
export type FriendStatus = "unmet"|"met"|"shared"|"quiet";
export const zoneFriends:readonly ZoneFriend[] = [
  {id:"pim",name:"พิม",zone:"Photobooth",role:"เพื่อนช่างภาพ",sharedAction:"ถ่ายภาพกับเพื่อน",quietAction:"ชมภาพก่อน"},
  {id:"khao",name:"ข้าว",zone:"Food Zone",role:"เพื่อนรักของอร่อย",sharedAction:"แบ่งขนมกับเพื่อน",quietAction:"ดูเมนูก่อน"},
  {id:"note",name:"โน้ต",zone:"Karaoke",role:"เพื่อนรักเสียงเพลง",sharedAction:"ร้องเพลงกับเพื่อน",quietAction:"นั่งฟังเพลง"},
  {id:"ton",name:"ต้น",zone:"Game Zone",role:"เพื่อนชอบต่อโปรเจกต์",sharedAction:"ช่วยต่อสะพาน",quietAction:"เชียร์ทีม"},
  {id:"mek",name:"เมฆ",zone:"Chill Zone",role:"เพื่อนชอบมุมสงบ",sharedAction:"คุยเบา ๆ กับเพื่อน",quietAction:"นั่งพักเงียบ ๆ"},
  {id:"prae",name:"แพร",zone:"Dance Floor",role:"เพื่อนชอบเต้น",sharedAction:"เต้นกับเพื่อน",quietAction:"ฟังเพลงอยู่ข้าง ๆ"},
];
const concertFriendChoices:Partial<Record<ZoneFriend["id"],readonly string[]>>={pim:["ชวนเพื่อนถ่ายภาพ","ดูแสงไฟสักครู่","เดินไปหาที่นั่ง"],note:["ไปฟังกับเพื่อน","ฟังจากที่นั่ง","พักก่อน","ลองเดาด้วยกัน","รอฟังเฉย ๆ","ชวนเพื่อนคุย"],mek:["ไปนั่งกับเพื่อน","ฟังเพลงต่อ","ขอพักเงียบ ๆ"],khao:["แบ่งขนมระหว่างฟังเพลง","ชวนข้าวคุยเรื่องเพลง","นั่งพักฟังเพลง"],ton:["ช่วยต้นดูภาพสะพาน","ชวนต้นเดาเพลง","พักดูเวทีเงียบ ๆ"],prae:["ลองท่าเต้นกับแพร","ชวนแพรฟังเพลง","นั่งฟังใกล้ฟลอร์"]};
export function deriveFriendships(state:DreamState):Array<ZoneFriend & {status:FriendStatus;concertFollowup:boolean}> {
  return zoneFriends.map(friend=>{const action=state.story.zoneActions[friend.zone]; const status:FriendStatus=action === friend.sharedAction ? "shared" : action === friend.quietAction ? "quiet" : state.story.visitedZones.includes(friend.zone) ? "met" : "unmet"; const concertFollowup=(status === "shared" || status === "quiet") && Boolean(concertFriendChoices[friend.id]?.includes(state.story.encounterChoices[5] ?? "")); return {...friend,status,concertFollowup};});
}
export type StoryRelationship = {friendId:ZoneFriend["id"]; kind:"friendship"|"romance"|"quiet"};
export function activeStoryRelationship(state:DreamState):(StoryRelationship & {name:string})|null {
  const selected=state.story.relationship;
  const friend=selected && deriveFriendships(state).find(item=>item.id === selected.friendId && (item.status === "shared" || item.status === "quiet"));
  return selected && friend ? {...selected,name:friend.name} : null;
}
export function relationshipOptions(state:DreamState):Array<{kind:StoryRelationship["kind"];label:string}> {
  if (!deriveFriendships(state).some(friend=>friend.status === "shared" || friend.status === "quiet")) return [];
  return [{kind:"friendship",label:"ชวนคุยกันแบบเพื่อน"},{kind:"romance",label:"ลองทำความรู้จักแบบพิเศษ"},{kind:"quiet",label:"อยู่เป็นเพื่อนกันเงียบ ๆ"}];
}
export function chooseRelationship(state:DreamState,friendId:ZoneFriend["id"],kind:StoryRelationship["kind"]):DreamState {
  if (!relationshipOptions(state).some(option=>option.kind === kind) || !deriveFriendships(state).some(friend=>friend.id === friendId && (friend.status === "shared" || friend.status === "quiet"))) return state;
  const current=state.story.relationship;
  if (current?.friendId === friendId && current.kind === kind) return state;
  return {...state,story:{...withoutMission(state.story),relationship:{friendId,kind}}};
}
export type MissionMemory = {friend:string|null; relationship:StoryRelationship["kind"]|null; participation:"collaborated"|"supported"; text:string};
/** A completed fictional encounter, separate from optional planning preferences. */
export function deriveMission(state:DreamState):MissionMemory|null {
  const choice=state.story.encounterChoices[6];
  if (!choice) return null;
  const relationship=activeStoryRelationship(state);
  const teamChoices=["ช่วยทีมต่างสาขา","ช่วยเพื่อนเก่า","ขอเชียร์อยู่ข้าง ๆ"];
  const contextualTeam=state.story.encounterIds[6] === "team" && state.story.zoneActions["Game Zone"] === "ช่วยต่อสะพาน" && teamChoices.includes(choice);
  const friend=relationship?.name ?? (contextualTeam ? "ต้น" : null);
  const participation=/เชียร์|พัก|เงียบ|ฟัง|ดู/.test(choice) ? "supported" : "collaborated";
  const text=participation === "supported"
    ? `${friend ? `${friend}ยิ้มให้จากโต๊ะภารกิจ ` : "เพื่อน ๆ ยิ้มให้จากโต๊ะภารกิจ "}คุณช่วยเป็นกำลังใจในจังหวะที่สบายใจ`
    : `${friend ? `${friend}นึกถึงช่วงเวลาที่ได้ร่วมกัน ` : "เพื่อน ๆ นึกถึงช่วงเวลาที่ได้ร่วมกัน "}และเก็บไว้เป็นความทรงจำของคืนนี้`;
  return {friend,relationship:relationship?.kind ?? null,participation,text};
}
export type FriendArc = {friendId:ZoneFriend["id"]; followedUp:boolean; mission:"independent"|"collaborated"|"supported"; resolution:string};
/** A bounded arc projects only events that actually happened in this fictional run. */
export function deriveFriendArc(state:DreamState,id:ZoneFriend["id"]):FriendArc|null {
  const friend=deriveFriendships(state).find(item=>item.id===id);
  if (!friend || (friend.status !== "shared" && friend.status !== "quiet")) return null;
  const selected=activeStoryRelationship(state);
  const missionMemory=deriveMission(state);
  const mission=missionMemory?.friend === friend.name ? missionMemory.participation : "independent";
  const endings:Record<ZoneFriend["id"],{shared:string;quiet:string}>={
    pim:{shared:"พิมเก็บภาพที่ถ่ายด้วยกันไว้ แล้วโบกมือลาจากโฟโต้บูธ",quiet:"พิมเก็บกล้องไว้ข้างตัว และยิ้มลาโดยไม่เร่งให้คุณถ่ายภาพ"},
    khao:{shared:"ข้าวขอบคุณที่แบ่งขนมกัน ก่อนเก็บจานชิ้นสุดท้าย",quiet:"ข้าวพับเมนูเก็บไว้ เผื่อกลับมาดูกันอีกในเรื่องสมมติ"},
    note:{shared:"โน้ตฮัมท่อนที่ร้องด้วยกันเบา ๆ ก่อนบอกลา",quiet:"โน้ตยิ้มลาและบอกว่ามุมฟังเพลงยังอยู่ตรงนั้น"},
    ton:{shared:"ต้นเก็บสะพานกระดาษที่ช่วยกันต่อไว้อย่างระวัง",quiet:"ต้นยกนิ้วขอบคุณสำหรับกำลังใจข้างสนาม"},
    mek:{shared:"เมฆขอบคุณสำหรับบทสนทนาเบา ๆ ที่มุมพัก",quiet:"เมฆยิ้มลาในความเงียบที่สบายใจ"},
    prae:{shared:"แพรโบกมือลาพร้อมท่าเต้นที่คิดด้วยกัน",quiet:"แพรโบกมือจากข้างฟลอร์ โดยไม่เร่งให้คุณเต้น"},
  };
  const base=endings[id][friend.status];
  const concertConsequence=friend.concertFollowup ? deriveEncounterConsequence(state,5) : null;
  const follow=concertConsequence ? ` ${concertConsequence.text}` : "";
  const together=selected?.friendId === id && selected.kind === "romance" ? " ทั้งคู่ตกลงค่อย ๆ ทำความรู้จักกันต่อในเรื่องสมมติ" : selected?.friendId === id && selected.kind === "friendship" ? " ทั้งคู่เก็บคืนนี้ไว้เป็นเรื่องของเพื่อน" : "";
  return {friendId:id,followedUp:friend.concertFollowup,mission,resolution:base+follow+together};
}
export type FictionalRelationship = {connection:"none"|"friend"|"new_friend"|"imagined"|"independent"; greeted:boolean; cooperation:"none"|"old_friend"|"new_friend"|"imagined"|"random"|"cheering"};
export function deriveRelationship(state:DreamState):FictionalRelationship {
  const choice=state.story.encounter;
  const connection=choice === "อาหารก่อนเลย" || choice === "ยิ้มทักทายแล้วขอเดินดูงานก่อน" ? "independent" : choice === "เพื่อนใหม่" || choice === "เข้าไปทำความรู้จักเพื่อนใหม่" ? "new_friend" : choice === "คนที่เคยแอบชอบในจินตนาการ" || choice === "เดินไปหาคนพิเศษที่อยากเจอ" ? "imagined" : choice ? "friend" : "none";
  const choice6=state.story.encounterChoices[6];
  const partners:Record<string,FictionalRelationship["cooperation"]> = {"ร่วมกับเพื่อนเก่า":"old_friend","ช่วยเพื่อนเก่า":"old_friend","ร่วมกับเพื่อนใหม่":"new_friend","ขอเชียร์อยู่ข้าง ๆ":"cheering","ส่งกำลังใจให้ทีม":"cheering","พักดูอยู่ข้าง ๆ":"cheering","นั่งดูเงียบ ๆ":"cheering"};
  const cooperation=choice6 ? partners[choice6] ?? (activeStoryRelationship(state)?.kind === "romance" ? "imagined" : "none") : "none";
  return {connection,greeted:Boolean(state.story.greeting || (choice && ["เดินเข้าไปหาแก๊งเพื่อนเก่า","เข้าไปทำความรู้จักเพื่อนใหม่","เดินไปหาคนพิเศษที่อยากเจอ","เดินสุ่มไปแจมสักกลุ่ม","ยิ้มทักทายแล้วขอเดินดูงานก่อน"].includes(choice))),cooperation};
}
/** Future aggregates require genuine consenting respondents; no actual counts are produced here. */
export type DreamPartyBoard = { questionId:string; respondentCount:number; optionCounts:Record<string,number>; rankedScores?:Record<string,number> };
export type FutureResult = { scoring:ScoringV21Result | ScoringV22Result | ScoringV23Result | ScoringV24Result | ScoringV25Result | ScoringV26Result | ScoringV27Result; personality:BehaviorScores; personaCard:{ signals:BehaviorScores; primary:Dimension|null; secondary:Dimension|null; persona:import("./persona-catalog").Persona|null; personaId:PersonaId|null; secondaryPersonas:PersonaScore[]; personaScores:PersonaScore[]; evidence:string[] }; dreamPartyPoster:{ theme:string|null; dress:string|null }; nightRecap:{ moments:string[]; visitedZones:string[]; zoneActions:Record<string,string>; relationship:FictionalRelationship }; achievements:{ id:string; eligible:boolean }[] };
export function deriveResult(state:DreamState, seed = 66, authoritativeScoring?: ScoringV21Result | ScoringV22Result | ScoringV23Result | ScoringV24Result | ScoringV25Result | ScoringV26Result | ScoringV27Result | null):FutureResult {
  const scores=scoreBehavior(state);
  const ordered=[...dimensions].sort((a,b)=>scores[b]-scores[a] || dimensions.indexOf(a)-dimensions.indexOf(b));
  const nonzero=ordered.filter(key=>scores[key]>0);
  const scoring=authoritativeScoring ?? evaluatePersonalityV27(state,activeStoryRelationship(state)?.kind ?? null,seed);
  const leading=scoring.selectedPersonaId ? scoring.personaScores.find(item=>item.id === scoring.selectedPersonaId) : undefined;
  const secondaryPersonas=scoring.secondaryPersonaIds.map(id=>scoring.personaScores.find(item=>item.id === id)!).filter(Boolean);
  return { scoring, personality:scores, personaCard:{signals:{...scores},primary:nonzero[0] ?? null,secondary:nonzero[1] ?? null,persona:personas.find(item=>item.id===leading?.id)?.name ?? null,personaId:leading?.id ?? null,secondaryPersonas,personaScores:scoring.personaScores,evidence:leading ? [...new Set(leading.evidence)].slice(0,4) : []}, dreamPartyPoster:{theme:state.planning.theme?.[0] ?? null,dress:state.planning.dress?.[0] ?? null}, nightRecap:{moments:[...state.story.moments],visitedZones:[...state.story.visitedZones],zoneActions:{...state.story.zoneActions},relationship:deriveRelationship(state)}, achievements:[
    {id:"imagined_evening",eligible:state.story.moments.length>0},
    {id:"shared_moment",eligible:[...state.story.moments,...Object.values(state.story.zoneActions)].some(moment=>/เพื่อน|ร่วม/.test(moment))},
    {id:"photo_visit",eligible:state.story.visitedZones.includes("Photobooth")},
    {id:"explorer",eligible:state.story.visitedZones.length>=3},
    {id:"team_activity",eligible:state.story.zoneActions["Game Zone"] === "ช่วยต่อสะพาน"},
    {id:"quiet_break",eligible:state.story.zoneActions["Chill Zone"] === "นั่งพักเงียบ ๆ"},
    {id:"shared_snack",eligible:state.story.zoneActions["Food Zone"] === "แบ่งขนมกับเพื่อน"},
    {id:"music_listener",eligible:state.story.zoneActions.Karaoke === "นั่งฟังเพลง"},
    {id:"karaoke_song",eligible:state.story.zoneActions.Karaoke === "ร้องเพลงกับเพื่อน"},
    {id:"paper_bridge",eligible:state.story.zoneActions["Game Zone"] === "ช่วยต่อสะพาน"},
    {id:"dance_together",eligible:state.story.zoneActions["Dance Floor"] === "เต้นกับเพื่อน"},
    {id:"quiet_corner",eligible:state.story.zoneActions["Chill Zone"] === "นั่งพักเงียบ ๆ"},
  ] };
}
export type Encounter = { id:string; scene:number; prompt:string; choices:readonly string[] };
export const encounters:readonly Encounter[] = [
  {id:"ride",scene:1,prompt:"เพื่อนถามว่า ‘แกไปยังไงอะ ขอไปด้วยได้ไหม’",choices:["ชวนไปด้วยกัน","นัดเจอกันที่งาน"]},
  {id:"map",scene:1,prompt:"เพื่อน C ส่งแผนที่มา แต่หมุดแรกตกอยู่กลางแม่น้ำ",choices:["ช่วยดูเส้นทางใหม่","รอหมุดที่ถูกต้อง","นัดเจอกันใกล้รถไฟฟ้า"]},
  {id:"shuttle",scene:1,prompt:"มีที่ว่างในรถอีกหนึ่งที่ เพื่อน ๆ กำลังแบ่งที่นั่งกัน",choices:["ชวนเพื่อนนั่งด้วย","เลือกที่นั่งเงียบ ๆ","เจอกันที่งาน"]},
  {id:"rain",scene:1,prompt:"พยากรณ์อากาศในจินตนาการบอกว่าอาจมีฝน",choices:["ชวนเพื่อนเตรียมร่ม","ตรวจเส้นทางในร่ม","รอดูใกล้วัน"]},
  {id:"entrance",scene:2,prompt:"เพื่อนเก่าโบกมือจากโต๊ะริมเวที ฝั่งตรงข้ามมีคนคุ้นตา ส่วนกลุ่มข้าง ๆ ก็ขยับเก้าอี้ให้คุณพอดี",choices:["เดินเข้าไปหาแก๊งเพื่อนเก่า","เข้าไปทำความรู้จักเพื่อนใหม่","เดินไปหาคนพิเศษที่อยากเจอ","เดินสุ่มไปแจมสักกลุ่ม","ยิ้มทักทายแล้วขอเดินดูงานก่อน"]},
  {id:"seat",scene:3,prompt:"เพื่อนใหม่ถามว่า ‘ตรงนี้มีคนนั่งไหม?’",choices:["ชวนมานั่งด้วยกัน","ยิ้มและชี้ที่นั่ง","ขอพักเงียบ ๆ ก่อน"]},
  {id:"dessert",scene:3,prompt:"เพื่อน B พบขนมหน้าตาคล้ายชิ้นงานโปรเจกต์",choices:["ชวนเพื่อนลองชิม","ถ่ายภาพขนม","เลือกของว่างอย่างอื่น"]},
  {id:"menu",scene:3,prompt:"เพื่อน C ช่วยอ่านป้ายส่วนผสมให้ทุกคน",choices:["ช่วยดูเมนูด้วย","ขอบคุณและเลือกอาหาร","พักรอที่โต๊ะ"]},
  {id:"table",scene:3,prompt:"โต๊ะหนึ่งกำลังสลับที่นั่งเพื่อคุยข้ามสาขา",choices:["ร่วมโต๊ะด้วย","คุยกับเพื่อนเดิม","เลือกมุมเงียบ"]},
  {id:"photo",scene:4,prompt:"คุณพบโฟโต้บูธในจินตนาการ",choices:["ถ่ายภาพกับเพื่อน","ขอชมก่อน","แวะโซนอื่น"]},
  {id:"karaoke",scene:4,prompt:"คาราโอเกะเปิดเพลงที่ทุกคนจำท่อนได้คนละท่อน",choices:["ร้องกับเพื่อน","ช่วยเลือกเพลง","ฟังอยู่ข้าง ๆ"]},
  {id:"game",scene:4,prompt:"เกมต่อสะพานกระดาษกำลังเริ่ม แต่คู่มือกลับด้าน",choices:["ช่วยต่อสะพาน","อ่านคู่มือให้เพื่อน","เชียร์อยู่ข้าง ๆ"]},
  {id:"quiet",scene:4,prompt:"คุณพบมุมพักที่ได้ยินเสียงเพลงแผ่ว ๆ",choices:["ชวนเพื่อนมาพัก","นั่งพักสักครู่","สำรวจต่อ"]},
  {id:"snack_concert",scene:5,prompt:"ข้าวถือขนมชิ้นเล็กที่เหลือจาก Food Zone มาดูเพลงข้างเวที",choices:["แบ่งขนมระหว่างฟังเพลง","ชวนข้าวคุยเรื่องเพลง","นั่งพักฟังเพลง"]},
  {id:"draft_concert",scene:5,prompt:"ต้นนำภาพสะพานกระดาษมาอวดข้างเวที แต่ภาพถ่ายกลับหัว",choices:["ช่วยต้นดูภาพสะพาน","ชวนต้นเดาเพลง","พักดูเวทีเงียบ ๆ"]},
  {id:"dance_concert",scene:5,prompt:"แพรจำท่าเต้นที่ฟลอร์ได้และยิ้มให้เมื่อเพลงเริ่ม",choices:["ลองท่าเต้นกับแพร","ชวนแพรฟังเพลง","นั่งฟังใกล้ฟลอร์"]},
  {id:"song",scene:5,prompt:"เสียงเพลงดังขึ้น เพื่อน A ถามว่าอยากฟังใกล้เวทีไหม",choices:["ไปฟังกับเพื่อน","ฟังจากที่นั่ง","พักก่อน"]},
  {id:"band",scene:5,prompt:"เพื่อน B เดาว่าวงสมมติจะเล่นเพลงอะไรเป็นเพลงแรก",choices:["ลองเดาด้วยกัน","รอฟังเฉย ๆ","ชวนเพื่อนคุย"]},
  {id:"volume",scene:5,prompt:"เพื่อน C พบมุมที่คุยกันได้โดยไม่ต้องตะโกน",choices:["ไปนั่งกับเพื่อน","ฟังเพลงต่อ","ขอพักเงียบ ๆ"]},
  {id:"lights",scene:5,prompt:"ไฟเวทีเปลี่ยนสีเหมือนวงจรที่เพิ่งต่อสำเร็จ",choices:["ชวนเพื่อนถ่ายภาพ","ดูแสงไฟสักครู่","เดินไปหาที่นั่ง"]},
  {id:"friend_mission",scene:6,prompt:"เพื่อนในเรื่องชวนคุณช่วยกันต่อชิ้นงานสำหรับโต๊ะความทรงจำ",choices:["ช่วยประกอบด้วยกัน","ช่วยอ่านแบบให้เพื่อน","ขอเชียร์อยู่ข้าง ๆ"]},
  {id:"romance_mission",scene:6,prompt:"เพื่อนในเรื่องชวนคุณช่วยจัดมุมดาวเล็ก ๆ ด้วยกัน คุณเลือกได้ตามสบาย",choices:["ช่วยจัดดาวด้วยกัน","คุยกันระหว่างช่วยทีม","ขอเชียร์อยู่ข้าง ๆ"]},
  {id:"partner",scene:6,prompt:"ถึงภารกิจร่วมกันแล้ว คุณอยากทำอย่างไร?",choices:["ร่วมกับเพื่อนเก่า","ร่วมกับเพื่อนใหม่","ขอเชียร์อยู่ข้าง ๆ"]},
  {id:"puzzle",scene:6,prompt:"ปริศนากระดาษมีคำใบ้ซ่อนอยู่ใต้โต๊ะ",choices:["ช่วยเพื่อนหาคำใบ้","ส่งกำลังใจให้ทีม","พักดูอยู่ข้าง ๆ"]},
  {id:"team",scene:6,prompt:"ทีมต่างสาขากำลังหาคนช่วยถือแบบร่าง",choices:["ช่วยทีมต่างสาขา","ช่วยเพื่อนเก่า","ขอเชียร์อยู่ข้าง ๆ"]},
  {id:"memory",scene:6,prompt:"ภาพเก่าสมัยเรียนปรากฏบนจอสมมติ",choices:["เล่าเรื่องกับเพื่อน","ฟังเรื่องของเพื่อน","นั่งดูเงียบ ๆ"]},
];
/** Four skippable encounter opportunities: core beats plus one seeded side event. */
export function shouldOfferEncounter(seed:number,scene:number):boolean {
  const sideScenes=[1,3,4] as const;
  return scene === 2 || scene === 5 || scene === 6 || scene === sideScenes[(seed >>> 0) % sideScenes.length];
}
export function chooseEncounters(seed:number,state?:DreamState):Encounter[] {
  let value=seed>>>0;
  return [1,2,3,4,5,6].map(scene=>{
    const choices=encounters.filter(item=>item.scene===scene && !["friend_mission","romance_mission","snack_concert","draft_concert","dance_concert"].includes(item.id));
    value=(1664525*value+1013904223)>>>0;
    if (scene===3 && state?.story.encounter === "อาหารก่อนเลย") return choices.find(item=>item.id === "dessert")!;
    if (scene===4 && state?.story.greeting === "ยิ้มให้จากตรงนี้") return choices.find(item=>item.id === "quiet")!;
    if (scene===3 && ["ชวนไปด้วยกัน","ชวนเพื่อนนั่งด้วย"].includes(state?.story.encounterChoices[1] ?? "")) return choices.find(item=>item.id === "table")!;
    if (scene===4 && state?.story.encounterChoices[3] === "ถ่ายภาพขนม") return choices.find(item=>item.id === "photo")!;
    if (scene===4 && state?.story.encounterChoices[3] === "ร่วมโต๊ะด้วย") return choices.find(item=>item.id === "game")!;
    if (scene===5 && ["ร้องกับเพื่อน","ช่วยเลือกเพลง"].includes(state?.story.encounterChoices[4] ?? "")) return choices.find(item=>item.id === "song")!;
    if (scene===5 && state?.story.encounterChoices[4] === "ถ่ายภาพกับเพื่อน") return choices.find(item=>item.id === "lights")!;
    if (scene===5 && state) {
      const follows:Record<string,string>={Photobooth:"lights",Karaoke:"song","Chill Zone":"volume","Food Zone":"snack_concert","Game Zone":"draft_concert","Dance Floor":"dance_concert"};
      const zone=state.story.visitedZones.find(key=>Boolean(state.story.zoneActions[key]) && Boolean(follows[key]));
      if (zone) {
        const followup=encounters.find(item=>item.id === follows[zone])!;
        const prompts:Record<string,string>={Photobooth:"พิมเห็นแสงไฟข้างเวทีและนึกถึงโฟโต้บูธที่คุณเพิ่งแวะ",Karaoke:"โน้ตชี้ไปทางเวทีเมื่อเพลงจากมุมคาราโอเกะดังขึ้น", "Chill Zone":"เมฆพบมุมข้างเวทีที่คุยกันได้โดยไม่ต้องตะโกน"};
        return prompts[zone] ? {...followup,prompt:prompts[zone]} : followup;
      }
    }
    const relationship=state && activeStoryRelationship(state);
    if (scene===6 && relationship?.kind === "romance") { const followed=deriveFriendships(state!).find(friend=>friend.id === relationship.friendId)?.concertFollowup; return {...encounters.find(item=>item.id === "romance_mission")!,prompt:`${relationship.name}ชวนคุณช่วยจัดมุมดาวเล็ก ๆ ด้วยกัน${followed ? " หลังจากที่พบกันข้างเวที" : ""} คุณเลือกได้ตามสบาย`}; }
    if (scene===6 && relationship?.kind === "friendship") { const followed=deriveFriendships(state!).find(friend=>friend.id === relationship.friendId)?.concertFollowup; return {...encounters.find(item=>item.id === "friend_mission")!,prompt:`${relationship.name}ชวนคุณช่วยกันต่อชิ้นงานสำหรับโต๊ะความทรงจำ${followed ? " หลังจากที่พบกันข้างเวที" : ""}`}; }
    if (scene===6 && state?.story.zoneActions["Chill Zone"] === "นั่งพักเงียบ ๆ") return choices.find(item=>item.id === "memory")!;
    if (scene===6 && state?.story.zoneActions["Game Zone"] === "ช่วยต่อสะพาน") return choices.find(item=>item.id === "team")!;
    if (scene===6 && state?.story.encounterChoices[5] === "ชวนเพื่อนถ่ายภาพ") return choices.find(item=>item.id === "memory")!;
    if (scene===6 && state?.story.encounterChoices[5] === "ไปฟังกับเพื่อน") return choices.find(item=>item.id === "partner")!;
    return choices[value % choices.length];
  });
}
/** Authored branch-and-merge continuation; only catalog choices enter story state. */
const encounterConsequences:Readonly<Record<string,string>> = {
  "ชวนไปด้วยกัน": "เพื่อนในเรื่องเก็บจุดนัดพบสมมติไว้สำหรับเดินทางด้วยกัน",
  "นัดเจอกันที่งาน": "จุดนัดพบในเรื่องย้ายไปอยู่ที่ป้ายทางเข้างาน",
  "ยังไม่แน่ใจ": "เพื่อนเว้นแผนเดินทางไว้ให้ตัดสินใจภายหลัง",
  "ช่วยดูเส้นทางใหม่": "หมุดที่ช่วยกันตรวจถูกนำกลับมาใช้ในแผนที่สมมติ",
  "รอหมุดที่ถูกต้อง": "ทุกคนรอหมุดฉบับตรวจแล้วก่อนเดินทาง",
  "นัดเจอกันใกล้รถไฟฟ้า": "สถานีสมมติกลายเป็นจุดนัดพบของกลุ่ม",
  "ชวนเพื่อนนั่งด้วย": "ที่นั่งข้างกันถูกเผื่อไว้ในรถสมมติ",
  "เลือกที่นั่งเงียบ ๆ": "ที่นั่งริมหน้าต่างยังเป็นมุมสงบระหว่างทาง",
  "เจอกันที่งาน": "เพื่อนเก็บคำทักทายไว้เจอกันที่ทางเข้า",
  "ชวนเพื่อนเตรียมร่ม": "ร่มสำรองในเรื่องถูกเตรียมเผื่อเพื่อนอีกคัน",
  "ตรวจเส้นทางในร่ม": "ทางเดินในร่มถูกทำเครื่องหมายบนแผนที่สมมติ",
  "รอดูใกล้วัน": "แผนเรื่องอากาศยังเปิดไว้ให้ค่อยตัดสินใจ",
  "เดินเข้าไปหาแก๊งเพื่อนเก่า": "แก๊งเพื่อนเก่าโบกมือรับทันที ก่อนชวนไปดูป้ายซุ้มหน้างานด้วยกัน",
  "เข้าไปทำความรู้จักเพื่อนใหม่": "เพื่อนใหม่ยิ้มรับอย่างเป็นกันเอง แล้วชวนเดินเข้างานไปพร้อมกัน",
  "เดินไปหาคนพิเศษที่อยากเจอ": "คนพิเศษที่อยากเจอยิ้มตอบเบา ๆ ทำให้บรรยากาศหน้างานอบอุ่นขึ้นทันตา",
  "เดินสุ่มไปแจมสักกลุ่ม": "กลุ่มเพื่อนที่เดินไปแจมต้อนรับทันทีเหมือนรู้จักกันมานาน",
  "ยิ้มทักทายแล้วขอเดินดูงานก่อน": "เพื่อน ๆ พยักหน้ารับอย่างสบาย ๆ เปิดทางให้คุณเดินชมงานตามจังหวะของตัวเอง",
  "เพื่อนเก่า": "คุณยังมีโอกาสทักเพื่อนเก่าได้ตามจังหวะที่สบายใจ",
  "เพื่อนร่วมโปรเจกต์": "ป้ายโปรเจกต์กลับด้านทำให้คุณจำทีมเดิมได้",
  "คนที่เคยแอบชอบในจินตนาการ": "บทสนทนากับตัวละครสมมติยังเปิดไว้ตามจังหวะของคุณ",
  "เพื่อนใหม่": "ที่นั่งของเพื่อนใหม่ถูกเผื่อไว้ใกล้ทางเข้า",
  "อาหารก่อนเลย": "กลิ่นขนมกลายเป็นเบาะแสแรกพาคุณไปที่โต๊ะอาหาร",
  "ชวนมานั่งด้วยกัน": "โต๊ะสมมติมีที่ว่างให้เพื่อนเพิ่มอีกคน",
  "ยิ้มและชี้ที่นั่ง": "รอยยิ้มทำให้เพื่อนพบที่นั่งโดยไม่ต้องพูดมาก",
  "ขอพักเงียบ ๆ ก่อน": "มุมพักยังว่างไว้ให้คุณกลับมาได้เสมอ",
  "ชวนเพื่อนลองชิม": "ขนมหน้าตาเหมือนโปรเจกต์กลายเป็นเรื่องเล่าบนโต๊ะ",
  "ถ่ายภาพขนม": "ภาพขนมเป็นแรงบันดาลใจให้มองหาโฟโต้บูธ",
  "เลือกของว่างอย่างอื่น": "เมนูอื่นยังรอให้คุณเลือกตามสบาย",
  "ช่วยดูเมนูด้วย": "เพื่อนเก็บป้ายเมนูที่ช่วยกันดูไว้ใกล้โต๊ะ",
  "ขอบคุณและเลือกอาหาร": "คุณได้เวลาค่อย ๆ เลือกอาหารในจินตนาการ",
  "พักรอที่โต๊ะ": "เพื่อนนำเมนูมาวางไว้ใกล้มุมพัก",
  "ร่วมโต๊ะด้วย": "บทสนทนาข้ามสาขาพาคุณไปพบกิจกรรมร่วมกัน",
  "คุยกับเพื่อนเดิม": "เพื่อนเดิมยังรอฟังเรื่องที่คุยค้างไว้",
  "เลือกมุมเงียบ": "มุมเงียบกลายเป็นจุดพักที่คุณกลับมาได้",
  "ถ่ายภาพกับเพื่อน": "ภาพที่ชวนกันถ่ายทำให้คุณสังเกตแสงไฟข้างเวที",
  "ขอชมก่อน": "พร็อพยังรออยู่โดยไม่มีใครเร่งให้ถ่ายภาพ",
  "แวะโซนอื่น": "แผนที่ยังเปิดทางให้คุณสำรวจจุดอื่น",
  "ร้องกับเพื่อน": "ท่อนฮุกที่ร้องด้วยกันพาคุณไปฟังเพลงต่อ",
  "ช่วยเลือกเพลง": "เพลงที่ช่วยกันเลือกดังมาจากทางเวที",
  "ฟังอยู่ข้าง ๆ": "เพื่อนเว้นพื้นที่ข้างลำโพงให้ฟังได้สบาย",
  "ช่วยต่อสะพาน": "แบบสะพานที่ช่วยกันต่อถูกเก็บไว้สำหรับภารกิจ",
  "อ่านคู่มือให้เพื่อน": "ทีมวางคู่มือด้านที่ถูกต้องไว้ข้างแบบร่าง",
  "เชียร์อยู่ข้าง ๆ": "กำลังใจจากข้างสนามอยู่กับทีมต่อไป",
  "ชวนเพื่อนมาพัก": "เพื่อนจัดที่นั่งเพิ่มในมุมพักเงียบ ๆ",
  "นั่งพักสักครู่": "ช่วงพักทำให้คุณมีเวลาฟังเสียงเพลงจากไกล ๆ",
  "สำรวจต่อ": "แผนที่สมมติยังมีทางให้เดินเล่นต่อ",
  "แบ่งขนมระหว่างฟังเพลง": "ข้าวเก็บจานขนมไว้หลังแบ่งกันฟังท่อนฮุก",
  "ชวนข้าวคุยเรื่องเพลง": "บทสนทนาเรื่องเพลงยังติดอยู่ในความทรงจำของข้าว",
  "นั่งพักฟังเพลง": "ข้าวจำได้ว่าคุณเลือกมุมฟังเพลงสบาย ๆ",
  "ช่วยต้นดูภาพสะพาน": "ต้นเก็บภาพสะพานในด้านที่ถูกต้องสำหรับภารกิจ",
  "ชวนต้นเดาเพลง": "ต้นเก็บคำทายเพลงไว้ข้างภาพสะพาน",
  "พักดูเวทีเงียบ ๆ": "ต้นเว้นที่ให้คุณดูเวทีโดยไม่ต้องรีบ",
  "ลองท่าเต้นกับแพร": "แพรจำท่าเต้นท่อนสั้นที่ลองด้วยกันได้",
  "ชวนแพรฟังเพลง": "แพรจำเพลงที่ยืนฟังด้วยกันข้างฟลอร์ได้",
  "นั่งฟังใกล้ฟลอร์": "แพรเว้นพื้นที่ใกล้ฟลอร์ให้คุณพักฟัง",
  "ไปฟังกับเพื่อน": "เพลงข้างเวทีพาเพื่อนชวนคุณไปดูภารกิจต่อ",
  "ฟังจากที่นั่ง": "โน้ตจำมุมที่คุณเลือกฟังเพลงได้",
  "พักก่อน": "ที่นั่งพักยังว่างเมื่อเพลงจบ",
  "ลองเดาด้วยกัน": "คำทายเพลงถูกเก็บไว้รอเฉลย",
  "รอฟังเฉย ๆ": "ทุกคนเงียบลงเพื่อรอฟังเพลงแรก",
  "ชวนเพื่อนคุย": "บทสนทนายังต่อได้หลังเวทีเงียบลง",
  "ไปนั่งกับเพื่อน": "เพื่อนจำที่นั่งที่คุยกันได้โดยไม่ต้องตะโกน",
  "ฟังเพลงต่อ": "เพลงยังเป็นเพื่อนคุณอยู่จากมุมเดิม",
  "ขอพักเงียบ ๆ": "มุมเงียบยังเปิดให้กลับไปพักได้",
  "ชวนเพื่อนถ่ายภาพ": "ภาพแสงไฟข้างเวทีพาคุณไปดูโต๊ะความทรงจำ",
  "ดูแสงไฟสักครู่": "ภาพแสงไฟที่คุณมองยังอยู่ในความทรงจำ",
  "เดินไปหาที่นั่ง": "ที่นั่งริมทางยังว่างจนเพลงจบ",
  "ช่วยประกอบด้วยกัน": "ชิ้นงานบนโต๊ะความทรงจำมีส่วนที่คุณช่วยประกอบ",
  "ช่วยอ่านแบบให้เพื่อน": "แบบร่างที่คุณช่วยอ่านถูกวางไว้ถูกด้าน",
  "ขอเชียร์อยู่ข้าง ๆ": "ทีมเก็บกำลังใจจากคุณไว้โดยไม่เร่งให้ร่วมเล่น",
  "ช่วยจัดดาวด้วยกัน": "มุมดาวมีดวงที่คุณช่วยจัดไว้ด้วยกัน",
  "คุยกันระหว่างช่วยทีม": "บทสนทนาระหว่างช่วยทีมยังอยู่ในความทรงจำ",
  "ร่วมกับเพื่อนเก่า": "ทีมสมมติรวมเพื่อนเก่าที่คุณเลือกพบอีกครั้ง",
  "ร่วมกับเพื่อนใหม่": "เพื่อนใหม่เก็บที่ไว้ให้คุณร่วมโต๊ะภารกิจ",
  "ช่วยเพื่อนหาคำใบ้": "คำใบ้ที่คุณพบถูกนำไปวางข้างปริศนา",
  "ส่งกำลังใจให้ทีม": "ทีมได้รับกำลังใจแล้วค่อย ๆ เปิดซองคำใบ้",
  "พักดูอยู่ข้าง ๆ": "คุณมีที่พักดูภารกิจในจังหวะของตัวเอง",
  "ช่วยทีมต่างสาขา": "แบบร่างที่คุณช่วยถือพร้อมให้ทีมลองประกอบ",
  "ช่วยเพื่อนเก่า": "เพื่อนเก่าเก็บฐานที่คุณช่วยไว้บนโต๊ะ",
  "เล่าเรื่องกับเพื่อน": "เรื่องวันส่งโปรเจกต์ยังเรียกเสียงหัวเราะเบา ๆ",
  "ฟังเรื่องของเพื่อน": "เรื่องเครื่องพิมพ์เสียถูกเล่าต่อจนจบ",
  "นั่งดูเงียบ ๆ": "ภาพเก่ายังฉายให้คุณนั่งดูได้โดยไม่ต้องพูด"
};
const legacyEntranceChoices = ["เพื่อนเก่า","เพื่อนร่วมโปรเจกต์","คนที่เคยแอบชอบในจินตนาการ","เพื่อนใหม่","อาหารก่อนเลย"];
export function deriveEncounterConsequence(state:DreamState,scene:number):{text:string}|null {
  const choice=state.story.encounterChoices[scene];
  if (!choice || (!encounters.some(encounter=>encounter.scene === scene && encounter.choices.includes(choice)) && !(scene === 2 && legacyEntranceChoices.includes(choice)))) return null;
  const contextualQuiet:Record<string,string>={
    friend_mission:"เพื่อนเก็บที่นั่งข้างโต๊ะความทรงจำไว้ให้คุณเชียร์ทีม",
    romance_mission:"เพื่อนวางดาวดวงหนึ่งไว้ใกล้ที่นั่งของคุณโดยไม่เร่งให้ร่วมจัด",
    partner:"ทีมภารกิจรับกำลังใจของคุณจากข้างสนาม",
    team:"ต้นยกนิ้วตอบจากโต๊ะประกอบแบบร่าง",
  };
  const encounterId=state.story.encounterIds[scene];
  const text=(choice === "ขอเชียร์อยู่ข้าง ๆ" && encounterId ? contextualQuiet[encounterId] : undefined) ?? encounterConsequences[choice];
  return text ? {text} : null;
}
export function recordEncounter(state:DreamState, choice:string, scene:number, encounterId?:string):DreamState {
  const relationship=activeStoryRelationship(state);
  const concertZones:Record<string,string>={snack_concert:"Food Zone",draft_concert:"Game Zone",dance_concert:"Dance Floor"};
  const allowed=encounters.find(item=>item.scene === scene && (!encounterId || item.id === encounterId) && (item.choices.includes(choice) || (item.id === "entrance" && legacyEntranceChoices.includes(choice))) && (!concertZones[item.id] || Boolean(state.story.zoneActions[concertZones[item.id]])) && (item.id !== "friend_mission" || relationship?.kind === "friendship") && (item.id !== "romance_mission" || relationship?.kind === "romance"));
  if (scene in state.story.encounterChoices || !allowed) return state;
  return { ...state, story:{...state.story,encounter:scene === 2 ? choice : state.story.encounter,encounterChoices:{...state.story.encounterChoices,[scene]:choice},encounterIds:{...state.story.encounterIds,[scene]:allowed.id},moments:[...state.story.moments,choice]} };
}
export function recordScenario(state:DreamState, id:BehavioralScenarioId, choice:string):DreamState {
  const scenario=behavioralScenarios.find(item=>item.id === id);
  if (!scenario || !scenario.choices.includes(choice) || state.story.scenarioChoices?.[id]) return state;
  return {
    ...state,
    story:{
      ...state.story,
      scenarioChoices:{...(state.story.scenarioChoices ?? {}),[id]:choice},
      moments:[...state.story.moments,choice],
    },
  };
}
export function recordGreeting(state:DreamState, outfit:string, greeting:string):DreamState {
  const people=["เพื่อนเก่า","เพื่อนร่วมโปรเจกต์","คนที่เคยแอบชอบในจินตนาการ","เพื่อนใหม่"];
  const outfits=["casual","formal","gown"];
  const greetings=["โบกมือทักทาย","เดินเข้าไปคุย","ยิ้มให้จากตรงนี้"];
  if (state.story.greeting || !people.includes(state.story.encounter) || !outfits.includes(outfit) || !greetings.includes(greeting)) return state;
  return {...state,story:{...state.story,outfit,greeting,moments:[...state.story.moments,greeting]}};
}
