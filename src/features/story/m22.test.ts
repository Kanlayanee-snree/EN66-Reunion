import { expect, it } from "vitest";
import { zoneActions, activeQuestions, initialDream, nextQuestion, replayQuestion, deriveResult, questions, visitZone, type DreamState } from "./dream";
import { catalogVersion, validateAnswers } from "../contracts/catalog";
import { summarizeAnswers } from "../server/organizer-analytics";
import { evaluatePersonalityV23, evaluatePersonalityV24 } from "./persona-scoring-v2";

it("has one reversible ticket vote, separate from visits and historical zones", () => {
  expect(catalogVersion).toBe("en66-m22-23-v1");
  expect(activeQuestions).toHaveLength(23);
  const seen = visitZone(initialDream(),"Food Zone");
  expect(seen.planning).toEqual({});
  expect(nextQuestion(4,seen,new Set())?.id).toBe("energy");
  expect(replayQuestion(4,false)?.id).toBe("energy");
  expect(validateAnswers({energy:["ชิมอาหาร"]},"draft").success).toBe(true);
  for(const energy of [["ชิมอาหาร","ชิมอาหาร"],["เต้น","นั่งพัก"],["ภาพหมู่","เต้น","มินิเกม","ชิมอาหาร"]])
    expect(validateAnswers({energy},"draft").success).toBe(false);
  const rows = summarizeAnswers([{zones:["Food Zone"]},{energy:["ชิมอาหาร","ชิมอาหาร"]},{energy:[]}]);
  expect(rows.find(q=>q.id==="zones")).toMatchObject({retired:true,eligible:1,answered:1,notApplicable:2});
  expect(rows.find(q=>q.id==="energy")).toMatchObject({answered:1,skipped:1,missing:1,items:[{count:1,percentage:100}]});
});

function play(energy:string[],role:string,entrance:string,zoneActions:Record<string,string>={},closing:string[]=[]):DreamState{
  const s=initialDream();
  s.planning={energy,table_challenge:role?[role]:[],closing};
  s.story.zoneActions=zoneActions;
  s.story.visitedZones=Object.keys(zoneActions);
  if(entrance) s.story.encounterChoices[2]=entrance;
  return s;
}
const friends="เดินเข้าไปหาแก๊งเพื่อนเก่า", stranger="เข้าไปทำความรู้จักเพื่อนใหม่", special="เดินไปหาคนพิเศษที่อยากเจอ";
const score=(state:DreamState)=>evaluatePersonalityV24(state,null,66);
it("scores authored behavior only, deduplicates and requires explicit romance",()=>{
  expect(deriveResult(initialDream()).scoring.scoringVersion).toBe("v2.7");
  expect(evaluatePersonalityV24(initialDream(),null,66).scoringVersion).toBe("v2.4");
  expect(score(initialDream()).selectedPersonaId).toBeNull();
  const state=play(["พบเพื่อนใหม่"],"",stranger);
  const noisy={...state,planning:{...state.planning,energy:["พบเพื่อนใหม่","พบเพื่อนใหม่"],...Object.fromEntries(questions.filter(q=>!["energy","closing","table_challenge"].includes(q.id)).map(q=>[q.id,[q.options?.[0]??"แฟนซี"]]))}};
  expect(score(state)).toEqual(score(state));
  expect(score(noisy)).toEqual(score(state));
  expect(score(state).personaScores.find(p=>p.id==="romance")?.score).toBe(0);
  expect(score(play(["นั่งพัก"],"ขอนั่งดูชิล ๆ ดีกว่า",special)).selectedPersonaId).toBe("chill");
  expect(score(play([],"",stranger)).selectedPersonaId).toBe("social");
  expect(score(play([],"",friends)).selectedPersonaId).toBe("friendship");
});
it("supports 12 party roles with independent evidence",()=>{
  const profiles={
    foodie:play(["ชิมอาหาร"],"",friends,{"Food Zone":"แบ่งขนมกับเพื่อน"}),
    music:play(["คาราโอเกะ"],"",stranger,{Karaoke:"ร้องเพลงกับเพื่อน"},["ร้องเพลงด้วยกัน"]),
    social:play(["พบเพื่อนใหม่"],"",stranger),
    chill:play(["นั่งพัก"],"ขอนั่งดูชิล ๆ ดีกว่า",""),
    adventure:play(["เต้น"],"รีบขึ้นเวทีเลย","เดินสุ่มไปแจมสักกลุ่ม"),
    creativity:play([],"ช่วยคิดโชว์ให้ไม่เหมือนใคร","",{Photobooth:"ถ่ายภาพกับเพื่อน"}),
    friendship:play(["คุยกับเพื่อน"],"ขอเป็นกองเชียร์ตัวตึง",friends),
    romance:play([],"",special,{Photobooth:"ชมภาพก่อน"}),
    leadership:play(["ภารกิจร่วมกัน"],"รับหน้าที่จัดทีมและแบ่งงาน",""),
    sentimental:play(["วิดีโอความทรงจำ"],"",friends,{},["ถ่ายภาพหมู่"]),
    competitive:play(["มินิเกม"],"ขอวางแผนเอาชนะก่อน",""),
    wildcard:play(["ชิมอาหาร"],"ช่วยคิดโชว์ให้ไม่เหมือนใคร",stranger,{"Chill Zone":"นั่งพักเงียบ ๆ","Game Zone":"ช่วยต่อสะพาน"},["เต้นเพลงสุดท้าย"]),
  };
  for(const [id,state] of Object.entries(profiles)){
    const result=evaluatePersonalityV24(state,id==="romance"?"romance":null,66);
    expect(result.selectedPersonaId,id).toBe(id);
    expect(result.personaScores.find(p=>p.id===id)?.evidence.length).toBeGreaterThan(1);
  }
});

