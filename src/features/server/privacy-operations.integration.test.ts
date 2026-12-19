import {describe,it,expect} from 'vitest';
import {PrismaClient} from '@prisma/client';
import {createParticipant,issueSession,createDraft,saveDraft,finalize} from './persistence';
import {questions} from '../story/dream';
import {initialAvatar} from '../avatar/config';
import {runRetention} from './privacy-operations';
import {publishPopularity,readPublishedPopularity} from './popularity';
const url=process.env.EN66_OPERATIONS_TEST_DATABASE_URL;
if(url){const u=new URL(url);if(u.hostname!=='127.0.0.1'||u.port!=='55489'||!/^\/en66_master_ops_[a-z0-9]+$/.test(u.pathname))throw new Error('Unsafe operations test database');}
(url?describe:describe.skip)('privacy operations against dedicated PostgreSQL',()=>{
 it('freezes public output, rolls back deletion failures, and performs repeatable event-based retention',async()=>{
  const db=new PrismaClient({datasources:{db:{url}}});
  try{
   expect(await db.participant.count()).toBe(0);
   const before=await readPublishedPopularity(db,{kind:'themes'});expect(before.items).toEqual([]);
   const answers=Object.fromEntries(questions.filter(q=>!q.retired&&q.id!=='artist_premium'&&q.id!=='suggestions').map(q=>[q.id,q.type==='text'?(q.optional?[]:['ตัวอย่าง']):[q.options![0]]]));
   for(let i=0;i<5;i++){const p=await createParticipant(db,{name:'synthetic-stat',major:'Soft-En',luckyDraw:false,digits:''});const s=await issueSession(db,p.id,new Date(Date.now()+60000));const run=await createDraft(db,s.token,initialAvatar);await saveDraft(db,s.token,run.id,0,{answers,story:{events:[]},avatar:initialAvatar});await finalize(db,s.token,run.id,1,'synthetic-operation-'+i);}
   await publishPopularity(db,crypto.randomUUID());
   expect((await readPublishedPopularity(db,{kind:'question',questionId:'period'})).items[0]).toMatchObject({respondentCount:5,percentage:100});
   const frozen=await readPublishedPopularity(db,{kind:'themes'});
   await db.participant.create({data:{major:'Soft-En',draw:{create:{name:'synthetic-secret',major:'Soft-En',digits:'0042'}}}});
   expect(await readPublishedPopularity(db,{kind:'themes'})).toEqual(frozen);
   await expect(publishPopularity(db,crypto.randomUUID())).rejects.toThrow();
   expect((await runRetention(db)).status).toBe('unconfigured');
   const end=new Date('2020-01-01T15:00:00Z');await db.eventPolicy.create({data:{id:'en66',actualEndsAt:end}});
   const now=new Date('2020-05-01T00:00:00Z');
   expect((await runRetention(db,{now})).status).toBe('dry_run');expect(await db.participant.count()).toBe(6);
   await expect(runRetention(db,{execute:true,now,confirmDatabase:'wrong'})).rejects.toThrow();
   await db.$executeRawUnsafe(`CREATE FUNCTION fail_retention_test() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'synthetic failure'; END; $$`);
   await db.$executeRawUnsafe(`CREATE TRIGGER fail_retention BEFORE INSERT ON "RetentionExecution" FOR EACH ROW EXECUTE FUNCTION fail_retention_test()`);
   const confirmDatabase=new URL(url!).pathname.slice(1);
   await expect(runRetention(db,{execute:true,now,confirmDatabase})).rejects.toThrow();expect(await db.participant.count()).toBe(6);expect(await db.drawEntry.count()).toBe(1);
   await db.$executeRawUnsafe('DROP TRIGGER fail_retention ON "RetentionExecution"');
   expect((await runRetention(db,{execute:true,now,confirmDatabase})).status).toBe('executed');
   expect(await db.participant.count()).toBe(0);expect(await db.drawEntry.count()).toBe(0);expect(await db.publicPublication.count()).toBe(0);
   expect((await runRetention(db,{execute:true,now,confirmDatabase})).status).toBe('already_executed');
   expect(JSON.stringify(await db.retentionExecution.findMany())).not.toContain('synthetic-secret');
   await expect(db.participant.create({data:{major:'Soft-En'}})).rejects.toThrow();
  }finally{await db.$disconnect();}
 });
});
