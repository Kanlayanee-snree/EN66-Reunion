import {it,expect} from 'vitest';
import {PrismaClient} from '@prisma/client';
import {assertSupabaseIdentity,type SupabaseTarget} from '../../src/features/server/database-target';
import {issueRegistrationBootstrap,registerLocal} from '../../src/features/server/local-registration';
import {createDraft,saveDraft,finalize} from '../../src/features/server/persistence';
import {initialAvatar} from '../../src/features/avatar/config';
import {questions} from '../../src/features/story/dream';
import {withdrawLuckyDraw} from '../../src/features/server/draw-registry';
import {updateEventPolicy} from '../../src/features/server/event-lifecycle';
import {loadAnonymousPlanning} from '../../src/features/server/anonymous-planning';
import {runRetention} from '../../src/features/server/privacy-operations';
const url=process.env.EN66_SUPABASE_COMPAT_TEST_URL;
(url?it:it.skip)('actual PG17/16 migrations, marker, restricted backend, Data API denial and atomic retention',async()=>{
 const u=new URL(url!);if(u.hostname!=='127.0.0.1'||!['55537','55536'].includes(u.port)||u.pathname!=='/postgres'||u.username!=='postgres')throw new Error('Dedicated new local container only');
 const client=(role:string)=>new PrismaClient({datasources:{db:{url:url!.replace('postgres:synthetic-local-only@',role+':synthetic-local-only@')}}});
 const owner=client('postgres'),app=client('en66_app_stage'),bootstrap=client('en66_bootstrap_stage'),operator=client('en66_operator_stage'),anon=client('anon'),service=client('service_role'),authenticated=client('authenticated');
 const target:SupabaseTarget={provider:'supabase',purpose:'runtime',projectRef:'abcdefghijklmnopqrst',targetId:'00000000-0000-4000-8000-000000000017',role:'en66_app_stage',owner:'en66_migrate_stage',url:'unused-local-fixture'};
 try{
  const version=await owner.$queryRaw<{n:string}[]>`SELECT current_setting('server_version') AS n`;expect(version[0].n).toMatch(u.port==='55537'?/^17\./:/^16\./);
  expect((await owner.$queryRaw<{n:bigint}[]>`SELECT count(*) AS n FROM "_prisma_migrations" WHERE finished_at IS NOT NULL`)[0].n).toBe(14n);
  await assertSupabaseIdentity(app,target);await expect(assertSupabaseIdentity(app,{...target,projectRef:'wrong'})).rejects.toThrow();await expect(assertSupabaseIdentity(owner,target)).rejects.toThrow();
  await expect(app.$executeRaw`UPDATE en66_private.target_identity SET project_ref='wrong'`).rejects.toThrow();
  await expect(app.$executeRaw`CREATE TABLE public.not_authorized(id int)`).rejects.toThrow();
  await expect(app.$executeRaw`SET ROLE en66_migrate_stage`).rejects.toThrow();
  await expect(app.participant.deleteMany()).rejects.toThrow();
  for(const outsider of [anon,authenticated,service]){
   await expect(outsider.participant.findMany()).rejects.toThrow();await expect(outsider.$queryRaw`SELECT * FROM en66_private.target_identity`).rejects.toThrow();
   await expect(outsider.$queryRaw`SELECT en66_deadline_reached(NULL)`).rejects.toThrow();
  }
  await bootstrap.organizer.create({data:{id:'00000000-0000-4000-8000-000000000001',username:'synthetic-compat-admin',passwordHash:'synthetic-unused-hash',role:'admin'},select:{id:true}});
  await expect(bootstrap.organizer.findMany()).rejects.toThrow();await expect(bootstrap.participant.count()).rejects.toThrow();
  const answers=Object.fromEntries(questions.filter(q=>!q.retired&&q.id!=='artist_premium'&&q.id!=='suggestions').map(q=>[q.id,q.type==='text'?(q.optional?[]:['synthetic category']):[q.options![0]]]));
  let drawToken='';
  for(let i=0;i<10;i++){
   const b=await issueRegistrationBootstrap(app);if(i===0)drawToken=b.token;await registerLocal(app,b.token,{name:'synthetic only',major:'Soft-En',luckyDraw:i===0,digits:i===0?'0042':'',noticeVersion:'local-synthetic-v1',acknowledged:true});
   const run=await createDraft(app,b.token,initialAvatar);await saveDraft(app,b.token,run.id,0,{answers,avatar:initialAvatar,story:{events:[]}});await finalize(app,b.token,run.id,1,'compat-'+i);
  }
  const before=await loadAnonymousPlanning(app);expect((await app.drawEntry.findFirstOrThrow()).digits).toBe('0042');await withdrawLuckyDraw(app,drawToken);expect(await app.drawEntry.count()).toBe(0);expect(await loadAnonymousPlanning(app)).toEqual(before);
  await updateEventPolicy(app,{id:'00000000-0000-4000-8000-000000000001',role:'admin'},{surveyOpenedAt:new Date('2020-01-31T03:00Z'),lifecycle:'postponed_indefinitely'});
  await expect(app.eventPolicy.update({where:{id:'en66'},data:{surveyOpenedAt:new Date('2026-01-01Z')}})).rejects.toThrow();
  // The trusted target contract, rather than postgres's generic name/address, authorizes this isolated proof.
  const options={execute:true,confirmDatabase:'postgres',supabaseAuthorization:{target:{...target,purpose:'retention' as const,role:'en66_operator_stage'},confirmation:target.targetId,approvalReference:'synthetic-local-approval',explicitFlag:true}};
  await expect(runRetention(operator,{...options,supabaseAuthorization:{...options.supabaseAuthorization,confirmation:'wrong'}})).rejects.toThrow();
  await expect(runRetention(app,options)).rejects.toThrow();expect(await owner.participant.count()).toBe(10);
  await owner.$executeRawUnsafe(`CREATE FUNCTION public.fail_compat() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'synthetic rollback'; END; $$`);await owner.$executeRawUnsafe('CREATE TRIGGER fail_compat BEFORE INSERT ON "RetentionExecution" FOR EACH ROW EXECUTE FUNCTION public.fail_compat()');
  await expect(runRetention(operator,options)).rejects.toThrow();expect(await owner.anonymousSnapshot.count()).toBe(0);expect(await owner.participant.count()).toBe(10);await owner.$executeRawUnsafe('DROP TRIGGER fail_compat ON "RetentionExecution"');
  expect((await runRetention(operator,options)).status).toBe('executed');expect((await runRetention(operator,options)).status).toBe('already_executed');expect(await owner.participant.count()).toBe(0);expect(await loadAnonymousPlanning(app)).toEqual(before);await expect(app.participant.create({data:{major:'Soft-En'}})).rejects.toThrow();
 }finally{await Promise.all([owner,app,bootstrap,operator,anon,service,authenticated].map(d=>d.$disconnect()));}
},60000);

