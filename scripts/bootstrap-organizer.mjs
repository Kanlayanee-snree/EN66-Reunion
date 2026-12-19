import {isSupabaseHost,supabaseTarget,assertSupabaseIdentity} from '../src/features/server/database-target.ts';
// No account is created without an explicit target, role and stdin passphrase.
import {PrismaClient} from '@prisma/client';
import {hashPassword,productionBootstrapAuthorized} from '../src/features/server/organizer.ts';
let url;try{url=new URL(process.env.DATABASE_URL??'http://invalid');}catch{console.error('Invalid database configuration');process.exit(1);}
if(isSupabaseHost(url.hostname)&&process.env.EN66_DATABASE_PROVIDER!=='supabase')throw new Error('Explicit Supabase provider required');
const local=process.env.EN66_LOCAL_PERSISTENCE==='1'&&url.hostname==='127.0.0.1'&&url.port==='55489'&&url.pathname==='/en66_m162_test';
const protectedDatabase=(['127.0.0.1','localhost'].includes(url.hostname)&&url.port==='55489')||(url.searchParams.get('sslmode')==='require'&&url.searchParams.get('sslaccept')==='strict');
const preview=protectedDatabase&&process.env.EN66_ENVIRONMENT==='preview'&&process.env.EN66_SYNTHETIC_DATA_ONLY==='1'&&process.env.EN66_DATABASE_NAME?.startsWith('en66_preview_')&&url.pathname==='/'+process.env.EN66_DATABASE_NAME&&process.env.EN66_CONFIRM_DATABASE===process.env.EN66_DATABASE_NAME;
const production=productionBootstrapAuthorized({url,confirmation:process.env.EN66_CONFIRM_DATABASE,operator:process.env.EN66_BOOTSTRAP_OPERATOR_USER,approvalReference:process.env.EN66_BOOTSTRAP_APPROVAL_REFERENCE,explicitFlag:process.argv.includes('--authorized-production-bootstrap')});
const supabase=process.env.EN66_DATABASE_PROVIDER==='supabase'?supabaseTarget(process.env,'bootstrap'):null;
const syntheticSupabase=Boolean(supabase&&supabase.environment==='preview'&&supabase.syntheticOnly===true&&process.argv.includes('--authorized-synthetic-supabase')&&process.env.EN66_CONFIRM_TARGET_ID===supabase.targetId&&(process.env.EN66_BOOTSTRAP_APPROVAL_REFERENCE?.trim().length??0)>=8);
const productionSupabase=Boolean(supabase&&supabase.environment==='production'&&supabase.syntheticOnly===false&&process.argv.includes('--authorized-production-supabase')&&process.env.EN66_CONFIRM_TARGET_ID===supabase.targetId&&(process.env.EN66_BOOTSTRAP_APPROVAL_REFERENCE?.trim().length??0)>=8);
if(process.env.EN66_DATABASE_PROVIDER==='supabase'&&!syntheticSupabase&&!productionSupabase)throw new Error('Explicit synthetic or authorized production Supabase target required');
if(!local&&!preview&&!production&&!syntheticSupabase&&!productionSupabase)throw new Error('Explicit synthetic target or separately authorized production bootstrap required');
const [username,role]=process.argv.slice(2).filter(value=>!value.startsWith('--'));
if(!((production||productionSupabase)?/^[a-z0-9][a-z0-9_-]{2,79}$/:/^synthetic-[a-z0-9-]{1,80}$/).test(username??'')||!['admin','analyst','draw_admin'].includes(role))throw new Error('Explicit valid username and role required');
let input='';for await(const chunk of process.stdin){input+=chunk;if(input.length>258)throw new Error('Passphrase too long');}
const db=new PrismaClient();
try{
 if(syntheticSupabase||productionSupabase)await assertSupabaseIdentity(db,supabase);
 const identity=await db.$queryRaw`SELECT current_database() AS name, inet_server_port() AS port,current_user AS username`;
 if(identity[0]?.name!==url.pathname.slice(1)||(local&&identity[0]?.port!==55489)||(production&&identity[0]?.username!==process.env.EN66_BOOTSTRAP_OPERATOR_USER))throw new Error('Database identity mismatch');
 await db.organizer.create({data:{username,role,passwordHash:await hashPassword(input.replace(/\r?\n$/,''))},select:{id:true}});
 console.log('Organizer created for the explicitly confirmed target. No credential printed.');
}catch{console.error('Bootstrap failed; review target, privileges, passphrase policy and duplicate username. No private values logged.');process.exitCode=1;}
finally{await db.$disconnect();}
