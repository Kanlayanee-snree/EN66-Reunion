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
 const cfg=serverEnvironment(process.env);if(!cfg)return NextResponse.json({status:'unavailable'},{status:503,headers});
 try{const db=globalDb.en66HealthDb??=new PrismaClient({datasources:{db:{url:cfg.url}}});await assertConfiguredDatabase(db,cfg);await db.$queryRaw`SELECT 1`;return NextResponse.json({status:'ready'},{headers});}catch{return NextResponse.json({status:'unavailable'},{status:503,headers});}
}
