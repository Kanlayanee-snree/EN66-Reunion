import type {PrismaClient} from '@prisma/client';
import {resolveSession} from './persistence';
import {organizerCan} from './organizer';
export const DRAW_COMPLETION_CONFIRMATION='prizes-distributed-and-recipients-verified';
export async function withdrawLuckyDraw(db:PrismaClient,token:string){
 return db.$transaction(async tx=>{
  const participantId=await resolveSession(tx,token);
  if(!participantId)throw new Error('Unauthorized');
  await tx.$queryRaw`SELECT id FROM "Participant" WHERE id=${participantId}::uuid FOR UPDATE`;
  await tx.$executeRaw`LOCK TABLE "DrawEntry" IN EXCLUSIVE MODE`;
  await tx.drawEntry.deleteMany({where:{participantId}});
  await tx.participant.update({where:{id:participantId},data:{drawWithdrawn:true}});
  await tx.browserSession.updateMany({where:{participantId},data:{registrationHash:null}});
  return {withdrawn:true};
 },{isolationLevel:'Serializable'});
}
export async function completeLuckyDraw(db:PrismaClient,options:{actor:{id:string;role:string};confirm:string;execute?:boolean}){
 if(!organizerCan(options.actor.role,'draw')||options.confirm!==DRAW_COMPLETION_CONFIRMATION)throw new Error('Explicit draw-management confirmation required');
 return db.$transaction(async tx=>{
  await tx.$executeRaw`LOCK TABLE "DrawEntry" IN EXCLUSIVE MODE`;
  if(await tx.drawClosure.findUnique({where:{id:'en66'}}))return {status:'already_closed' as const,count:0};
  const entries=await tx.drawEntry.findMany({select:{participantId:true}});
  if(!options.execute)return {status:'dry_run' as const,count:entries.length};
  await tx.browserSession.updateMany({where:{participantId:{in:entries.map(e=>e.participantId)}},data:{registrationHash:null}});
  await tx.drawEntry.deleteMany();
  await tx.drawClosure.create({data:{id:'en66',reason:'distribution_complete'}});
  await tx.organizerAudit.create({data:{actorId:options.actor.id,action:'draw_distribution_verified_and_identity_deleted'}});
  return {status:'closed' as const,count:entries.length};
 },{isolationLevel:'Serializable'});
}
