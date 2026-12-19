import {it,expect} from 'vitest';
import {PrismaClient} from '@prisma/client';
import {issueRegistrationBootstrap,registerLocal} from '../../src/features/server/local-registration';
import {createDraft,saveDraft,finalize} from '../../src/features/server/persistence';
import {runRetention} from '../../src/features/server/privacy-operations';
import {questions} from '../../src/features/story/dream';
import {initialAvatar} from '../../src/features/avatar/config';
const ownerUrl=process.env.EN66_RETENTION_OWNER_TEST_URL,operatorUrl=process.env.EN66_RETENTION_OPERATOR_TEST_URL;
(ownerUrl&&operatorUrl?it:it.skip)('executes retention with an isolated least-privilege operator rather than application credentials',async()=>{
 const owner=new URL(ownerUrl!),operator=new URL(operatorUrl!);
 if(owner.hostname!=='127.0.0.1'||owner.port!=='55489'||!/^\/en66_master_ops_[a-z0-9]+$/.test(owner.pathname)||operator.hostname!==owner.hostname||operator.port!==owner.port||operator.pathname!==owner.pathname||!/^en66_operator_[a-z0-9]+$/.test(operator.username))throw new Error('Unsafe operator fixture');
 const db=new PrismaClient({datasources:{db:{url:ownerUrl}}}),ops=new PrismaClient({datasources:{db:{url:operatorUrl}}});
 try{
  expect(await db.participant.count()).toBe(0);
  const bootstrap=await issueRegistrationBootstrap(db);await registerLocal(db,bootstrap.token,{name:'synthetic-operator-fixture',major:'Soft-En',luckyDraw:true,digits:'0042',noticeVersion:'local-synthetic-v1',acknowledged:true});
  const run=await createDraft(db,bootstrap.token,initialAvatar),answers=Object.fromEntries(questions.filter(q=>!q.retired&&q.id!=='artist_premium'&&q.id!=='suggestions').map(q=>[q.id,q.type==='text'?(q.optional?[]:['ตัวอย่าง']):[q.options![0]]]));
  await saveDraft(db,bootstrap.token,run.id,0,{answers,story:{events:[]},avatar:initialAvatar});await finalize(db,bootstrap.token,run.id,1,'operator-retention-fixture');
  await db.eventPolicy.create({data:{id:'en66',actualEndsAt:new Date('2020-01-01T15:00:00Z')}});
  await expect(ops.participant.create({data:{major:'Soft-En'}})).rejects.toThrow();
  expect((await runRetention(ops)).status).toBe('dry_run');
  expect((await runRetention(ops,{execute:true,confirmDatabase:owner.pathname.slice(1)})).status).toBe('executed');
  expect(await db.participant.count()).toBe(0);expect(await db.drawEntry.count()).toBe(0);expect(await db.playthrough.count()).toBe(0);expect(await db.browserSession.count()).toBe(0);expect(await db.finalizationOperation.count()).toBe(0);
 }finally{await db.$disconnect();await ops.$disconnect();}
});