it("pairs 12,000 seeded nights on the shared menu and checks the expanded menu separately",()=>{
  let seed=20261214;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  const pick=<T,>(items:readonly T[])=>items[Math.floor(rand()*items.length)];
  const sample=(items:string[],n:number)=>{
    const pool=[...items];
    return Array.from({length:n},()=>pool.splice(Math.floor(rand()*pool.length),1)[0]);
  };
  const options=(id:string)=>questions.find(q=>q.id===id)!.options!;
  const totals:Record<string,number>[]=[{},{},{}];
  for(let i=0;i<12000;i++){
    const n=1+Math.floor(rand()*3);
    const tickets=rand()<0.1?["นั่งพัก"]:sample(options("energy").filter(x=>x!=="นั่งพัก"&&x!=="ชิมอาหาร"),n);
    const actions=Object.fromEntries(sample(options("zones"),i%7).map(z=>[z,pick(zoneActions[z])]));
    const state=play(tickets,pick(options("table_challenge")),pick([friends,stranger,special,"เดินสุ่มไปแจมสักกลุ่ม","ยิ้มทักทายแล้วขอเดินดูงานก่อน"]),actions,sample(options("closing"),1+Math.floor(rand()*3)));
    const old={...state,planning:{...state.planning,zones:sample(options("zones"),n),genres:sample(options("genres").slice(0,-1),n),theme:[pick(["คืนดาว","ย้อนวันเรียน","ธีมเอง"])],dress:[pick(["แฟนซี","ย้อนยุค","ตามสบาย"])],catering:[pick(options("catering"))],performance:[pick(options("performance"))]}};
    const expanded={...state,planning:{...state.planning,energy:tickets.map((value,j)=>value!=="นั่งพัก"&&j===0&&rand()<n/11?"ชิมอาหาร":value)}};
    const rel=i%7 && rand()<0.3?pick(["romance","friendship","quiet"] as const):null;
    const results=[evaluatePersonalityV23(old,rel,i),evaluatePersonalityV24(state,rel,i),evaluatePersonalityV24(expanded,rel,i)];
    results.forEach((r,k)=>{const id=r.selectedPersonaId??"none";totals[k][id]=(totals[k][id]??0)+1;});
  }
  console.log("M22 paired and expanded",JSON.stringify(totals));
  for(const counts of totals.slice(1)){
    expect(counts.none).toBeUndefined();
    expect(Object.keys(counts)).toHaveLength(12);
    expect(Math.max(...Object.values(counts))).toBeLessThan(4000);
  }
});

it("keeps retired fields readable but immutable on the write boundary",async()=>{
  const {retiredUnchanged}=await import("../contracts/catalog");
  expect(retiredUnchanged({zones:["Karaoke"]},{})).toBe(false);
  expect(retiredUnchanged({zones:["Karaoke"]},{zones:["Karaoke"]})).toBe(true);
  expect(retiredUnchanged({},{zones:["Karaoke"]})).toBe(false);
});

it("round trips a pre-challenge accepted response without manufacturing a role",()=>{
  const historical=Object.fromEntries(activeQuestions.filter(q=>q.id!=="table_challenge"&&!q.conditional&&!q.optional&&q.id!=="suggestions").map(q=>[q.id,[q.options?.[0]??"สมมติ"]]));
  expect(validateAnswers(historical,"final").success).toBe(false);
  const result=validateAnswers({...historical,partner:["เพื่อนเก่า"]},"accepted");
  expect(result.success).toBe(true);
  if(result.success) expect(result.state.planning.table_challenge).toBeUndefined();
});
