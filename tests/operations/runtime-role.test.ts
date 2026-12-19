import {it,expect} from 'vitest';
import {PrismaClient} from '@prisma/client';
import {registerLocal,issueRegistrationBootstrap} from '../../src/features/server/local-registration';
import {createDraft,saveDraft,finalize} from '../../src/features/server/persistence';
import {initialAvatar} from '../../src/features/avatar/config';
import {questions} from '../../src/features/story/dream';
import {withdrawLuckyDraw} from '../../src/features/server/draw-registry';
const url=process.env.EN66_RUNTIME_ROLE_TEST_URL;
(url?it:it.skip)('restricted runtime role supports player transactions and cannot perform DDL or retention deletion',async()=>{
 const u=new URL(url!);if(u.hostname!=='127.0.0.1'||u.port!=='55489'||!/^\/en66_master_role_[a-z0-9]+$/.test(u.pathname)||!/^en66_runtime_[a-z0-9]+$/.test(u.username))throw new Error('Unsafe runtime role test');
 const db=new PrismaClient({datasources:{db:{url}}});
 try{
  const bootstrap=await issueRegistrationBootstrap(db);await registerLocal(db,bootstrap.token,{name:'synthetic-role-test',major:'Soft-En',luckyDraw:false,digits:'',noticeVersion:'local-synthetic-v1',acknowledged:true});
  const run=await createDraft(db,bootstrap.token,initialAvatar);const answers=Object.fromEntries(questions.filter(q=>!q.retired&&q.id!=='artist_premium'&&q.id!=='suggestions').map(q=>[q.id,q.type==='text'?(q.optional?[]:['ตัวอย่าง']):[q.options![0]]]));
  await saveDraft(db,bootstrap.token,run.id,0,{answers,story:{events:[]},avatar:initialAvatar});expect((await finalize(db,bootstrap.token,run.id,1,'restricted-role-final')).runId).toBe(run.id);
  expect((await createDraft(db,bootstrap.token,initialAvatar)).seed).not.toBe(run.seed);
  const draw=await issueRegistrationBootstrap(db);await registerLocal(db,draw.token,{name:'synthetic-role-draw',major:'Soft-En',luckyDraw:true,digits:'0042',noticeVersion:'local-synthetic-v1',acknowledged:true});
  expect((await withdrawLuckyDraw(db,draw.token)).withdrawn).toBe(true);expect(await db.drawEntry.count()).toBe(0);
  await expect(db.$executeRawUnsafe('ALTER TABLE "Participant" ADD COLUMN unauthorized_test TEXT')).rejects.toThrow();
  await expect(db.participant.deleteMany()).rejects.toThrow();
  await expect(db.retentionExecution.create({data:{id:'unauthorized',actualEndsAt:new Date(),deadlineAt:new Date(),basis:'event_end',anonymousTotals:{}}})).rejects.toThrow();
 }finally{await db.$disconnect();}
});
