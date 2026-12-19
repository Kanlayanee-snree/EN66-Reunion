import {assertConfiguredDatabase} from '../../../features/server/database-target';
import {NextRequest,NextResponse} from 'next/server';
import {PrismaClient} from '@prisma/client';
import {serverEnvironment} from '../../../features/server/environment';
import {isDemoServer} from '../../../features/server/demo-mode';
export const dynamic='force-dynamic';
const globalDb=globalThis as typeof globalThis & {en66HealthDb?:PrismaClient};
export async function GET(req:NextRequest){
 if(isDemoServer(process.env))return new NextResponse('Not found',{status:404});
 const headers={'Cache-Control':'no-store','X-Robots-Tag':'noindex'};
 if(req.nextUrl.searchParams.get('check')!=='ready')return NextResponse.json({status:'alive'},{headers});
 const cfg=serverEnvironment(process.env);
 if(!cfg){console.error(JSON.stringify({event:'health_unavailable',stage:'env'}));return NextResponse.json({status:'unavailable'},{status:503,headers});}
 try{const db=globalDb.en66HealthDb??=new PrismaClient({datasources:{db:{url:cfg.url}}});await assertConfiguredDatabase(db,cfg);await db.$queryRaw`SELECT 1`;return NextResponse.json({status:'ready'},{headers});}catch(err){const e=err as {code?:string;name?:string;message?:string};const safe=String(e?.message??'').replace(/postgres(ql)?:\/\/\S+/gi,'[REDACTED]').slice(0,240);console.error(JSON.stringify({event:'health_unavailable',stage:'db',name:e?.name,code:e?.code,message:safe}));return NextResponse.json({status:'unavailable'},{status:503,headers});}
}
