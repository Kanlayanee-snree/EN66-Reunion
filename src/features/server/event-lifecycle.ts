import type {PrismaClient} from '@prisma/client';
export type Lifecycle='active'|'ended'|'cancelled'|'postponed_indefinitely';
export type PolicyFacts={surveyOpenedAt?:Date|null;actualEndsAt?:Date|null;cancellationAnnouncedAt?:Date|null;postponedIndefinitely?:boolean;lifecycle?:string|null;deletionDeadlineAt?:Date|null};
export type PolicyPatch=Pick<PolicyFacts,'surveyOpenedAt'|'actualEndsAt'|'cancellationAnnouncedAt'|'postponedIndefinitely'|'lifecycle'>;
const day=86400000;
const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function parts(date:Date){const p=Object.fromEntries(formatter.formatToParts(date).map(v=>[v.type,v.value]));return [Number(p.year),Number(p.month)-1,Number(p.day),Number(p.hour),Number(p.minute),Number(p.second),date.getUTCMilliseconds()];}
function utc(p:number[]){const d=new Date(0);d.setUTCFullYear(p[0],p[1],p[2]);d.setUTCHours(p[3]??0,p[4]??0,p[5]??0,p[6]??0);return d.getTime();}
/** Six calendar months in Bangkok, clamped to the target month's last day; never 180 days. */
export function sixCalendarMonthsBangkok(opening:Date){
 if(!Number.isFinite(opening.getTime()))throw new Error('Invalid original opening instant');
 const p=parts(opening);const month=p[1]+6,year=p[0]+Math.floor(month/12),targetMonth=month%12;
 const last=new Date(utc([year,targetMonth+1,0])).getUTCDate();
 const local=utc([year,targetMonth,Math.min(p[2],last),...p.slice(3)]);
 const offset=utc(parts(new Date(local)))-local;
 return new Date(local-offset);
}
export function retentionDeadline(p:PolicyFacts):{deadline:Date;basis:string}|null{
 const values:{deadline:Date;basis:string}[]=[];
 if(p.actualEndsAt)values.push({deadline:new Date(p.actualEndsAt.getTime()+90*day),basis:'event_end'});
 if(p.cancellationAnnouncedAt)values.push({deadline:new Date(p.cancellationAnnouncedAt.getTime()+30*day),basis:'cancellation'});
 if(p.postponedIndefinitely){if(!p.surveyOpenedAt)throw new Error('Original opening instant required');values.push({deadline:sixCalendarMonthsBangkok(p.surveyOpenedAt),basis:'indefinite_postponement'});}
 if(p.deletionDeadlineAt)values.push({deadline:p.deletionDeadlineAt,basis:'prior_limit'});
 if(values.some(v=>!Number.isFinite(v.deadline.getTime())))throw new Error('Invalid retention instant');
 return values.sort((a,b)=>a.deadline.getTime()-b.deadline.getTime())[0]??null;
}
export function collectionStopped(p:PolicyFacts,now=new Date()){
 const d=retentionDeadline(p);
 return Boolean(p.cancellationAnnouncedAt||p.lifecycle==='postponed_indefinitely'||(d&&now>=d.deadline));
}
export function validatePolicyChange(current:PolicyFacts,patch:PolicyPatch,now=new Date()):PolicyFacts{
 for(const key of ['surveyOpenedAt','actualEndsAt','cancellationAnnouncedAt'] as const){
  const value=patch[key];if(value!==undefined){
   if(!value||!Number.isFinite(value.getTime())||value>now)throw new Error('An actual past or present instant is required');
   if(current[key]&&value.getTime()!==current[key]!.getTime())throw new Error('Recorded lifecycle instants are immutable');
  }
 }
 if(current.postponedIndefinitely&&patch.postponedIndefinitely===false)throw new Error('Postponement retention cap cannot be removed');
 const value={...current,...Object.fromEntries(Object.entries(patch).filter(([,v])=>v!==undefined))};
 if(value.lifecycle==='postponed_indefinitely')value.postponedIndefinitely=true;
 if(value.postponedIndefinitely&&!value.surveyOpenedAt)throw new Error('Original opening instant required');
 if(value.cancellationAnnouncedAt)value.lifecycle='cancelled';
 else if(patch.actualEndsAt&&!patch.lifecycle)value.lifecycle='ended';
 if(value.lifecycle==='ended'&&!value.actualEndsAt)throw new Error('Actual event end required');
 if(value.lifecycle==='cancelled'&&!value.cancellationAnnouncedAt)throw new Error('Actual cancellation announcement required');
 retentionDeadline(value);return value;
}
export async function updateEventPolicy(db:PrismaClient,actor:{id:string;role:string},patch:PolicyPatch){
 if(actor.role!=='admin')throw new Error('Administrator authorization required');
 return db.$transaction(async tx=>{
  await tx.$executeRaw`LOCK TABLE "Participant", "DrawEntry" IN EXCLUSIVE MODE`;
  if(await tx.retentionExecution.findUnique({where:{id:'en66'}}))throw new Error('Event closed');
  await tx.$queryRaw`SELECT id FROM "EventPolicy" WHERE id='en66' FOR UPDATE`;
  const current=await tx.eventPolicy.findUnique({where:{id:'en66'}}),value=validatePolicyChange(current??{},patch);
  const data={surveyOpenedAt:value.surveyOpenedAt,actualEndsAt:value.actualEndsAt,cancellationAnnouncedAt:value.cancellationAnnouncedAt,postponedIndefinitely:value.postponedIndefinitely??false,lifecycle:value.lifecycle??'active'};
  const result=await tx.eventPolicy.upsert({where:{id:'en66'},create:{id:'en66',...data},update:data});
  await tx.organizerAudit.create({data:{actorId:actor.id,action:'configure_event_lifecycle'}});return result;
 },{isolationLevel:'Serializable',maxWait:10000,timeout:30000});
}
