import { describe,it,expect } from "vitest";
import { PrismaClient } from "@prisma/client";
import { issueCredential,hashCredential } from "./credentials";
import { LOCAL_NOTICE_VERSION,registerLocal,issueRegistrationBootstrap } from "./local-registration";
const url=process.env.EN66_M162_TEST_DATABASE_URL;
if(url){const u=new URL(url);if(u.hostname!=="127.0.0.1"||u.port!=="55489"||!["/en66_m162_test","/en66_m192_test"].includes(u.pathname))throw new Error("Unsafe test database");}
(url?describe:describe.skip)("isolated local registration",()=>{
 it("atomically creates one participant across concurrent retries and protects acknowledgement",async()=>{
  const db=new PrismaClient({datasources:{db:{url}}});
  try{
   const {token}=await issueRegistrationBootstrap(db);
   const input={name:"ทดสอบ",major:"Soft-En",luckyDraw:true,digits:"0042",noticeVersion:LOCAL_NOTICE_VERSION,acknowledged:true};
   await Promise.all([registerLocal(db,token,input),registerLocal(db,token,input)]);
   const sessions=await db.browserSession.findMany({where:{tokenHash:hashCredential(token)},include:{participant:{include:{draw:true}}}});
   expect(sessions).toHaveLength(1);expect(sessions[0].participant.draw?.digits).toBe("0042");
   expect(sessions[0].participant.privacyNoticeVersion).toBe(LOCAL_NOTICE_VERSION);
   expect(sessions[0].participant.privacyAcknowledgedAt).not.toBeNull();
   expect(sessions[0].tokenHash).not.toBe(token);
   await expect(registerLocal(db,token,{...input,digits:"0043"})).rejects.toThrow();
   const other=issueCredential();
   await expect(registerLocal(db,other.token,{...input,acknowledged:false})).rejects.toThrow();
   expect(await db.browserSession.findUnique({where:{tokenHash:other.hash}})).toBeNull();
   const custom=await issueRegistrationBootstrap(db),customVersion='synthetic-notice-fixture-v2';
   await expect(registerLocal(db,custom.token,{...input,noticeVersion:customVersion})).rejects.toThrow();
   await registerLocal(db,custom.token,{...input,noticeVersion:customVersion},customVersion);
   const customSession=await db.browserSession.findUniqueOrThrow({where:{tokenHash:custom.hash},include:{participant:true}});
   expect(customSession.participant.privacyNoticeVersion).toBe(customVersion);expect(customSession.participant.privacyAcknowledgedAt).not.toBeNull();
   const forged=issueCredential();
   await expect(registerLocal(db,forged.token,input)).rejects.toThrow();
  }finally{await db.$disconnect();}
 });
});
