import {it,expect} from 'vitest';
import {supabaseTarget,assertSupabaseIdentity} from './database-target';
import {serverEnvironment} from './environment';
const ref='abcdefghijklmnopqrst';
export const fixture={EN66_DATABASE_PROVIDER:'supabase',EN66_ENVIRONMENT:'preview',EN66_SYNTHETIC_DATA_ONLY:'1',EN66_DATABASE_NAME:'postgres',EN66_APP_ORIGIN:'https://synthetic.example.invalid',EN66_SUPABASE_PROJECT_REF:ref,EN66_SUPABASE_POOLER_HOST:'aws-0-ap-southeast-1.pooler.supabase.com',EN66_SUPABASE_CONNECTION_MODE:'transaction',EN66_SUPABASE_TARGET_ID:'00000000-0000-4000-8000-000000000017',EN66_RUNTIME_DATABASE_USER:'en66_app_stage',EN66_MIGRATION_DATABASE_USER:'en66_migrate_stage',EN66_BOOTSTRAP_OPERATOR_USER:'en66_bootstrap_stage',EN66_RETENTION_OPERATOR_USER:'en66_operator_stage',DATABASE_URL:`postgresql://en66_app_stage.${ref}:synthetic@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?schema=public&sslmode=require&sslaccept=strict&pgbouncer=true`};
it('accepts explicit synthetic Supabase runtime and bounds its serverless pool',()=>{
 expect(supabaseTarget(fixture,'runtime')).toMatchObject({role:'en66_app_stage',projectRef:ref,purpose:'runtime'});
 expect(serverEnvironment(fixture)).toMatchObject({mode:'preview',databaseTarget:{projectRef:ref}});
 expect(new URL(serverEnvironment(fixture)!.url).searchParams.get('connection_limit')).toBe('1');
});
it('rejects wrong/ambiguous Supabase targets without opening ordinary PostgreSQL guards',()=>{
 for(const patch of [{EN66_LOCAL_PERSISTENCE:'1'},{EN66_ENVIRONMENT:'production'},{EN66_SYNTHETIC_DATA_ONLY:'0'},{EN66_DATABASE_PROVIDER:''},{EN66_SUPABASE_PROJECT_REF:'wrong'},{EN66_SUPABASE_TARGET_ID:''},{EN66_MIGRATION_DATABASE_USER:'en66_app_stage'},...['postgres','service_role','en66_operator_stage'].map(role=>({EN66_RUNTIME_DATABASE_USER:role}))])expect(serverEnvironment({...fixture,...patch})).toBeNull();
 for(const change of [(s:string)=>s.replace(ref,'otherprojectabcdefghij'),(s:string)=>s.replace('aws-0-ap-southeast-1','aws-1-ap-southeast-1'),(s:string)=>s.replace('/postgres?','/other?'),(s:string)=>s.replace('sslmode=require','sslmode=disable'),(s:string)=>s.replace('sslaccept=strict','sslaccept=accept_invalid_certs'),(s:string)=>s.replace('pgbouncer=true','pgbouncer=false'),(s:string)=>s+'&sslmode=require',(s:string)=>s+'&options=unsafe',(s:string)=>s.replace('schema=public','schema=auth'),(s:string)=>s+'#ignored'])expect(serverEnvironment({...fixture,DATABASE_URL:change(fixture.DATABASE_URL)})).toBeNull();
 expect(serverEnvironment({...fixture,EN66_DATABASE_PROVIDER:'postgresql'})).toBeNull();
});
it('distinguishes direct/session usernames and prohibits transaction-mode operators',()=>{
 const session={...fixture,EN66_SUPABASE_CONNECTION_MODE:'session',DATABASE_URL:fixture.DATABASE_URL.replace(':6543/',':5432/').replace('&pgbouncer=true','')};
 expect(supabaseTarget(session,'runtime')).not.toBeNull();
 const direct={...session,EN66_SUPABASE_CONNECTION_MODE:'direct',DATABASE_URL:`postgresql://en66_app_stage:synthetic@db.${ref}.supabase.co:5432/postgres?schema=public&sslmode=require&sslaccept=strict`};
 expect(supabaseTarget(direct,'runtime')).not.toBeNull();
 expect(supabaseTarget({...direct,DATABASE_URL:direct.DATABASE_URL.replace('en66_app_stage:','en66_app_stage.'+ref+':')},'runtime')).toBeNull();
 expect(supabaseTarget({...fixture,DATABASE_URL:fixture.DATABASE_URL.replace('en66_app_stage.','en66_operator_stage.')},'retention')).toBeNull();
 expect(supabaseTarget({...session,DATABASE_URL:session.DATABASE_URL.replace('en66_app_stage.','en66_operator_stage.')},'retention')).toMatchObject({role:'en66_operator_stage'});
});
it('checks actual PostgreSQL identity and protected marker rather than trusting environment labels',async()=>{
 const target=supabaseTarget(fixture,'runtime')!;
 const valid={database:'postgres',role:'en66_app_stage',sessionRole:'en66_app_stage',schema:'public',projectRef:ref,targetId:fixture.EN66_SUPABASE_TARGET_ID,environment:'preview',syntheticOnly:true,owner:'en66_migrate_stage',unsafeRole:false,member:false,ownsApplication:false};
 const query=(row:Record<string,unknown>)=>({$queryRaw:async()=>[row]});
 await expect(assertSupabaseIdentity(query(valid),target)).resolves.toBeUndefined();
 for(const patch of [{database:'other'},{role:'en66_app_stage.'+ref},{sessionRole:'postgres'},{targetId:'other'},{projectRef:'other'},{environment:'production'},{syntheticOnly:false},{owner:'postgres'},{unsafeRole:true},{member:true},{ownsApplication:true},{schema:'auth'}])await expect(assertSupabaseIdentity(query({...valid,...patch}),target)).rejects.toThrow('Database target identity mismatch');
 await expect(assertSupabaseIdentity(query({}),target)).rejects.toThrow();
});

