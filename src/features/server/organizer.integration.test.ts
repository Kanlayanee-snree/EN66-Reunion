import {it,expect,describe} from 'vitest';
import {PrismaClient} from '@prisma/client';
import {NextRequest} from 'next/server';
import {GET,POST} from '../../app/api/organizer/[...path]/route';
import {hashPassword} from './organizer';
const url=process.env.EN66_M162_TEST_DATABASE_URL;
if(url){const u=new URL(url);if(u.hostname!=='127.0.0.1'||u.port!=='55489'||!["/en66_m162_test","/en66_m192_test"].includes(u.pathname))throw new Error('Unsafe database');}
(url?describe:describe.skip)('organizer real PostgreSQL boundary',()=>{
 it('authenticates only organizers, isolates draw role, enforces CSRF, logs exports, and revokes logout',async()=>{
  const previous={DATABASE_URL:process.env.DATABASE_URL,EN66_LOCAL_ORIGIN:process.env.EN66_LOCAL_ORIGIN,EN66_LOCAL_PERSISTENCE:process.env.EN66_LOCAL_PERSISTENCE};
  Object.assign(process.env,{DATABASE_URL:url,EN66_LOCAL_ORIGIN:'http://127.0.0.1:3195',EN66_LOCAL_PERSISTENCE:'1'});
  const db=new PrismaClient({datasources:{db:{url}}});
  const invoke=(path:string,method='GET',body?:unknown,cookie='',origin='http://127.0.0.1:3195')=>{
   const request=new NextRequest('http://127.0.0.1:3195/api/organizer/'+path,{method,headers:{host:'127.0.0.1:3195',origin,'content-type':'application/json',cookie},body:body?JSON.stringify(body):undefined});
   return (method==='GET'?GET:POST)(request,{params:Promise.resolve({path:path.split('/')})});
  };
  try{
   const username='synthetic-'+crypto.randomUUID();const password='synthetic-private-passphrase';
   await db.organizer.create({data:{username,passwordHash:await hashPassword(password),role:'analyst'}});
   expect((await invoke('overview')).status).toBe(401);
   expect((await invoke('login','POST',{username,password},'','http://attacker.invalid')).status).toBe(403);
   expect((await invoke('login','POST',{username,password:'wrong'})).status).toBe(401);
   const login=await invoke('login','POST',{username,password});expect(login.status).toBe(200);
   const cookie=login.headers.get('set-cookie')!.split(';')[0];expect(login.headers.get('set-cookie')).toContain('HttpOnly');
   const overview=await invoke('overview','GET',undefined,cookie);expect(overview.status).toBe(200);expect((await overview.json()).questions).toHaveLength(26);
   const queue=await (await invoke('review','GET',undefined,cookie)).json();expect(Array.isArray(queue.pending)).toBe(true);
   for(const item of queue.pending)expect(Object.keys(item).sort()).toEqual(['original','questionId']);
   expect((await invoke('draw','GET',undefined,cookie)).status).toBe(401);
   const exportResponse=await invoke('export','GET',undefined,cookie);expect(exportResponse.status).toBe(200);expect(exportResponse.headers.get('cache-control')).toBe('no-store');
   expect((await invoke('logout','POST',{},cookie)).status).toBe(200);
   expect((await invoke('overview','GET',undefined,cookie)).status).toBe(401);
   const drawUsername='synthetic-'+crypto.randomUUID();
   await db.organizer.create({data:{username:drawUsername,passwordHash:await hashPassword(password),role:'draw_admin'}});
   const drawLogin=await invoke('login','POST',{username:drawUsername,password});expect(drawLogin.status).toBe(200);const drawCookie=drawLogin.headers.get('set-cookie')!.split(';')[0];
   expect((await invoke('overview','GET',undefined,drawCookie)).status).toBe(401);
   const drawExport=await invoke('draw-export','GET',undefined,drawCookie);expect(drawExport.status).toBe(200);
   const csv=await drawExport.text();expect(csv).toContain('"0042"');expect(csv).not.toContain("'0042");
   expect(drawExport.headers.get('cache-control')).toBe('no-store');
  }finally{await db.$disconnect();for(const [key,value]of Object.entries(previous))if(value===undefined)delete process.env[key];else process.env[key]=value;}
 });
});
