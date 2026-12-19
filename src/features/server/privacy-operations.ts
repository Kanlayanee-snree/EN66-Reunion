import {assertSupabaseIdentity,type SupabaseTarget} from './database-target';
import type {PrismaClient} from '@prisma/client';
import {loadAnonymousPlanning} from './anonymous-planning';
import {collectionStopped,retentionDeadline} from './event-lifecycle';
export const retentionDue=(end:Date|null,now:Date)=>Boolean(end&&Number.isFinite(end.getTime())&&now.getTime()>=end.getTime()+90*86400000);
export async function collectionClosed(db:PrismaClient,requireOpening=false){
 const [marker,policy]=await Promise.all([db.retentionExecution.findUnique({where:{id:'en66'},select:{id:true}}),db.eventPolicy.findUnique({where:{id:'en66'}})]);
 return Boolean(marker||(requireOpening&&!policy?.surveyOpenedAt)||collectionStopped(policy??{},new Date()));
}
export async function personalAccessClosed(db:PrismaClient){
 const [marker,policy]=await Promise.all([db.retentionExecution.findUnique({where:{id:'en66'},select:{id:true}}),db.eventPolicy.findUnique({where:{id:'en66'}})]);
 const limit=retentionDeadline(policy??{});return Boolean(marker||(limit&&new Date()>=limit.deadline));
}
export const anonymousTotals=(participants:number,accepted:number)=>({participantsAtLeast:Math.floor(participants/10)*10,acceptedAtLeast:Math.floor(accepted/10)*10,bucketSize:10});
export type ProductionRetentionAuthorization={databaseName:string;operatorUser:string;approvalReference:string;acknowledgement:'DELETE_EN66_PERSONAL_DATA_AFTER_90_DAYS'};
export function retentionExecutionAuthorized(identity:{name:string;port:number;address:string;username:string},confirmation:string|undefined,approval?:ProductionRetentionAuthorization){
 if(identity.name!==confirmation)return false;
 if(/^en66_master_ops_[a-z0-9]+$/.test(identity.name)&&identity.port===55489&&identity.address==='127.0.0.1')return true;
 return Boolean(approval&&/^en66_production_[a-z0-9_]+$/.test(identity.name)&&identity.name===approval.databaseName&&identity.port===5432&&
  /^en66_operator_[a-z0-9_]+$/.test(identity.username)&&identity.username===approval.operatorUser&&approval.approvalReference.trim().length>=8&&approval.acknowledgement==='DELETE_EN66_PERSONAL_DATA_AFTER_90_DAYS');
}
export type SupabaseOperatorAuthorization={target:SupabaseTarget;confirmation:string;approvalReference:string;explicitFlag:boolean;acknowledgement?:string};
export function syntheticOperatorAuthorized(approval:SupabaseOperatorAuthorization){return approval.explicitFlag&&approval.target.provider==='supabase'&&approval.target.environment==='preview'&&approval.target.syntheticOnly===true&&approval.target.purpose==='retention'&&/^en66_operator_[a-z0-9_]+$/.test(approval.target.role)&&approval.confirmation===approval.target.targetId&&approval.approvalReference.trim().length>=8;}
export function supabaseOperatorAuthorized(approval:SupabaseOperatorAuthorization){
 if(syntheticOperatorAuthorized(approval))return true;
 return approval.explicitFlag&&approval.target.provider==='supabase'&&approval.target.environment==='production'&&approval.target.syntheticOnly===false&&approval.target.purpose==='retention'&&/^en66_operator_[a-z0-9_]+$/.test(approval.target.role)&&approval.confirmation===approval.target.targetId&&approval.approvalReference.trim().length>=8&&approval.acknowledgement==='DELETE_EN66_PERSONAL_DATA_AFTER_90_DAYS';
}
/** No participant-linked snapshots, strings, hashes, or free text survive this operation. */
export async function runRetention(db:PrismaClient,{execute=false,now=new Date(),confirmDatabase,productionAuthorization,supabaseAuthorization}:{execute?:boolean;now?:Date;confirmDatabase?:string;productionAuthorization?:ProductionRetentionAuthorization;supabaseAuthorization?:SupabaseOperatorAuthorization}={}){
 return db.$transaction(async tx=>{
  const identity=await tx.$queryRaw<{name:string;port:number;address:string;username:string}[]>`SELECT current_database() AS name, inet_server_port() AS port, host(inet_server_addr()) AS address,current_user AS username`;
  if(supabaseAuthorization){
   if(confirmDatabase!=='postgres'||!supabaseOperatorAuthorized(supabaseAuthorization))throw new Error('Explicit target/operator authorization required');
   await assertSupabaseIdentity(tx,supabaseAuthorization.target);
  }else if(execute&&!retentionExecutionAuthorized(identity[0],confirmDatabase,productionAuthorization))throw new Error('Explicit database/operator authorization required');
  await tx.$executeRaw`LOCK TABLE "Participant", "DrawEntry" IN EXCLUSIVE MODE`;
  const policy=await tx.eventPolicy.findUnique({where:{id:'en66'}});
  const previous=await tx.retentionExecution.findUnique({where:{id:'en66'}});
  if(previous)return {status:'already_executed',totals:previous.anonymousTotals};
  const participants=await tx.participant.count();
  const limit=retentionDeadline(policy??{});
  if(!limit)return {status:'unconfigured',participants};
  const deadline=limit.deadline.toISOString(),basis=limit.basis;
  if(now<limit.deadline)return {status:'not_due',deadline,basis,participants};
  const snapshot=await loadAnonymousPlanning(tx);
  if(!execute)return {status:'dry_run',deadline,basis,participants,snapshot};
  // The immutable, privacy-reviewed marginal snapshot and deletion commit together.
  await tx.anonymousSnapshot.create({data:{id:'en66',payload:JSON.parse(JSON.stringify(snapshot))}});
  // Deletion cascades through draw entries, browser sessions, drafts, completed runs,
  // accepted responses and idempotency operations. Preserve no reversible player identity.
  await tx.participant.deleteMany();
  await tx.browserBootstrap.deleteMany();
  await tx.answerReview.deleteMany();
  await tx.publicPublication.deleteMany();
  await tx.requestLimit.deleteMany();
  if(!await tx.drawClosure.findUnique({where:{id:'en66'}}))await tx.drawClosure.create({data:{id:'en66',reason:'retention_deadline'}});
  const totals={snapshotId:'en66',version:'m192-v1'};
  await tx.retentionExecution.create({data:{id:'en66',actualEndsAt:policy?.actualEndsAt,deadlineAt:limit.deadline,basis,anonymousTotals:totals}});
  return {status:'executed',deadline,basis,totals};
 },{isolationLevel:'Serializable',maxWait:10000,timeout:120000});
}
