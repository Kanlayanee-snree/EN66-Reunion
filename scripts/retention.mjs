import {isSupabaseHost,supabaseTarget} from '../src/features/server/database-target.ts';
import {PrismaClient} from '@prisma/client';
import {runRetention} from '../src/features/server/privacy-operations.ts';
let url;try{url=new URL(process.env.DATABASE_URL??'http://invalid');}catch{console.error('Invalid database configuration');process.exit(1);}
if(isSupabaseHost(url.hostname)&&process.env.EN66_DATABASE_PROVIDER!=='supabase')throw new Error('Explicit Supabase provider required');
const name=url.pathname.slice(1),execute=process.argv.includes('--execute');
const isolated=url.hostname==='127.0.0.1'&&url.port==='55489'&&/^en66_master_ops_[a-z0-9]+$/.test(name);
const authorizedProduction=process.argv.includes('--authorized-production-operator')&&/^en66_production_[a-z0-9_]+$/.test(name)&&process.env.EN66_CONFIRM_DATABASE===name&&
 /^en66_operator_[a-z0-9_]+$/.test(url.username)&&url.username===process.env.EN66_RETENTION_OPERATOR_USER&&url.searchParams.get('sslmode')==='require'&&url.searchParams.get('sslaccept')==='strict'&&
 (process.env.EN66_RETENTION_APPROVAL_REFERENCE?.length??0)>=8&&process.env.EN66_RETENTION_ACKNOWLEDGEMENT==='DELETE_EN66_PERSONAL_DATA_AFTER_90_DAYS';
const supabase=process.env.EN66_DATABASE_PROVIDER==='supabase'?supabaseTarget(process.env,'retention'):null;
const syntheticSupabase=Boolean(supabase&&supabase.environment==='preview'&&supabase.syntheticOnly===true&&process.argv.includes('--authorized-synthetic-supabase')&&process.env.EN66_CONFIRM_TARGET_ID===supabase.targetId&&(process.env.EN66_RETENTION_APPROVAL_REFERENCE?.trim().length??0)>=8);
const productionSupabase=Boolean(supabase&&supabase.environment==='production'&&supabase.syntheticOnly===false&&process.argv.includes('--authorized-production-supabase')&&process.env.EN66_CONFIRM_TARGET_ID===supabase.targetId&&(process.env.EN66_RETENTION_APPROVAL_REFERENCE?.trim().length??0)>=8&&process.env.EN66_RETENTION_ACKNOWLEDGEMENT==='DELETE_EN66_PERSONAL_DATA_AFTER_90_DAYS');
if(process.env.EN66_DATABASE_PROVIDER==='supabase'&&!syntheticSupabase&&!productionSupabase)throw new Error('Explicit synthetic or authorized production Supabase target required');
if(!isolated&&!authorizedProduction&&!syntheticSupabase&&!productionSupabase)throw new Error('Dedicated synthetic database or separately authorized production operator required');
const db=new PrismaClient();
try{
 const result=await runRetention(db,{execute,confirmDatabase:process.env.EN66_CONFIRM_DATABASE,...((syntheticSupabase||productionSupabase)?{supabaseAuthorization:{target:supabase,confirmation:process.env.EN66_CONFIRM_TARGET_ID,approvalReference:process.env.EN66_RETENTION_APPROVAL_REFERENCE,explicitFlag:true,...(productionSupabase?{acknowledgement:process.env.EN66_RETENTION_ACKNOWLEDGEMENT}:{})}}:{}),...(authorizedProduction?{productionAuthorization:{databaseName:name,operatorUser:process.env.EN66_RETENTION_OPERATOR_USER,approvalReference:process.env.EN66_RETENTION_APPROVAL_REFERENCE,acknowledgement:'DELETE_EN66_PERSONAL_DATA_AFTER_90_DAYS'}}:{})});
 console.log(JSON.stringify(result));
}catch{console.error('Retention failed. No credential or personal contents logged. Review database identity, authorization and policy.');process.exitCode=1;}
finally{await db.$disconnect();}
