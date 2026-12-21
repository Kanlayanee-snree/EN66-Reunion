import {assertConfiguredDatabase} from '../../../../features/server/database-target';
import { PrismaClient } from '@prisma/client';
import { randomBytes,randomUUID } from 'node:crypto';
import { NextRequest,NextResponse } from 'next/server';
import { z } from 'zod';
import { serverEnvironment } from '../../../../features/server/environment';
import { isDemoServer } from '../../../../features/server/demo-mode';
import { validateWriteRequest } from '../../../../features/server/http-boundary';
import { allowRequest,credentialHash,resolveOrganizer,verifyPassword,safeCsv,type OrganizerPermission } from '../../../../features/server/organizer';
import { publishPopularity } from '../../../../features/server/popularity';
import { loadAnonymousPlanning,loadCategoryReview } from '../../../../features/server/anonymous-planning';
import {completeLuckyDraw,DRAW_COMPLETION_CONFIRMATION} from '../../../../features/server/draw-registry';
import {retentionDeadline,updateEventPolicy} from '../../../../features/server/event-lifecycle';
export const runtime='nodejs';export const dynamic='force-dynamic';
const singleton=globalThis as typeof globalThis & {en66OrganizerDb?:PrismaClient};
const cookie=process.env.NODE_ENV==='production'?'__Host-en66_organizer':'en66_organizer_session';
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Request-Id':data&&typeof data==='object'&&'requestId' in data?String(data.requestId):randomUUID()}});
function config(req:NextRequest){const cfg=serverEnvironment(process.env);if(!cfg||req.headers.get('host')!==new URL(cfg.origin).host)return null;return cfg;}
async function handle(req:NextRequest,context:{params:Promise<{path:string[]}>}){
 if(isDemoServer(process.env))return new NextResponse('Not found',{status:404});
 const requestId=randomUUID();
 try{
  const cfg=config(req);if(!cfg)return reply({error:'unavailable'},503);
  const db=singleton.en66OrganizerDb??=new PrismaClient({datasources:{db:{url:cfg.url}}});
  const path=(await context.params).path.join('/');
  if(req.method!=='GET'&&!validateWriteRequest(req,cfg.origin))return reply({error:'forbidden'},403);
  if(req.headers.get('sec-fetch-site')==='cross-site')return reply({error:'forbidden'},403);
  await assertConfiguredDatabase(db,cfg);
  let body:unknown={};
  if(req.method!=='GET'){
   if(Number(req.headers.get('content-length'))>32768)return reply({error:'invalid'},413);
   if(!req.body)return reply({error:'invalid'},400);
   const reader=req.body.getReader();let size=0;const chunks:Uint8Array[]=[];
   while(true){const chunk=await reader.read();if(chunk.done)break;size+=chunk.value.length;if(size>32768){await reader.cancel();return reply({error:'invalid'},413);}chunks.push(chunk.value);}
   body=JSON.parse(Buffer.concat(chunks).toString('utf8'));
  }
  if(path==='login'&&req.method==='POST'){
   const value=z.strictObject({username:z.string().trim().min(1).max(100),password:z.string().min(1).max(256)}).parse(body);
   if(!await allowRequest(db,'organizer-login-global',100)||!await allowRequest(db,'organizer-login:'+credentialHash(value.username.toLowerCase()),5,900000))return reply({error:'try_later'},429);
   const user=await db.organizer.findUnique({where:{username:value.username.toLowerCase()}});
   const dummy='scrypt-v1:'+ '0'.repeat(48)+':'+ '0'.repeat(128);
   const valid=await verifyPassword(value.password,user?.passwordHash??dummy);
   if(!user||user.disabled||!valid)return reply({error:'invalid_credentials'},401);
   const token=randomBytes(32).toString('hex');const expiresAt=new Date(Date.now()+8*3600000);
   await db.$transaction([db.organizerSession.create({data:{tokenHash:credentialHash(token),organizerId:user.id,expiresAt}}),db.organizerAudit.create({data:{actorId:user.id,action:'login'}})]);
   const response=reply({role:user.role});response.cookies.set(cookie,token,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/',maxAge:8*3600,expires:expiresAt});return response;
  }
  const permission:OrganizerPermission=path==='draw'||path==='draw-export'||path==='draw-completion'?'draw':path==='export'?'export':path.startsWith('participants')?'participants':'analytics';
  const token=req.cookies.get(cookie)?.value??'';const actor=await resolveOrganizer(db,token,permission);
  // Logout requires any valid role, including draw-only accounts.
  const logoutActor=path==='logout'||path==='session'?await resolveOrganizer(db,token,'draw')??actor:actor;
  if(!logoutActor)return reply({error:'unauthorized'},401);
  if(path==='logout'&&req.method==='POST'){
   await db.organizerSession.update({where:{tokenHash:credentialHash(token)},data:{revokedAt:new Date()}});
   const response=reply({ok:true});response.cookies.delete(cookie);return response;
  }
  if(path==='session'&&req.method==='GET')return reply(logoutActor);
  if(!actor)return reply({error:'forbidden'},403);
  if(path==='draw-completion'&&req.method==='POST'){
   const value=z.strictObject({confirm:z.literal(DRAW_COMPLETION_CONFIRMATION),execute:z.boolean().default(false)}).parse(body);
   return reply(await completeLuckyDraw(db,{actor,confirm:value.confirm,execute:value.execute}));
  }
  if(path==='event-policy'){
   if(actor.role!=='admin')return reply({error:'forbidden'},403);
   if(req.method==='GET')return reply(await db.eventPolicy.findUnique({where:{id:'en66'}})??{actualEndsAt:null});
   if(req.method==='POST'){
    const instant=z.iso.datetime({offset:true}).transform(v=>new Date(v));
    const patch=z.strictObject({lifecycle:z.enum(['active','ended','cancelled','postponed_indefinitely']).optional(),surveyOpenedAt:instant.optional(),actualEndsAt:instant.optional(),cancellationAnnouncedAt:instant.optional()}).refine(v=>Object.keys(v).length>0).parse(body);
    try{return reply({ok:true,policy:await updateEventPolicy(db,actor,patch)});}catch{return reply({error:'policy_conflict'},409);}
   }
  }
  if(path==='publish'&&req.method==='POST'){
   if(actor.role!=='admin')return reply({error:'forbidden'},403);
   const value=z.strictObject({confirm:z.literal('freeze-once-reviewed')}).parse(body);
   void value;
   if(await db.publicPublication.findUnique({where:{id:'en66-public-v1'}}))return reply({error:'already_published'},409);
   return reply(await publishPopularity(db,actor.id));
  }
  if(path==='review'&&req.method==='POST'){
   if(await db.retentionExecution.findUnique({where:{id:'en66'}}))return reply({error:'event_closed'},409);
   if(actor.role!=='admin'&&actor.role!=='analyst')return reply({error:'forbidden'},403);
   const value=z.strictObject({questionId:z.enum(['theme','artists','dress','suggestions']),original:z.string().min(1).max(300),label:z.string().trim().min(1).max(120),approved:z.boolean()}).parse(body);
   const review=await db.answerReview.upsert({where:{questionId_original:{questionId:value.questionId,original:value.original}},create:{...value,actorId:actor.id},update:{label:value.label,approved:value.approved,actorId:actor.id}});
   await db.organizerAudit.create({data:{actorId:actor.id,action:'review_custom_label'}});return reply({id:review.id});
  }
  if(req.method!=='GET')return reply({error:'not_found'},404);
  const search=z.strictObject({page:z.coerce.number().int().min(1).max(100000).default(1),kind:z.literal('aggregate').optional()}).parse(Object.fromEntries(req.nextUrl.searchParams));
  if(path==='overview'||path==='export'){
   if(!await allowRequest(db,'organizer-query:'+actor.id,path==='export'?10:60))return reply({error:'try_later'},429);
   const planning=await loadAnonymousPlanning(db,{minThreshold:1});
   const retained=Boolean(await db.anonymousSnapshot.findUnique({where:{id:'en66'},select:{id:true}}));
   if(path==='overview')return reply({...planning,source:retained?'retained_snapshot':'live_marginals'});
   await db.organizerAudit.create({data:{actorId:actor.id,action:'export:aggregate'}});
   const csv=safeCsv([['question','status','answer','count','percentage','eligible','answered','missing','skipped','not_applicable','rank_1','rank_2','rank_3','weighted_score'],...[...planning.questions,planning.majors,planning.personas].flatMap(q=>q.items.length?q.items.map(i=>[q.id,q.status,i.value,i.count,i.percentage,q.eligible,q.answered,q.missing,q.skipped,q.notApplicable,i.rankCounts[0]??'',i.rankCounts[1]??'',i.rankCounts[2]??'',i.weightedScore]):[[q.id,q.status,'','','',q.eligible,q.answered,q.missing,q.skipped,q.notApplicable]])]);
   return new NextResponse(csv,{headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="en66-aggregate.csv"','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});
  }
  if(path==='review')return reply(await loadCategoryReview(db));
  if(path==='draw'||path==='draw-export'){
   const [allowed,closed,policy]=await Promise.all([
    allowRequest(db,'organizer-draw:'+actor.id,10),
    db.drawClosure.findUnique({where:{id:'en66'}}),
    db.eventPolicy.findUnique({where:{id:'en66'}}),
   ]);
   if(!allowed)return reply({error:'try_later'},429);
   const deadline=retentionDeadline(policy??{});const unavailable=Boolean(closed||(deadline&&new Date()>=deadline.deadline));
   const [items]=await Promise.all([
    unavailable?Promise.resolve([]):db.drawEntry.findMany({skip:path==='draw-export'?undefined:(search.page-1)*25,take:path==='draw-export'?undefined:25,select:{name:true,major:true,digits:true},orderBy:{participantId:'asc'}}),
    db.organizerAudit.create({data:{actorId:actor.id,action:path==='draw-export'?'draw_export':'draw_view'}}),
   ]);
   if(path==='draw-export')return new NextResponse(safeCsv([['ชื่อ','สาขา','เลขท้ายสี่หลัก'],...items.map(item=>[item.name,item.major,item.digits])]),{headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="en66-draw.csv"','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});
   return reply({page:search.page,closed:unavailable,items});
  }
  return reply({error:'not_found'},404);
 }catch(error){if(error instanceof z.ZodError||error instanceof SyntaxError)return reply({error:'invalid'},400);console.warn(JSON.stringify({event:'organizer_failure',requestId}));return reply({error:'unavailable',requestId},503);}
}
export const GET=handle;export const POST=handle;
