import {it,expect} from 'vitest';
import {PrismaClient} from '@prisma/client';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
const url=process.env.EN66_M192_UPGRADE_TEST_URL;
(url?it:it.skip)('upgrades actual nine-migration SQL preserving voluntary registry identity while removing ordinary names',async()=>{
 const u=new URL(url!);if(u.hostname!=='127.0.0.1'||u.port!=='55489'||!/^\/en66_master_ops_m192upgrade[a-z0-9]*$/.test(u.pathname))throw new Error('New empty synthetic upgrade fixture required');
 const db=new PrismaClient({datasources:{db:{url}}});const exec=promisify(execFile);
 try{
  expect((await db.$queryRaw<{table:string|null}[]>`SELECT to_regclass('"Participant"')::text AS "table"`)[0].table).toBeNull();
  const migrations=(await readdir('prisma/migrations')).filter(n=>/^\d/.test(n)).sort();expect(migrations).toHaveLength(14);
  const apply=async(name:string)=>{await exec('psql',['-X','-h','127.0.0.1','-p','55489','-d',u.pathname.slice(1),'-v','ON_ERROR_STOP=1','-f',resolve('prisma/migrations',name,'migration.sql')]);};
  for(const name of migrations.slice(0,9))await apply(name);
  await db.$executeRaw`INSERT INTO "EventPolicy" (id,"actualEndsAt","updatedAt") VALUES ('en66','2020-01-01T15:00:00'::timestamp,CURRENT_TIMESTAMP)`;
  const ids=['00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002'];
  await db.$executeRaw`INSERT INTO "Participant" (id,name,major,"updatedAt") VALUES (${ids[0]}::uuid,'ordinary-private-name','Soft-En',CURRENT_TIMESTAMP),(${ids[1]}::uuid,'voluntary-draw-name','iPEN',CURRENT_TIMESTAMP)`;
  await db.$executeRaw`INSERT INTO "DrawEntry" ("participantId",digits) VALUES (${ids[1]}::uuid,'0042')`;
  await db.$executeRaw`INSERT INTO "BrowserSession" (id,"participantId","tokenHash","registrationHash","expiresAt") VALUES (gen_random_uuid(),${ids[0]}::uuid,repeat('a',64),repeat('b',64),CURRENT_TIMESTAMP+INTERVAL '1 day')`;
  for(const name of migrations.slice(9))await apply(name);
  expect(await db.participant.count()).toBe(2);expect((await db.participant.findMany()).every(p=>!('name' in p))).toBe(true);
  expect(await db.drawEntry.findUnique({where:{participantId:ids[1]}})).toEqual({participantId:ids[1],name:'voluntary-draw-name',major:'iPEN',digits:'0042'});
  expect((await db.browserSession.findFirstOrThrow()).registrationHash).toBeNull();
  const policy=await db.eventPolicy.findUniqueOrThrow({where:{id:'en66'}});expect(policy.actualEndsAt).toEqual(new Date('2020-01-01T15:00:00Z'));expect(policy.surveyOpenedAt).toBeNull();expect(policy.deletionDeadlineAt).toEqual(new Date('2020-03-31T15:00:00Z'));
 }finally{await db.$disconnect();}
},60000);