it('requires exact synthetic operator approval and refuses another provider or purpose',async()=>{
 const {syntheticOperatorAuthorized}=await import('./privacy-operations');
 const target={...supabaseTarget(fixture,'runtime')!,purpose:'retention' as const,role:'en66_operator_stage'};
 const authorization={target,confirmation:target.targetId,approvalReference:'synthetic-only-approval',explicitFlag:true};
 expect(syntheticOperatorAuthorized(authorization)).toBe(true);
 for(const patch of [{explicitFlag:false},{confirmation:'wrong'},{approvalReference:''},{target:{...target,purpose:'runtime' as const}},{target:{...target,provider:'postgresql' as 'supabase'}}])expect(syntheticOperatorAuthorized({...authorization,...patch})).toBe(false);
});

it('Node22 tool loader resolves real server imports and all privileged CLIs deny unapproved targets',async()=>{
 const {execFile}=await import('node:child_process');const {promisify}=await import('node:util');const exec=promisify(execFile);
 const args=['--experimental-strip-types','--loader','./scripts/server-tool-loader.mjs'];
 expect((await exec(process.execPath,[...args,'--input-type=module','-e',"import {retentionDue} from './src/features/server/privacy-operations.ts';if(retentionDue(null,new Date()))process.exit(1);console.log('loader-ok')"])).stdout).toContain('loader-ok');
 for(const name of ['migrate-supabase','bootstrap-organizer','retention']){
  await expect(exec(process.execPath,[...args,'scripts/'+name+'.mjs'],{env:{...process.env,DATABASE_URL:'postgresql://blocked@127.0.0.1:1/postgres',EN66_DATABASE_PROVIDER:'supabase',EN66_ENVIRONMENT:'production'}})).rejects.toMatchObject({code:1,stderr:expect.stringMatching(/Explicit synthetic .*required/)});
 }
},15000);

it('does not let a named-database production bootstrap bypass Supabase synthetic-only targeting',async()=>{
 const {productionBootstrapAuthorized}=await import('./organizer');
 expect(productionBootstrapAuthorized({url:new URL('postgresql://en66_bootstrap_stage:synthetic@db.abcdefghijklmnopqrst.supabase.co:5432/en66_production_fixture?sslmode=require&sslaccept=strict'),confirmation:'en66_production_fixture',operator:'en66_bootstrap_stage',approvalReference:'synthetic-only-reference',explicitFlag:true})).toBe(false);
});

