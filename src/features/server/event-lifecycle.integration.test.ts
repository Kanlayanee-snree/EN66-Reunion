import {describe,it,expect} from 'vitest';
import {PrismaClient} from '@prisma/client';
import {NextRequest} from 'next/server';
import {GET as playerGet,POST as playerPost} from '../../app/api/player/[...path]/route';
import {GET as organizerGet,POST as organizerPost} from '../../app/api/organizer/[...path]/route';
import {sixCalendarMonthsBangkok,retentionDeadline,updateEventPolicy} from './event-lifecycle';
import {runRetention} from './privacy-operations';
import {issueRegistrationBootstrap,registerLocal} from './local-registration';
import {createDraft,saveDraft,finalize} from './persistence';
import {loadAnonymousPlanning} from './anonymous-planning';
import {hashPassword} from './organizer';
import {questions} from '../story/dream';
import {initialAvatar} from '../avatar/config';
const url=process.env.EN66_LIFECYCLE_TEST_DATABASE_URL;
if(url){const u=new URL(url);if(u.hostname!=='127.0.0.1'||u.port!=='55489'||!/^\/en66_master_ops_m192gatelife[a-z0-9]*$/.test(u.pathname))throw new Error('New isolated lifecycle fixture required');}
(url?describe:describe.skip)('approved lifecycle policy on actual PostgreSQL',()=>{
 for(const zone of ['UTC','Asia/Bangkok','America/Los_Angeles'])it(`calendar-month and earliest-deadline agreement in ${zone}`,async()=>{
  const db=new PrismaClient({datasources:{db:{url}}});
  try{await db.$transaction(async tx=>{
   await tx.$executeRawUnsafe(`SET LOCAL TIME ZONE '${zone}'`);
   for(const opening of ['2026-08-30T17:15:30.123Z','2023-08-30T17:00:00.000Z','2026-01-30T17:00:00.000Z','2026-08-31T18:00:00.000Z']){
    const result=await tx.$queryRaw<{deadline:Date}[]>`SELECT en66_policy_deadline((${opening}::timestamptz AT TIME ZONE 'UTC'),NULL,NULL,TRUE) AS deadline`;
    expect(result[0].deadline).toEqual(sixCalendarMonthsBangkok(new Date(opening)));
   }
   const result=await tx.$queryRaw<{deadline:Date}[]>`SELECT en66_policy_deadline('2026-01-01'::timestamp,'2026-03-01'::timestamp,'2026-03-10'::timestamp,TRUE) AS deadline`;
   expect(result[0].deadline.toISOString()).toBe('2026-04-09T00:00:00.000Z');
  });}finally{await db.$disconnect();}
 });
 for(const zone of ['UTC','Asia/Bangkok','America/Los_Angeles'])for(const basis of ['cancellation','indefinite_postponement'])it(`${zone}: ${basis} deadline before/exact/after in UTC`,async()=>{
  const db=new PrismaClient({datasources:{db:{url}}});
  try{await db.$transaction(async tx=>{
   await tx.$executeRawUnsafe(`SET LOCAL TIME ZONE '${zone}'`);
   const facts=basis==='cancellation'?{cancellationAnnouncedAt:new Date('2026-08-30T17:15:30.123Z')}:{surveyOpenedAt:new Date('2026-08-30T17:15:30.123Z'),postponedIndefinitely:true};
   const deadline=retentionDeadline(facts)!.deadline;
   for(const delta of [-1,0,1]){
    const clock=new Date(deadline.getTime()+delta).toISOString();
    const result=await tx.$queryRaw<{due:boolean}[]>`SELECT en66_deadline_reached(en66_policy_deadline((${facts.surveyOpenedAt?.toISOString()??null}::timestamptz AT TIME ZONE 'UTC'),NULL,(${facts.cancellationAnnouncedAt?.toISOString()??null}::timestamptz AT TIME ZONE 'UTC'),${facts.postponedIndefinitely??false}),${clock}::timestamptz) AS due`;
    expect(result[0].due).toBe(delta>=0);
   }
  });}finally{await db.$disconnect();}
 });
 it('protects original facts and pinned deadlines independently of the API',async()=>{
  const db=new PrismaClient({datasources:{db:{url}}});
  try{
   for(const data of [{surveyOpenedAt:new Date('2021-01-01Z')},{surveyOpenedAt:null},{postponedIndefinitely:false},{deletionDeadlineAt:new Date('2030-01-01Z')}])await expect(db.$transaction(async tx=>{
    await tx.eventPolicy.create({data:{id:'en66',surveyOpenedAt:new Date('2020-01-31T03:00Z'),lifecycle:'postponed_indefinitely'}});
    await tx.eventPolicy.update({where:{id:'en66'},data});throw new Error('Guard accepted an extension');
   })).rejects.toThrow(/cannot be reset|derived/);
   const rollback=new Error('rollback');await expect(db.$transaction(async tx=>{
    const before=await tx.eventPolicy.create({data:{id:'en66',surveyOpenedAt:new Date('2020-01-31T03:00Z'),lifecycle:'postponed_indefinitely'}});
    const after=await tx.eventPolicy.update({where:{id:'en66'},data:{lifecycle:'active'}});expect(after.deletionDeadlineAt).toEqual(before.deletionDeadlineAt);expect(after.postponedIndefinitely).toBe(true);throw rollback;
   })).rejects.toBe(rollback);
   expect(await db.eventPolicy.count()).toBe(0);
  }finally{await db.$disconnect();}
 });
 it('enforces authorized lifecycle transitions, withdrawal during closure, earliest retention and concurrent-write isolation',async()=>{
  const db=new PrismaClient({datasources:{db:{url}}}),other=new PrismaClient({datasources:{db:{url}}});
  const keys=['DATABASE_URL','EN66_APP_ORIGIN','EN66_LOCAL_PERSISTENCE','EN66_ENVIRONMENT'];const previous=Object.fromEntries(keys.map(k=>[k,process.env[k]]));
  Object.assign(process.env,{DATABASE_URL:url,EN66_APP_ORIGIN:'http://127.0.0.1:3195',EN66_LOCAL_PERSISTENCE:'1'});delete process.env.EN66_ENVIRONMENT;
  const invoke=(area:'player'|'organizer',path:string,cookie='',body?:unknown)=>{
   const req=new NextRequest('http://127.0.0.1:3195/api/'+area+'/'+path,{method:body?'POST':'GET',headers:{host:'127.0.0.1:3195',origin:'http://127.0.0.1:3195','content-type':'application/json',cookie},body:body?JSON.stringify(body):undefined});
   return (area==='player'?(body?playerPost:playerGet):(body?organizerPost:organizerGet))(req,{params:Promise.resolve({path:path.split('?')[0].split('/')})});
  };
  try{
   expect(await db.participant.count()).toBe(0);
   const tokens:string[]=[];const answers=Object.fromEntries(questions.filter(q=>!q.retired&&q.id!=='artist_premium'&&q.id!=='suggestions').map(q=>[q.id,q.type==='text'?(q.optional?[]:['synthetic category']):[q.options![0]]]));
   for(let i=0;i<10;i++){
    const b=await issueRegistrationBootstrap(db);tokens.push(b.token);await registerLocal(db,b.token,{name:'synthetic only',major:'Soft-En',luckyDraw:i===0,digits:i===0?'0042':'',noticeVersion:'local-synthetic-v1',acknowledged:true});
    const run=await createDraft(db,b.token,initialAvatar);await saveDraft(db,b.token,run.id,0,{answers,story:{events:[]},avatar:initialAvatar});await finalize(db,b.token,run.id,1,'lifecycle-'+i);
   }
   const stale=await issueRegistrationBootstrap(db),before=await loadAnonymousPlanning(db),password='synthetic-lifecycle-passphrase';
   const admin=await db.organizer.create({data:{username:'lifecycle-admin',passwordHash:await hashPassword(password),role:'admin'}});await db.organizer.create({data:{username:'lifecycle-analyst',passwordHash:await hashPassword(password),role:'analyst'}});
   const adminLogin=await invoke('organizer','login','',{username:'lifecycle-admin',password}),adminCookie=adminLogin.headers.get('set-cookie')!.split(';')[0];
   const analystLogin=await invoke('organizer','login','',{username:'lifecycle-analyst',password}),analystCookie=analystLogin.headers.get('set-cookie')!.split(';')[0];
   expect((await invoke('organizer','event-policy',analystCookie,{lifecycle:'cancelled'})).status).toBe(403);
   await expect(updateEventPolicy(db,{id:admin.id,role:'analyst'},{lifecycle:'active'})).rejects.toThrow();
   const now=new Date(),opening=new Date(now.getTime()-2*86400000),cancelled=new Date(now.getTime()-86400000),end=new Date(now.getTime()-12*3600000);
   expect((await invoke('organizer','event-policy',adminCookie,{surveyOpenedAt:opening.toISOString(),lifecycle:'active'})).status).toBe(200);
   expect((await invoke('organizer','event-policy',adminCookie,{surveyOpenedAt:new Date(opening.getTime()+86400000).toISOString()})).status).toBe(409);
   expect((await invoke('organizer','event-policy',adminCookie,{lifecycle:'postponed_indefinitely'})).status).toBe(200);
   const cap=(await db.eventPolicy.findUniqueOrThrow({where:{id:'en66'}})).deletionDeadlineAt;
   await updateEventPolicy(db,admin,{lifecycle:'active'});expect((await db.eventPolicy.findUniqueOrThrow({where:{id:'en66'}})).deletionDeadlineAt).toEqual(cap);
   await updateEventPolicy(db,admin,{actualEndsAt:end});await updateEventPolicy(db,admin,{cancellationAnnouncedAt:cancelled});
   const policy=await db.eventPolicy.findUniqueOrThrow({where:{id:'en66'}}),limit=retentionDeadline(policy)!;expect(limit.basis).toBe('cancellation');expect(limit.deadline.getTime()).toBe(cancelled.getTime()+30*86400000);
   const playerCookie='en66_local_session='+tokens[0];const session=await (await invoke('player','session',playerCookie)).json();expect(session.registered).toBe(true);expect(session.collectionOpen).toBe(false);expect(session.participant.luckyDraw).toBe(true);
   expect((await invoke('player','runs',playerCookie,{avatar:initialAvatar})).status).toBe(409);
   expect((await invoke('player','draw/withdraw',playerCookie,{})).status).toBe(200);expect(await db.drawEntry.count()).toBe(0);expect(await loadAnonymousPlanning(db)).toEqual(before);
   const pausedAnon=await invoke('player','session');expect(pausedAnon.headers.get('set-cookie')).toBeNull();expect((await pausedAnon.json()).collectionOpen).toBe(false);
   expect((await runRetention(db,{now:new Date(limit.deadline.getTime()-1)})).status).toBe('not_due');expect((await runRetention(db,{now:limit.deadline})).status).toBe('dry_run');
   await db.$executeRawUnsafe(`CREATE FUNCTION fail_lifecycle() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'synthetic rollback'; END; $$`);await db.$executeRawUnsafe('CREATE TRIGGER fail_lifecycle BEFORE INSERT ON "RetentionExecution" FOR EACH ROW EXECUTE FUNCTION fail_lifecycle()');
   const options={execute:true,now:limit.deadline,confirmDatabase:new URL(url!).pathname.slice(1)};
   await expect(runRetention(db,options)).rejects.toThrow();expect(await db.participant.count()).toBe(10);expect(await db.anonymousSnapshot.count()).toBe(0);await db.$executeRawUnsafe('DROP TRIGGER fail_lifecycle ON "RetentionExecution"');
   let locked!:()=>void,release!:()=>void;const reached=new Promise<void>(r=>{locked=r;}),barrier=new Promise<void>(r=>{release=r;});
   const extended=db.$extends({query:{participant:{deleteMany:async({args,query})=>{locked();await barrier;return query(args);}}}});
   const job=runRetention(extended as unknown as PrismaClient,options);await reached;
   const late=registerLocal(other,stale.token,{name:'late synthetic',major:'Soft-En',luckyDraw:false,digits:'',noticeVersion:'local-synthetic-v1',acknowledged:true}).then(()=>({accepted:true}),()=>({accepted:false}));
   let waiting=false;
   try{for(let i=0;i<30;i++){const locks=await db.$queryRaw<{n:number}[]>`SELECT count(*)::int AS n FROM pg_locks WHERE relation='"Participant"'::regclass AND NOT granted AND database=(SELECT oid FROM pg_database WHERE datname=current_database())`;if(locks[0].n){waiting=true;break;}await new Promise(r=>setTimeout(r,10));}expect(waiting).toBe(true);}finally{release();}
   expect((await job).status).toBe('executed');expect((await late).accepted).toBe(false);expect((await runRetention(db,options)).status).toBe('already_executed');
   expect(await db.participant.count()).toBe(0);expect(await db.acceptedResponse.count()).toBe(0);expect(await loadAnonymousPlanning(db)).toEqual(before);
   const marker=await db.retentionExecution.findUniqueOrThrow({where:{id:'en66'}});expect(marker.actualEndsAt).toEqual(end);expect(marker.deadlineAt).toEqual(limit.deadline);expect(marker.basis).toBe('cancellation');
   expect((await invoke('organizer','overview',adminCookie)).status).toBe(200);expect((await invoke('organizer','export?kind=aggregate',adminCookie)).status).toBe(200);expect((await invoke('player','session',playerCookie)).status).toBe(410);
   await expect(db.participant.create({data:{major:'Soft-En'}})).rejects.toThrow();
  }finally{await other.$disconnect();await db.$disconnect();for(const k of keys){if(previous[k]===undefined)delete process.env[k];else process.env[k]=previous[k];}}
 },120000);
});
