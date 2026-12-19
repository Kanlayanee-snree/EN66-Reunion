import {describe,it,expect} from 'vitest';
import {PrismaClient} from '@prisma/client';
import {NextRequest} from 'next/server';
import {GET,POST} from '../../app/api/organizer/[...path]/route';
import {hashPassword} from './organizer';
import {registerLocal,issueRegistrationBootstrap} from './local-registration';
import {createDraft,saveDraft,finalize} from './persistence';
import {initialAvatar} from '../avatar/config';
import {questions} from '../story/dream';
const url=process.env.EN66_ANALYTICS_TEST_DATABASE_URL;
if(url){const u=new URL(url);if(u.hostname!=='127.0.0.1'||u.port!=='55489'||!/^\/en66_preview_analytics_[a-z0-9]+$/.test(u.pathname))throw new Error('Unsafe analytics fixture database');}
(url?describe:describe.skip)('independent organizer analytics fixtures using PostgreSQL',()=>{
 it('proves exact multi-select/conditional/ranked counts, filters, replay counting and safe exports',async()=>{
  const names=['DATABASE_URL','EN66_ENVIRONMENT','EN66_APP_ORIGIN','EN66_DATABASE_NAME','EN66_SYNTHETIC_DATA_ONLY','EN66_LOCAL_PERSISTENCE'];const previous=Object.fromEntries(names.map(name=>[name,process.env[name]]));
  Object.assign(process.env,{DATABASE_URL:url,EN66_ENVIRONMENT:'preview',EN66_APP_ORIGIN:'https://127.0.0.1:3197',EN66_DATABASE_NAME:new URL(url!).pathname.slice(1),EN66_SYNTHETIC_DATA_ONLY:'1'});delete process.env.EN66_LOCAL_PERSISTENCE;
  const db=new PrismaClient({datasources:{db:{url}}});
  const invoke=(path:string,query='',cookie='',body?:unknown)=>(body?POST:GET)(new NextRequest('https://127.0.0.1:3197/api/organizer/'+path+(query?'?'+query:''),{method:body?'POST':'GET',headers:{host:'127.0.0.1:3197',origin:'https://127.0.0.1:3197','content-type':'application/json',cookie},body:body?JSON.stringify(body):undefined}),{params:Promise.resolve({path:[path]})});
  try{
   expect(await db.participant.count()).toBe(0);
   const food=questions.find(q=>q.id==='food')!.options!,attendance=questions.find(q=>q.id==='attendance')!.options!;
   const base=Object.fromEntries(questions.filter(q=>!q.retired&&q.id!=='artist_premium'&&q.id!=='suggestions').map(q=>[q.id,q.type==='text'?(q.optional?[]:['ตัวอย่าง']):[q.options![0]]]));
   for(let i=0;i<3;i++){
    const bootstrap=await issueRegistrationBootstrap(db);await registerLocal(db,bootstrap.token,{name:'synthetic-fixture-'+i,major:i===2?'EBM':'iPEN',luckyDraw:i===0,digits:i===0?'0042':'',noticeVersion:'local-synthetic-v1',acknowledged:true});
    const artists=i===1?[]:i===0?['Artist One','Artist Two']:['Artist Two','Artist One'];
    const answers={...base,food:i===0?[food[0],food[1]]:i===1?[food[0]]:[food[1]],artists,attendance:[attendance[i===1?1:0]],...(artists.length?{artist_premium:[questions.find(q=>q.id==='artist_premium')!.options![0]]}:{}),...(i===2?{suggestions:['=SUM(1,2)']}:{})};
    const run=await createDraft(db,bootstrap.token,initialAvatar);await saveDraft(db,bootstrap.token,run.id,0,{answers,story:{events:[]},avatar:initialAvatar});await finalize(db,bootstrap.token,run.id,1,'analytics-fixture-'+i);
    if(i===0){const replay=await createDraft(db,bootstrap.token,initialAvatar);await saveDraft(db,bootstrap.token,replay.id,0,{answers,story:{events:[]},avatar:initialAvatar});await finalize(db,bootstrap.token,replay.id,1,'analytics-replay');}
   }
   const username='synthetic-analytics',password='synthetic-analytics-passphrase';await db.organizer.create({data:{username,passwordHash:await hashPassword(password),role:'admin'}});
   const login=await invoke('login','','',{username,password});expect(login.status).toBe(200);const cookie=login.headers.get('set-cookie')!.split(';')[0];
   const response=await invoke('overview','',cookie);expect(response.status).toBe(200);const summary=await response.json();expect(summary.questions).toHaveLength(27);expect(summary.questions.every((q:{status:string;answered:number|null})=>q.status==='suppressed'&&q.answered===null)).toBe(true);
   for(const query of ['major=iPEN','attendance='+encodeURIComponent(attendance[0]),'from=2099-01-01T00%3A00%3A00Z'])expect((await invoke('overview',query,cookie)).status).toBe(400);
   expect((await invoke('participants','search=synthetic-fixture-0',cookie)).status).not.toBe(200);
   expect((await invoke('export','kind=accepted',cookie)).status).toBe(400);
   const aggregate=await invoke('export','kind=aggregate',cookie);const csv=await aggregate.text();expect(aggregate.status).toBe(200);expect(csv).not.toContain('=SUM');expect(csv).not.toContain('synthetic-fixture');expect(csv).not.toContain('0042');
   const draw=await invoke('draw-export','',cookie);expect(await draw.text()).toContain('"0042"');
  }finally{await db.$disconnect();for(const key of names){const value=previous[key];if(value===undefined)delete process.env[key];else process.env[key]=value;}}
 });
});