it('accepts Supabase production only when all fail-closed privacy, policy, and DB marker checks pass',async()=>{
 const prod={
  ...fixture,
  EN66_ENVIRONMENT:'production',
  EN66_SYNTHETIC_DATA_ONLY:'0',
  EN66_DATA_POLICY_VERSION:'m19.2',
  EN66_PRODUCTION_COLLECTION_APPROVED:'1',
  EN66_RETENTION_POLICY_APPROVED:'1',
  EN66_PRIVACY_APPROVAL_REFERENCE:'owner-approval-ref-01',
  EN66_PRIVACY_NOTICE_VERSION:'en66-notice-v1',
  EN66_PRIVACY_NOTICE_TEXT:'Synthetic unit-test fixture for the production privacy notice validation gate. No real participant data is collected by this test.',
  EN66_APP_ORIGIN:'https://en66-reunion.example',
 };
 const target=supabaseTarget(prod,'runtime');
 expect(target).toMatchObject({provider:'supabase',purpose:'runtime',environment:'production',syntheticOnly:false});
 expect(serverEnvironment(prod)).toMatchObject({mode:'production',noticeVersion:'en66-notice-v1',databaseTarget:{environment:'production',syntheticOnly:false}});
 for(const key of ['EN66_DATA_POLICY_VERSION','EN66_PRODUCTION_COLLECTION_APPROVED','EN66_RETENTION_POLICY_APPROVED','EN66_PRIVACY_APPROVAL_REFERENCE','EN66_PRIVACY_NOTICE_VERSION','EN66_PRIVACY_NOTICE_TEXT']){
  expect(serverEnvironment({...prod,[key]:''})).toBeNull();
 }
 expect(serverEnvironment({...prod,EN66_SYNTHETIC_DATA_ONLY:'1'})).toBeNull();
 expect(serverEnvironment({...prod,EN66_PRIVACY_NOTICE_VERSION:'local-synthetic-v1'})).toBeNull();
 const prodRow={database:'postgres',role:'en66_app_stage',sessionRole:'en66_app_stage',schema:'public',projectRef:ref,targetId:prod.EN66_SUPABASE_TARGET_ID,environment:'production',syntheticOnly:false,owner:'en66_migrate_stage',unsafeRole:false,member:false,ownsApplication:false};
 const query=(row:Record<string,unknown>)=>({$queryRaw:async()=>[row]});
 await expect(assertSupabaseIdentity(query(prodRow),target!)).resolves.toBeUndefined();
 await expect(assertSupabaseIdentity(query({...prodRow,environment:'preview',syntheticOnly:true}),target!)).rejects.toThrow('Database target identity mismatch');
});

it('allows Supabase production retention operator only with explicit acknowledgement and rejects preview mismatch',async()=>{
 const {supabaseOperatorAuthorized}=await import('./privacy-operations');
 const prod={
  ...fixture,
  EN66_ENVIRONMENT:'production',
  EN66_SYNTHETIC_DATA_ONLY:'0',
  EN66_DATA_POLICY_VERSION:'m19.2',
  EN66_PRODUCTION_COLLECTION_APPROVED:'1',
  EN66_RETENTION_POLICY_APPROVED:'1',
  EN66_PRIVACY_APPROVAL_REFERENCE:'owner-approval-ref-01',
  EN66_PRIVACY_NOTICE_VERSION:'en66-notice-v1',
  EN66_PRIVACY_NOTICE_TEXT:'Synthetic unit-test fixture for the production privacy notice validation gate. No real participant data is collected by this test.',
  EN66_SUPABASE_CONNECTION_MODE:'session',
  DATABASE_URL:`postgresql://en66_operator_stage.${ref}:synthetic@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres?schema=public&sslmode=require&sslaccept=strict`,
 };
 const target=supabaseTarget(prod,'retention')!;
 expect(target).toMatchObject({environment:'production',syntheticOnly:false,purpose:'retention'});
 expect(supabaseOperatorAuthorized({target,confirmation:target.targetId,approvalReference:'owner-approval-ref-01',explicitFlag:true})).toBe(false);
 expect(supabaseOperatorAuthorized({target,confirmation:target.targetId,approvalReference:'owner-approval-ref-01',explicitFlag:true,acknowledgement:'DELETE_EN66_PERSONAL_DATA_AFTER_90_DAYS'})).toBe(true);
});
