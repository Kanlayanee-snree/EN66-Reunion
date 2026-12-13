import {it,expect,vi} from 'vitest';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {runMigration,resolvePrismaCli,expectedMigrations} from '../../scripts/migrate-supabase.mjs';
const ref='abcdefghijklmnopqrst';
const env={EN66_DATABASE_PROVIDER:'supabase',EN66_LOCAL_PERSISTENCE:'0',EN66_ENVIRONMENT:'preview',EN66_SYNTHETIC_DATA_ONLY:'1',EN66_DATABASE_NAME:'postgres',EN66_SUPABASE_PROJECT_REF:ref,EN66_SUPABASE_CONNECTION_MODE:'direct',EN66_SUPABASE_TARGET_ID:'00000000-0000-4000-8000-000000000017',EN66_RUNTIME_DATABASE_USER:'en66_app_stage',EN66_MIGRATION_DATABASE_USER:'en66_migrate_stage',EN66_BOOTSTRAP_OPERATOR_USER:'en66_bootstrap_stage',EN66_RETENTION_OPERATOR_USER:'en66_operator_stage',EN66_CONFIRM_TARGET_ID:'00000000-0000-4000-8000-000000000017',EN66_MIGRATION_APPROVAL_REFERENCE:'synthetic-unit-approval',DATABASE_URL:`postgresql://en66_migrate_stage:synthetic-secret%21@db.${ref}.supabase.co:5432/postgres?schema=public&sslmode=require&sslaccept=strict`};
const args=['--authorized-synthetic-supabase'];
function harness(){
 const expected=expectedMigrations();const complete=expected.map(v=>({migration_name:v.name,checksum:v.checksum,finished_at:new Date(),rolled_back_at:null}));
 let completed=false;const db={$disconnect:vi.fn(async()=>{}),$queryRaw:vi.fn(async(strings:TemplateStringsArray)=>{
  const query=strings.join('');if(query.includes('to_regclass'))return [{ledger:completed?'_prisma_migrations':null}];if(query.includes('pg_class'))return [{n:0n}];return complete;
 })};
 const spawn=vi.fn(()=>{completed=true;return {status:0,signal:null,error:undefined,stdout:'',stderr:''};});
 const verifyIdentity=vi.fn(async()=>{}),write=vi.fn(),error=vi.fn(),makeClient=vi.fn(()=>db);
 return {db,spawn,verifyIdentity,write,error,makeClient,options:{env,args,makeClient,verifyIdentity,spawn,write,error}};
}
it('resolves the real local executable declared by Prisma6 package metadata',()=>{
 const pkg=createRequire(import.meta.url).resolve('prisma/package.json');const metadata=JSON.parse(readFileSync(pkg,'utf8'));
 expect(resolvePrismaCli()).toBe(resolve(dirname(pkg),metadata.bin.prisma));
});
it('dry-run verifies identity/history but never resolves or spawns the CLI',async()=>{
 const h=harness(),resolveCli=vi.fn(()=>{throw new Error('must not resolve');});
 expect(await runMigration({...h.options,resolveCli})).toBe(0);expect(h.verifyIdentity).toHaveBeenCalledOnce();expect(h.spawn).not.toHaveBeenCalled();expect(resolveCli).not.toHaveBeenCalled();expect(h.db.$disconnect).toHaveBeenCalledOnce();
});
it('execute uses the installed executable and verifies real history after success',async()=>{
 const h=harness();expect(await runMigration({...h.options,args:[...args,'--execute']})).toBe(0);
 expect(h.spawn.mock.calls[0]?.[1]).toEqual([resolvePrismaCli(),'migrate','deploy']);expect(h.db.$queryRaw).toHaveBeenCalled();expect(h.db.$disconnect).toHaveBeenCalledOnce();
});
it('authorization/identity failure never starts a migration and does not leak credentials',async()=>{
 for(const patch of [{args:['--execute']},{env:{...env,EN66_ENVIRONMENT:'production'}},{env:{...env,EN66_CONFIRM_TARGET_ID:'wrong'}},{verifyIdentity:async()=>{throw new Error(env.DATABASE_URL);}}]){
  const h=harness();expect(await runMigration({...h.options,args:[...args,'--execute'],...patch})).toBe(1);expect(h.spawn).not.toHaveBeenCalled();expect(JSON.stringify(h.error.mock.calls)).not.toContain('synthetic-secret');expect(JSON.stringify(h.error.mock.calls)).not.toContain('postgresql://');
 }
});
it('blocks partial/unresolved or mismatched migration history before execution',async()=>{
 for(const mode of ['partial','unfinished','checksum','rolled-back','unexpected-tables']){
  const h=harness();h.db.$queryRaw.mockImplementation(async(strings:TemplateStringsArray)=>strings.join('').includes('to_regclass')?[{ledger:mode==='unexpected-tables'?null:'_prisma_migrations'}]:mode==='unexpected-tables'?[{n:1n}]:mode==='partial'?[]:expectedMigrations().map(v=>({migration_name:v.name,checksum:mode==='checksum'?'wrong':v.checksum,finished_at:mode==='unfinished'?null:new Date(),rolled_back_at:mode==='rolled-back'?new Date():null})));
  expect(await runMigration({...h.options,args:[...args,'--execute']})).toBe(1);expect(h.spawn).not.toHaveBeenCalled();expect(JSON.stringify(h.error.mock.calls)).toContain('migration-preflight');
 }
});
it('distinguishes CLI resolution, launch, signal, migration and verification failures safely',async()=>{
 for(const [kind,patch,phase] of [
  ['resolve',{resolveCli:()=>{throw Object.assign(new Error(env.DATABASE_URL),{code:'MODULE_NOT_FOUND'});}},'cli-resolution'],
  ['launch',{spawn:()=>({status:null,signal:null,error:Object.assign(new Error(env.DATABASE_URL),{code:'ENOENT'})})},'subprocess-launch'],
  ['signal',{spawn:()=>({status:null,signal:'SIGTERM'})},'migration-execution'],
  ['timeout',{spawn:()=>({status:null,signal:'SIGTERM',error:Object.assign(new Error(env.DATABASE_URL),{code:'ETIMEDOUT'})})},'migration-execution'],
  ['failure',{spawn:()=>({status:1,stdout:env.DATABASE_URL,stderr:'Error: P3018 '+env.DATABASE_URL})},'migration-execution'],
  ['verify',{spawn:()=>({status:0,stdout:'done'})},'migration-verification'],
 ] as const){
  const h=harness();expect(await runMigration({...h.options,args:[...args,'--execute'],...patch})).toBe(1);
  const output=JSON.stringify(h.error.mock.calls);expect(output,kind).toContain(phase);expect(output).not.toContain('synthetic-secret');expect(output).not.toContain('postgresql://');expect(h.db.$disconnect).toHaveBeenCalledOnce();
 }
});
