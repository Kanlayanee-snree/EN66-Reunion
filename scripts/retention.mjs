import {PrismaClient} from '@prisma/client';
import {runRetention} from '../src/features/server/privacy-operations.ts';
let url;try{url=new URL(process.env.DATABASE_URL??'http://invalid');}catch{console.error('Invalid database configuration');process.exit(1);}
const name=url.pathname.slice(1),execute=process.argv.includes('--execute');
const isolated=url.hostname==='127.0.0.1'&&url.port==='55489'&&/^en66_master_ops_[a-z0-9]+$/.test(name);
const authorizedProduction=process.argv.includes('--authorized-production-operator')&&/^en66_production_[a-z0-9_]+$/.test(name)&&process.env.EN66_CONFIRM_DATABASE===name&&
 /^en66_operator_[a-z0-9_]+$/.test(url.username)&&url.username===process.env.EN66_RETENTION_OPERATOR_USER&&url.searchParams.get('sslmode')==='require'&&url.searchParams.get('sslaccept')==='strict'&&
 (process.env.EN66_RETENTION_APPROVAL_REFERENCE?.length??0)>=8&&process.env.EN66_RETENTION_ACKNOWLEDGEMENT==='DELETE_EN66_PERSONAL_DATA_AFTER_90_DAYS';
if(!isolated&&!authorizedProduction)throw new Error('Dedicated synthetic database or separately authorized production operator required');
const db=new PrismaClient();
try{
 const result=await runRetention(db,{execute,confirmDatabase:process.env.EN66_CONFIRM_DATABASE,...(authorizedProduction?{productionAuthorization:{databaseName:name,operatorUser:process.env.EN66_RETENTION_OPERATOR_USER,approvalReference:process.env.EN66_RETENTION_APPROVAL_REFERENCE,acknowledgement:'DELETE_EN66_PERSONAL_DATA_AFTER_90_DAYS'}}:{})});
 console.log(JSON.stringify(result));
}catch{console.error('Retention failed. No credential or personal contents logged. Review database identity, authorization and policy.');process.exitCode=1;}
finally{await db.$disconnect();}
