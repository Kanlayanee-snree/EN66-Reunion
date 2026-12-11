import {describe,it,expect} from 'vitest';
import {PrismaClient} from '@prisma/client';
import {retentionDue} from '../../src/features/server/privacy-operations';
const url=process.env.EN66_M192_TIMEZONE_TEST_URL;
const zones=['UTC','Asia/Bangkok','America/Los_Angeles'] as const;
const points=[{name:'before',offset:1,closed:false},{name:'exactly at',offset:0,closed:true},{name:'after',offset:-1,closed:true}] as const;
const rollback=new Error('intentional rollback-only fixture');
if(url){const u=new URL(url);if(u.hostname!=='127.0.0.1'||u.port!=='55489'||!/^\/en66_master_ops_m192tz[a-z0-9]*$/.test(u.pathname))throw new Error('Isolated timezone fixture required');}
(url?describe:describe.skip)('M19.2 UTC instant deadline matrix on actual PostgreSQL sessions',()=>{
 for(const zone of zones)for(const point of points)for(const target of ['collection','draw'] as const){
  it(`${zone}: ${target} ${point.name} deadline (1ms precision)`,async()=>{
   const db=new PrismaClient({datasources:{db:{url}}});
   try{
    const operation=db.$transaction(async tx=>{
     await tx.$executeRawUnsafe(`SET LOCAL TIME ZONE '${zone}'`);
     expect((await tx.$queryRaw<{zone:string}[]>`SELECT current_setting('TimeZone') AS zone`)[0].zone).toBe(zone);
     await tx.eventPolicy.create({data:{id:'en66'}});
     const p=target==='draw'?await tx.participant.create({data:{major:'Soft-En'}}):null;
     // Same statement clock on both sides; no clock override or test-only production hook.
     if(p)await tx.$executeRaw`
      WITH policy AS (UPDATE "EventPolicy" SET "actualEndsAt"=(date_trunc('milliseconds',statement_timestamp()) AT TIME ZONE 'UTC')-INTERVAL '90 days'+${point.offset}*INTERVAL '1 millisecond' WHERE id='en66' RETURNING id)
      INSERT INTO "DrawEntry" ("participantId",name,major,digits) SELECT ${p.id}::uuid,'synthetic timezone','Soft-En','0042' FROM policy`;
     else await tx.$executeRaw`
      WITH policy AS (UPDATE "EventPolicy" SET "actualEndsAt"=(date_trunc('milliseconds',statement_timestamp()) AT TIME ZONE 'UTC')-INTERVAL '90 days'+${point.offset}*INTERVAL '1 millisecond' WHERE id='en66' RETURNING id)
      INSERT INTO "Participant" (id,major,"updatedAt") SELECT gen_random_uuid(),'Soft-En',CURRENT_TIMESTAMP FROM policy`;
     throw rollback;
    });
    if(point.closed)await expect(operation).rejects.toThrow(target==='draw'?'Lucky Draw registry closed':'Event collection closed');
    else await expect(operation).rejects.toBe(rollback);
    expect(await db.participant.count()).toBe(0);expect(await db.eventPolicy.count()).toBe(0);
   }finally{await db.$disconnect();}
  });
 }
 for(const zone of zones)for(const point of points){
  it(`${zone}: SQL and JavaScript agree ${point.name} an explicit UTC deadline`,async()=>{
   const db=new PrismaClient({datasources:{db:{url}}});
   try{await db.$transaction(async tx=>{
    await tx.$executeRawUnsafe(`SET LOCAL TIME ZONE '${zone}'`);
    const end=new Date('2026-12-01T15:00:00.000Z'),now=new Date(end.getTime()+90*86400000-point.offset);
    const result=await tx.$queryRaw<{due:boolean}[]>`SELECT en66_retention_due(('2026-12-01T15:00:00.000Z'::timestamptz AT TIME ZONE 'UTC'),${now.toISOString()}::timestamptz) AS due`;
    expect(result[0].due).toBe(point.closed);expect(retentionDue(end,now)).toBe(point.closed);
   });}finally{await db.$disconnect();}
  });
 }
 it('uses the current statement rather than the transaction start for later writes',async()=>{
  const db=new PrismaClient({datasources:{db:{url}}});
  try{
   await expect(db.$transaction(async tx=>{
    await tx.$executeRawUnsafe("SET LOCAL TIME ZONE 'UTC'");
    await tx.eventPolicy.create({data:{id:'en66'}});
    await tx.$executeRaw`UPDATE "EventPolicy" SET "actualEndsAt"=(CURRENT_TIMESTAMP AT TIME ZONE 'UTC')-INTERVAL '90 days'+INTERVAL '1 millisecond' WHERE id='en66'`;
    await tx.$queryRaw`SELECT 1::int AS waited FROM pg_sleep(0.01)`;
    await tx.participant.create({data:{major:'Soft-En'}});
    throw new Error('Stale transaction clock accepted a late write');
   })).rejects.toThrow('Event collection closed');
   expect(await db.participant.count()).toBe(0);
  }finally{await db.$disconnect();}
 });
});