(url?it:it.skip)('RLS still denies Data API access if a table grant is accidentally reintroduced',async()=>{
 const u=new URL(url!);if(u.hostname!=='127.0.0.1'||!['55537','55536'].includes(u.port)||u.pathname!=='/postgres')throw new Error('Dedicated new local containers only');
 const db=new PrismaClient({datasources:{db:{url}}}),rollback=new Error('RLS probe rollback');
 try{
  expect(await db.anonymousSnapshot.count()).toBe(1);
  const service=new PrismaClient({datasources:{db:{url:url!.replace('postgres:synthetic-local-only@','service_role:synthetic-local-only@')}}});
  try{await expect(service.anonymousSnapshot.findMany()).rejects.toThrow();}finally{await service.$disconnect();}
  await expect(db.$transaction(async tx=>{
   await tx.$executeRaw`GRANT SELECT ON "AnonymousSnapshot" TO anon`;
   await tx.$executeRaw`SET LOCAL ROLE anon`;
   expect((await tx.$queryRaw<{n:bigint}[]>`SELECT count(*) AS n FROM "AnonymousSnapshot"`)[0].n).toBe(0n);
   throw rollback;
  })).rejects.toBe(rollback);
 }finally{await db.$disconnect();}
});

(url?it:it.skip)('API guards reject a mismatched marker before any limiter or personal write',async()=>{
 const u=new URL(url!);if(u.hostname!=='127.0.0.1'||!['55537','55536'].includes(u.port)||u.pathname!=='/postgres')throw new Error('Dedicated local containers only');
 const app=new PrismaClient({datasources:{db:{url:url!.replace('postgres:synthetic-local-only@','en66_app_stage:synthetic-local-only@')}}});
 const env={EN66_LOCAL_PERSISTENCE:'0',EN66_DATABASE_PROVIDER:'supabase',EN66_ENVIRONMENT:'preview',EN66_SYNTHETIC_DATA_ONLY:'1',EN66_DATABASE_NAME:'postgres',EN66_APP_ORIGIN:'https://synthetic.example.invalid',EN66_SUPABASE_PROJECT_REF:'abcdefghijklmnopqrst',EN66_SUPABASE_POOLER_HOST:'aws-0-ap-southeast-1.pooler.supabase.com',EN66_SUPABASE_CONNECTION_MODE:'transaction',EN66_SUPABASE_TARGET_ID:'00000000-0000-4000-8000-000000000017',EN66_RUNTIME_DATABASE_USER:'en66_app_stage',EN66_MIGRATION_DATABASE_USER:'en66_migrate_stage',EN66_BOOTSTRAP_OPERATOR_USER:'en66_bootstrap_stage',EN66_RETENTION_OPERATOR_USER:'en66_operator_stage',DATABASE_URL:'postgresql://en66_app_stage.abcdefghijklmnopqrst:synthetic@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?schema=public&sslmode=require&sslaccept=strict&pgbouncer=true',EN66_PRODUCTION_COLLECTION_APPROVED:'0'};
 // Inject only the actual LOCAL Prisma clients; never connect to the fixture's Supabase-looking URL.
 const state=globalThis as typeof globalThis & {en66LocalDb?:PrismaClient;en66OrganizerDb?:PrismaClient;en66HealthDb?:PrismaClient};
 const previous={...process.env},old={en66LocalDb:state.en66LocalDb,en66OrganizerDb:state.en66OrganizerDb,en66HealthDb:state.en66HealthDb};
 Object.assign(process.env,env);Object.assign(state,{en66LocalDb:app,en66OrganizerDb:app,en66HealthDb:app});
 try{
  const {NextRequest}=await import('next/server');const player=await import('../../src/app/api/player/[...path]/route');const organizer=await import('../../src/app/api/organizer/[...path]/route');const health=await import('../../src/app/api/health/route');
  const request=(path:string,method='GET')=>new NextRequest('https://synthetic.example.invalid/api/'+path,{method,headers:{host:'synthetic.example.invalid',origin:'https://synthetic.example.invalid','content-type':'application/json'},...(method!=='GET'?{body:'{}'}:{})});
  expect((await health.GET(request('health?check=ready'))).status).toBe(200);
  process.env.EN66_SUPABASE_TARGET_ID='00000000-0000-4000-8000-000000000099';const before=await app.requestLimit.count();
  expect((await player.GET(request('player/session'),{params:Promise.resolve({path:['session']})})).status).toBe(503);
  expect((await player.POST(request('player/registration','POST'),{params:Promise.resolve({path:['registration']})})).status).toBe(503);
  expect((await player.PATCH(request('player/preferences','PATCH'),{params:Promise.resolve({path:['preferences']})})).status).toBe(503);
  expect((await organizer.POST(request('organizer/login','POST'),{params:Promise.resolve({path:['login']})})).status).toBe(503);
  expect((await health.GET(request('health?check=ready'))).status).toBe(503);
  expect(await app.requestLimit.count()).toBe(before);expect(await app.participant.count()).toBe(0);
 }finally{Object.assign(state,old);for(const key of Object.keys(env)){if(previous[key]===undefined)delete process.env[key];else process.env[key]=previous[key];}await app.$disconnect();}
});

