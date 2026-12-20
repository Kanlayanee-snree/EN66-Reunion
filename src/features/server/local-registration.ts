import { createHmac } from "node:crypto";
import { type PrismaClient } from "@prisma/client";
import { z } from "zod";
import { registrationValid } from "../registration/registration";
import { hashCredential,issueCredential } from "./credentials";

export const LOCAL_NOTICE_VERSION="local-synthetic-v1";
const normalizeDrawName=(name:string)=>name.trim().replace(/\s+/g," ").toLowerCase();
const registration=z.strictObject({name:z.string().max(160).optional(),major:z.string().max(100),luckyDraw:z.boolean(),digits:z.string().max(4),noticeVersion:z.string().min(1).max(80),acknowledged:z.literal(true)});
type FingerprintInput={name?:string;major:string;luckyDraw:boolean;digits:string;noticeVersion:string};
export function registrationFingerprint(token:string,value:FingerprintInput):string {
 return createHmac("sha256",token).update(JSON.stringify([value.luckyDraw?value.name?.trim():null,value.major,value.luckyDraw,value.digits,value.noticeVersion])).digest("hex");
}
export async function issueRegistrationBootstrap(db:PrismaClient) {
 const credential=issueCredential();
 await db.browserBootstrap.create({data:{tokenHash:credential.hash,expiresAt:new Date(Date.now()+30*86400000)}});
 return credential;
}
/** Only a previously issued random bootstrap cookie may be used; caller enforces local/synthetic mode. */
export async function registerLocal(db:PrismaClient,token:string,input:unknown,expectedNoticeVersion=LOCAL_NOTICE_VERSION) {
 const value=registration.parse(input);
 if(value.noticeVersion!==expectedNoticeVersion)throw new Error("Invalid notice version");
 if(!registrationValid({...value,name:value.luckyDraw?value.name??'':'คุณ'}) || (!value.luckyDraw && value.digits!=="")) throw new Error("Invalid registration");
 const tokenHash=hashCredential(token), requestHash=registrationFingerprint(token,value);
 const existing=async()=>{
  const session=await db.browserSession.findUnique({where:{tokenHash},select:{registrationHash:true,expiresAt:true,revokedAt:true}});
  if(!session) return false;
  if(session.revokedAt || session.expiresAt<=new Date() || session.registrationHash!==requestHash) throw new Error("Registration conflict");
  return true;
 };
 if(await existing()) return;
 try {
  await db.$transaction(async tx=>{
   // Match retention's parent-before-bootstrap lock order. A late registration
   // must wait before claiming a bootstrap that retention is about to remove.
   await tx.$executeRaw`LOCK TABLE "Participant", "DrawEntry" IN ROW EXCLUSIVE MODE`;
   if(value.luckyDraw){
    const cleanName=value.name!.trim().replace(/\s+/g," ");
    const normName=normalizeDrawName(cleanName);
    const sameMajorDigits=await tx.drawEntry.findMany({where:{major:value.major,digits:value.digits},select:{name:true}});
    if(sameMajorDigits.some(row=>normalizeDrawName(row.name)===normName))throw new Error("Duplicate draw entry");
   }
   const claimed=await tx.browserBootstrap.deleteMany({where:{tokenHash,expiresAt:{gt:new Date()}}});
   if(claimed.count!==1)throw new Error('Unissued or expired registration credential');
   const participant=await tx.participant.create({data:{major:value.major,privacyNoticeVersion:value.noticeVersion,privacyAcknowledgedAt:new Date(),...(value.luckyDraw?{draw:{create:{name:value.name!.trim().replace(/\s+/g," "),major:value.major,digits:value.digits}}}:{})}});
   await tx.browserSession.create({data:{participantId:participant.id,tokenHash,registrationHash:requestHash,expiresAt:new Date(Date.now()+30*86400000)}});
  });
 } catch(error) {
  if(await existing()) return;
  throw error;
 }
}
