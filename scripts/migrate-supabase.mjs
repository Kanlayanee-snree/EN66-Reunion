// Manual synthetic migrations only; never part of Vercel's build or a repair tool.
import {PrismaClient} from '@prisma/client';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readdirSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {supabaseTarget,assertSupabaseIdentity} from '../src/features/server/database-target.ts';
export function resolvePrismaCli(){return createRequire(import.meta.url).resolve('prisma/build/index.js');}
export function expectedMigrations(){
 const root=new URL('../prisma/migrations/',import.meta.url);
 const entries=readdirSync(root,{withFileTypes:true}).filter(v=>v.isDirectory()&&/^\d+_/.test(v.name)).sort((a,b)=>a.name.localeCompare(b.name));
 if(entries.length!==14)throw new Error('Approved14 migration manifest required');
 return entries.map(v=>({name:v.name,checksum:createHash('sha256').update(readFileSync(new URL(v.name+'/migration.sql',root))).digest('hex')}));
}
async function historyState(db,expected){
 const [table]=await db.$queryRaw`SELECT to_regclass('public."_prisma_migrations"')::text AS ledger`;
 if(!table?.ledger){
  const [tables]=await db.$queryRaw`SELECT count(*) AS n FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind IN ('r','p')`;
  if(Number(tables?.n)!==0)throw new Error('Unexpected public tables before migration');
  return 'empty';
 }
 const rows=await db.$queryRaw`SELECT migration_name,checksum,finished_at,rolled_back_at FROM public."_prisma_migrations"`;
 if(rows.length!==expected.length||expected.some(v=>rows.filter(r=>r.migration_name===v.name&&r.checksum===v.checksum&&r.finished_at!==null&&r.rolled_back_at===null).length!==1))throw new Error('Partial or unverified migration history; manual review required');
 return 'complete';
}
function safeFailure(phase,error,result){
 const diagnostic={event:'en66_migration_gate_failure',phase,message:phase==='configuration'?'Explicit synthetic migration target authorization required':'Migration stopped; inspect this phase using read-only checks. No repair attempted.'};
 const codes=new Set(['MODULE_NOT_FOUND','ERR_PACKAGE_PATH_NOT_EXPORTED','ENOENT','EACCES','EPERM','ETIMEDOUT','ENOBUFS']);
 if(codes.has(error?.code)||/^P\d{4}$/.test(error?.code??''))diagnostic.code=error.code;
 if(Number.isInteger(result?.status))diagnostic.exitStatus=result.status;
 if(['SIGTERM','SIGKILL','SIGINT','SIGABRT'].includes(result?.signal))diagnostic.signal=result.signal;
 const match=typeof result?.stderr==='string'?result.stderr.match(/\bError:\s*(P\d{4})\b/):null;
 if(match)diagnostic.prismaCode=match[1];
 return JSON.stringify(diagnostic);
}
/** Dependency seams are for tests; the CLI exposes no identity/URL override or bypass flags. */
export async function runMigration({env=process.env,args=process.argv.slice(2),makeClient=url=>new PrismaClient({datasources:{db:{url}}}),verifyIdentity=assertSupabaseIdentity,resolveCli=resolvePrismaCli,spawn=spawnSync,write=console.log,error=console.error}={}){
 let phase='configuration',db,result;
 try{
  const target=supabaseTarget(env,'migration');
  if(!target||!args.includes('--authorized-synthetic-supabase')||env.EN66_CONFIRM_TARGET_ID!==target.targetId||(env.EN66_MIGRATION_APPROVAL_REFERENCE?.trim().length??0)<8)throw new Error('Authorization required');
  const expected=expectedMigrations();
  phase='identity';db=makeClient(target.url);await verifyIdentity(db,target);
  phase='migration-preflight';await historyState(db,expected);
  if(!args.includes('--execute')){write('Synthetic migration identity and history verified. Dry-run only; no migration executed.');return 0;}
  phase='cli-resolution';const cli=resolveCli();
  phase='subprocess-launch';write('Verified local Prisma CLI starting migrate deploy. Child output is not forwarded to protect credentials.');
  result=spawn(process.execPath,[cli,'migrate','deploy'],{stdio:'pipe',encoding:'utf8',timeout:180000,maxBuffer:1024*1024,env:{...env,DATABASE_URL:target.url}});
  if(result.error){if(['ETIMEDOUT','ENOBUFS'].includes(result.error.code)||result.signal)phase='migration-execution';throw result.error;}
  phase='migration-execution';if(result.status!==0||result.signal)throw new Error('Migration process unsuccessful');
  phase='migration-verification';await verifyIdentity(db,target);if(await historyState(db,expected)!=='complete')throw new Error('Migration history incomplete');
  write('Verified14 completed migrations with matching checksums; no unfinished or rolled-back entries.');return 0;
 }catch(failure){error(safeFailure(phase,failure,result));return 1;}
 finally{if(db){try{await db.$disconnect();}catch{error(safeFailure('disconnect'));}}}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)process.exitCode=await runMigration();
