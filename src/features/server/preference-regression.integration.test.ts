import { describe,it,expect } from "vitest";
import { PrismaClient } from "@prisma/client";
import { createParticipant,issueSession,createDraft,saveDraft,finalize,updateAcceptedPreferences } from "./persistence";
import { questions } from "../story/dream";
import { initialAvatar } from "../avatar/config";
const url=process.env.EN66_M162_TEST_DATABASE_URL;
if(url){const u=new URL(url);if(u.hostname!=="127.0.0.1"||u.port!=="55489"||!["/en66_m162_test","/en66_m192_test"].includes(u.pathname))throw new Error("Unsafe test database");}
(url?describe:describe.skip)("preference update regression",()=>{
 it("allows a completed current-format run to be edited and retried",async()=>{
  const db=new PrismaClient({datasources:{db:{url}}});
  try{
   const p=await createParticipant(db,{name:"ทดสอบ",major:"Soft-En",luckyDraw:false,digits:""});
   const s=await issueSession(db,p.id,new Date(Date.now()+60000));const run=await createDraft(db,s.token,initialAvatar);
   const answers=Object.fromEntries(questions.filter(q=>!q.retired&&q.id!=="artist_premium"&&q.id!=="suggestions").map(q=>[q.id,q.type==="text"?(q.optional?[]:["ตัวอย่าง"]):[q.options![0]]]));
   await saveDraft(db,s.token,run.id,0,{answers,story:{events:[]},avatar:initialAvatar});await finalize(db,s.token,run.id,1,"initial-request");
   const staleReplay=await createDraft(db,s.token,initialAvatar,true);
   const updated={...answers,theme:["คืนดาว"]};
   const result=await updateAcceptedPreferences(db,s.token,1,updated,"edit-request");
   expect(result.revision).toBe(2);
   expect((await db.playthrough.findUniqueOrThrow({where:{id:run.id}})).kind).toBe('story');
   expect((await db.playthrough.findUniqueOrThrow({where:{id:result.runId}})).kind).toBe('preference_edit');
   expect(await updateAcceptedPreferences(db,s.token,1,updated,"edit-request")).toEqual(result);
   const later=await updateAcceptedPreferences(db,s.token,2,{...updated,theme:["เรียบง่าย"]},"later-request");
   expect(later.revision).toBe(3);
   expect(await updateAcceptedPreferences(db,s.token,1,updated,"edit-request")).toEqual(result);
   expect((await db.acceptedResponse.findUniqueOrThrow({where:{participantId:p.id}})).playthroughId).toBe(later.runId);
   const freshReplay=await createDraft(db,s.token,initialAvatar,true);
   expect(freshReplay.id).not.toBe(staleReplay.id);
  }finally{await db.$disconnect();}
 });
});
