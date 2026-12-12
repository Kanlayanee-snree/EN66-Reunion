// Manual, separately credentialed synthetic migration tool. Never part of Vercel's build.
import {PrismaClient} from '@prisma/client';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import {supabaseTarget,assertSupabaseIdentity} from '../src/features/server/database-target.ts';
const target=supabaseTarget(process.env,'migration');
if(!target||!process.argv.includes('--authorized-synthetic-supabase')||process.env.EN66_CONFIRM_TARGET_ID!==target.targetId||(process.env.EN66_MIGRATION_APPROVAL_REFERENCE?.trim().length??0)<8)throw new Error('Explicit synthetic migration target authorization required');
const db=new PrismaClient({datasources:{db:{url:target.url}}});
try{
 await assertSupabaseIdentity(db,target);
 if(process.argv.includes('--execute')){
  const cli=createRequire(import.meta.url).resolve('prisma');
  const result=spawnSync(process.execPath,[cli,'migrate','deploy'],{stdio:'inherit',env:{...process.env,DATABASE_URL:target.url}});
  if(result.error||result.status!==0)throw new Error('Migration unsuccessful');
 }else console.log('Synthetic migration identity verified. Dry-run only; no migration executed.');
}catch{console.error('Migration gate failed. Review identity, privileges and authorization; no credential logged.');process.exitCode=1;}
finally{await db.$disconnect();}
