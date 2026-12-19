import {it,expect} from 'vitest';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {writeFile} from 'node:fs/promises';
import {PrismaClient} from '@prisma/client';
import {questions} from '../../src/features/story/dream';
import {initialAvatar} from '../../src/features/avatar/config';
import {hashPassword} from '../../src/features/server/organizer';
import {hashCredential} from '../../src/features/server/credentials';
const enabled=process.env.EN66_LOAD==='1';
(enabled?it:it.skip)('real local API load with synthetic participants and correctness checks',async()=>{
 const origin=process.env.EN66_LOAD_ORIGIN??'http://127.0.0.1:3195';
 const url=process.env.EN66_M162_TEST_DATABASE_URL??'';const parsed=new URL(url);
 if(origin!=='http://127.0.0.1:3195'||parsed.hostname!=='127.0.0.1'||parsed.port!=='55489'||parsed.pathname!=='/en66_m162_test')throw new Error('Isolated loopback test target required');
 const total=Number(process.env.EN66_LOAD_TOTAL??500),concurrency=Number(process.env.EN66_LOAD_CONCURRENCY??25);
 if(![500,800,1000].includes(total)||![25,50,100].includes(concurrency))throw new Error('Unsupported load parameters');
 const evidenceTag=process.env.EN66_LOAD_EVIDENCE_TAG??'';if(evidenceTag&&!/^[a-z0-9-]+$/.test(evidenceTag))throw new Error('Invalid evidence tag');
 const activeRuns=new Map<number,string>();let ownershipProbes=0,ownershipFailures=0;
 const latency:number[]=[];let errors=0,completed=0,next=0;const started=performance.now();const participantIds:string[]=[];
 const db=new PrismaClient({datasources:{db:{url}}});
 const samplesBefore=await db.$queryRaw`SELECT count(*)::int AS count FROM pg_stat_activity WHERE datname=current_database()`;
 const sizeBefore=await db.$queryRaw<{bytes:bigint}[]>`SELECT pg_database_size(current_database()) AS bytes`;
 const username='synthetic-load-reviewer-'+crypto.randomUUID(),password=crypto.randomUUID()+crypto.randomUUID();
 await db.organizer.create({data:{username,passwordHash:await hashPassword(password),role:'analyst'}});
 const login=await fetch(origin+'/api/organizer/login',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({username,password})});
 expect(login.status).toBe(200);const organizerCookie=login.headers.get('set-cookie')!.split(';')[0];
 const dashboardLatency:number[]=[];let dashboardErrors=0;const dashboardPending:Promise<void>[]=[];
 const dashboardTimer=setInterval(()=>{dashboardPending.push((async()=>{const start=performance.now();try{const response=await fetch(origin+'/api/organizer/overview',{headers:{cookie:organizerCookie}});if(!response.ok)dashboardErrors++;await response.arrayBuffer();dashboardLatency.push(performance.now()-start);}catch{dashboardErrors++;}})());},5000);
 let maximumConnections=0,maxServerRssKiB=0,maxServerCpuPercent=0,resourceSamples=0;
 const serverPid=process.env.EN66_SERVER_PID;const run=promisify(execFile);
 const monitor=setInterval(()=>{if(serverPid&&/^\d+$/.test(serverPid))void run('ps',['-p',serverPid,'-o','rss=,pcpu=']).then(result=>{const [rss,cpu]=result.stdout.trim().split(/\s+/).map(Number);if(Number.isFinite(rss)&&Number.isFinite(cpu)){maxServerRssKiB=Math.max(maxServerRssKiB,rss);maxServerCpuPercent=Math.max(maxServerCpuPercent,cpu);resourceSamples++;}}).catch(()=>{});void db.$queryRaw<{count:number}[]>`SELECT count(*)::int AS count FROM pg_stat_activity WHERE datname=current_database()`.then(rows=>{maximumConnections=Math.max(maximumConnections,rows[0].count);}).catch(()=>{});},1000);
 async function user(index:number){let cookie='';
  async function request(path:string,method='GET',body?:unknown){const start=performance.now();try{const res=await fetch(origin+'/api/player/'+path,{method,headers:{origin,cookie,...(body?{'Content-Type':'application/json'}:{}),...(path.endsWith('/finalize')?{'Idempotency-Key':'load-final-'+index}: {})},body:body?JSON.stringify(body):undefined});latency.push(performance.now()-start);if(!res.ok)throw new Error('HTTP '+res.status);const setCookie=res.headers.get('set-cookie');if(setCookie)cookie=setCookie.split(';')[0];return await res.json();}catch(error){errors++;throw error;}}
  await request('session');await request('registration','POST',{name:'synthetic-load-'+index,major:'Soft-En',luckyDraw:false,digits:'',noticeVersion:'local-synthetic-v1',acknowledged:true});
  const run=await request('runs','POST',{avatar:initialAvatar});activeRuns.set(index,run.id);
  if(index%10===0){const foreign=[...activeRuns.entries()].find(([other])=>other!==index);if(foreign){
   ownershipProbes++;const start=performance.now();const response=await fetch(origin+'/api/player/runs/'+foreign[1],{headers:{origin,cookie}});latency.push(performance.now()-start);const payload=await response.json();
   if(response.status!==404||payload.error!=='not_found'||Object.keys(payload).some(key=>key!=='error'))ownershipFailures++;
  }}
  const answers=Object.fromEntries(questions.filter(q=>!q.retired&&q.id!=='artist_premium'&&q.id!=='suggestions').map(q=>[q.id,q.type==='text'?(q.optional?[]:['ตัวอย่าง']):[q.options![0]]]));
  for(let checkpoint=0;checkpoint<3;checkpoint++){
   await new Promise(resolve=>setTimeout(resolve,1000+Math.random()*2000));
   await request('runs/'+run.id,'PATCH',{revision:checkpoint,answers,story:{events:[]},avatar:initialAvatar,checkpoint:{scene:checkpoint===2?9:checkpoint*3,encounterDone:true,relationshipDone:true,replayExplorationDone:true,replayEnergyDone:true}});
  }
  await request('popularity?kind=themes');
  const result=await request('runs/'+run.id+'/finalize','POST',{revision:3});activeRuns.delete(index);
  const retry=await request('runs/'+run.id+'/finalize','POST',{revision:3});expect(retry).toEqual(result);
  let expectedRun=result.runId;
  if(index%5===0){
   const replay=await request('runs','POST',{avatar:initialAvatar,replay:true});expect(replay.id).not.toBe(run.id);expect(replay.seed).not.toBe(run.seed);
   await request('runs/'+replay.id,'PATCH',{revision:0,answers,story:{events:[]},avatar:initialAvatar,fictionalEnergy:['เต้น'],checkpoint:{scene:9,encounterDone:true,relationshipDone:true,replayExplorationDone:true,replayEnergyDone:true}});
   expectedRun=(await request('runs/'+replay.id+'/finalize','POST',{revision:1})).runId;
  }else if(index%7===0){await request('runs','POST',{avatar:initialAvatar,replay:true});}
  const stored=await db.browserSession.findUniqueOrThrow({where:{tokenHash:hashCredential(cookie.split('=')[1])},select:{participantId:true}});const current=await db.acceptedResponse.findUniqueOrThrow({where:{participantId:stored.participantId}});expect(current.playthroughId).toBe(expectedRun);participantIds.push(stored.participantId);completed++;
 }
 try{
  await Promise.all(Array.from({length:concurrency},async()=>{while(next<total){const index=next++;try{await user(index);}catch{/* aggregate failures recorded, no credentials or payload logs */}}}));
  clearInterval(dashboardTimer);await Promise.all(dashboardPending);
  const elapsedMs=performance.now()-started;latency.sort((a,b)=>a-b);const percentile=(p:number)=>latency[Math.min(latency.length-1,Math.floor(latency.length*p))]??0;
  const accepted=await db.acceptedResponse.count({where:{participantId:{in:participantIds}}});
  const sizeAfter=await db.$queryRaw<{bytes:bigint}[]>`SELECT pg_database_size(current_database()) AS bytes`;
  const evidence={ownershipProbes,ownershipFailures,serverResources:resourceSamples?{resourceSamples,maxServerRssKiB,maxServerCpuPercent}:null,dashboardRequests:dashboardLatency.length,dashboardErrors,dashboardMaxLatencyMs:Math.max(0,...dashboardLatency),maximumConnections,databaseGrowthBytes:Number(sizeAfter[0].bytes-sizeBefore[0].bytes),provisionalTargets:{p95Ms:2000,p99Ms:5000,errorCount:0},total,concurrency,completed,accepted,errors,requests:latency.length,elapsedMs,requestsPerSecond:latency.length/(elapsedMs/1000),p50:percentile(.5),p95:percentile(.95),p99:percentile(.99),connectionsBefore:samplesBefore,localOnly:true,scriptedDelaysMs:[1000,3000]};
  await writeFile('/private/tmp/en66-load-'+total+'-'+concurrency+(evidenceTag?'-'+evidenceTag:'')+'.json',JSON.stringify(evidence,null,2));console.log(JSON.stringify(evidence));
  expect(ownershipProbes).toBeGreaterThan(0);expect(ownershipFailures).toBe(0);expect(completed).toBe(total);expect(accepted).toBe(total);expect(errors).toBe(0);expect(dashboardErrors).toBe(0);expect(new Set(participantIds).size).toBe(total);
 }finally{clearInterval(monitor);clearInterval(dashboardTimer);await Promise.all(dashboardPending);await db.$disconnect();}
},900000);
