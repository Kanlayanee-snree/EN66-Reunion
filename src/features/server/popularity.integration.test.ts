import { describe,it,expect } from "vitest";
import { PrismaClient } from "@prisma/client";
import { createParticipant,issueSession,createDraft,saveDraft,finalize } from "./persistence";
import { queryPublicPopularity } from "./popularity";
import { questions } from "../story/dream";
import { initialAvatar } from "../avatar/config";
const url=process.env.EN66_M162_STATS_DATABASE_URL;
if(url){const u=new URL(url);if(u.hostname!=="127.0.0.1"||u.port!=="55489"||!["/en66_m162_stats","/en66_m162_stats2"].includes(u.pathname))throw new Error("Unsafe test database");}
(url?describe:describe.skip)("public aggregates using PostgreSQL",()=>{
 it("counts only accepted responses, excludes replay duplicates and suppresses small cells",async()=>{
  const db=new PrismaClient({datasources:{db:{url}}});
  try {
   expect(await db.participant.count()).toBe(0);
   const answers=Object.fromEntries(questions.filter(q=>!q.retired&&q.id!=="artist_premium"&&q.id!=="suggestions").map(q=>[q.id,q.type==="text"?(q.optional?[]:["ตัวอย่าง"]):[q.options![0]]]));
   let firstToken="";
   for(let i=0;i<5;i++){
    const p=await createParticipant(db,{name:"ทดสอบ",major:"Soft-En",luckyDraw:false,digits:""});
    const s=await issueSession(db,p.id,new Date(Date.now()+60000));if(!i)firstToken=s.token;
    const r=await createDraft(db,s.token,initialAvatar);await saveDraft(db,s.token,r.id,0,{answers,story:{events:[]},avatar:initialAvatar});await finalize(db,s.token,r.id,1,`aggregate_${i}`);
   }
   const before=await queryPublicPopularity(db,{kind:"question",questionId:"period"});
   expect(before.answeredCount).toBe(5);expect(before.items).toEqual([{value:"หลังสอบ",respondentCount:5,percentage:100}]);
   const replay=await createDraft(db,firstToken,initialAvatar);await saveDraft(db,firstToken,replay.id,0,{answers,story:{events:[]},avatar:initialAvatar});await finalize(db,firstToken,replay.id,1,"aggregate_replay");
   expect((await queryPublicPopularity(db,{kind:"question",questionId:"period"})).respondentTotal).toBe(5);
   const p=await createParticipant(db,{name:"ทดสอบ",major:"Soft-En",luckyDraw:false,digits:""});const s=await issueSession(db,p.id,new Date(Date.now()+60000));const r=await createDraft(db,s.token,initialAvatar);
   await saveDraft(db,s.token,r.id,0,{answers:{...answers,period:["หลังจบโปรเจกต์"]},story:{events:[]},avatar:initialAvatar});await finalize(db,s.token,r.id,1,"aggregate_small");
   const hidden=await queryPublicPopularity(db,{kind:"question",questionId:"period"});expect(hidden.status).toBe("insufficient_data");expect(hidden.respondentTotal).toBeNull();expect(hidden.items).toEqual([]);
  }finally{await db.$disconnect();}
 });
});