(url?it:it.skip)('manual permission setup rejects a different project or target before applying grants',async()=>{
 const u=new URL(url!);if(u.hostname!=='127.0.0.1'||!['55537','55536'].includes(u.port)||u.pathname!=='/postgres'||u.username!=='postgres')throw new Error('Dedicated local containers only');
 const {execFile}=await import('node:child_process');const {promisify}=await import('node:util');const exec=promisify(execFile);
 for(const [project,target] of [['otherprojectabcdefgh','00000000-0000-4000-8000-000000000017'],['abcdefghijklmnopqrst','00000000-0000-4000-8000-000000000099']]){
  const args=['-X','-h','127.0.0.1','-p',u.port,'-U','postgres','-d','postgres','-v','ON_ERROR_STOP=1','-v','migration_role=en66_migrate_stage','-v','runtime_role=en66_app_stage','-v','bootstrap_role=en66_bootstrap_stage','-v','operator_role=en66_operator_stage','-v','project_ref='+project,'-v','target_id='+target,'-f','scripts/supabase-permissions.sql'];
  await expect(exec('psql',args,{env:{...process.env,PGPASSWORD:'synthetic-local-only'}})).rejects.toMatchObject({code:3,stderr:expect.stringContaining('Synthetic target marker required')});
 }
});
