import type {PrismaClient} from '@prisma/client';
import {resolveSession} from './persistence';
import {organizerCan} from './organizer';
export const DRAW_COMPLETION_CONFIRMATION='prizes-distributed-and-recipients-verified';

const normalizeDrawName = (name: string) => name.trim().replace(/\s+/g, ' ').toLowerCase();

export async function optInLuckyDraw(
 db: PrismaClient,
 token: string,
 input: { name: string; major: string; digits: string }
): Promise<{ ok: true } | { ok: false; reason: 'draw_closed' | 'already_registered' | 'duplicate_entry' }> {
 const cleanName = input.name.trim().replace(/\s+/g, ' ');
 const normName = normalizeDrawName(cleanName);
 const participantId = await resolveSession(db, token);
 if (!participantId) throw new Error('Unauthorized');
 return db.$transaction(async tx => {
  await tx.$executeRaw`LOCK TABLE "DrawEntry" IN SHARE ROW EXCLUSIVE MODE`;
  // Batch all three eligibility checks in parallel to minimize DB round-trips
  const [closed, existingEntry, sameMajorDigits] = await Promise.all([
   tx.drawClosure.findUnique({ where: { id: 'en66' }, select: { id: true } }),
   tx.drawEntry.findUnique({ where: { participantId }, select: { participantId: true } }),
   tx.drawEntry.findMany({ where: { major: input.major, digits: input.digits }, select: { name: true } }),
  ]);
  if (closed) return { ok: false, reason: 'draw_closed' };
  // Check 1: 1 session / participant = 1 Lucky Draw entry
  if (existingEntry) return { ok: false, reason: 'already_registered' };
  // Check 2: prevent duplicate (name + major + last 4 digits) across different sessions/incognito
  if (sameMajorDigits.some(row => normalizeDrawName(row.name) === normName)) {
   return { ok: false, reason: 'duplicate_entry' };
  }
  await Promise.all([
   tx.drawEntry.create({ data: { participantId, name: cleanName, major: input.major, digits: input.digits } }),
   tx.participant.update({ where: { id: participantId }, data: { drawWithdrawn: false } }),
  ]);
  return { ok: true };
 });
}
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
