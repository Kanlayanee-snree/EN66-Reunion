import {it,expect} from 'vitest';
import {PrismaClient} from '@prisma/client';
import {evaluatePersonalityV2,evaluatePersonalityV21,evaluatePersonalityV22,evaluatePersonalityV23,evaluatePersonalityV24} from '../../src/features/story/persona-scoring-v2';
import {activeStoryRelationship,type DreamState} from '../../src/features/story/dream';
const url=process.env.EN66_RESTORE_TEST_DATABASE_URL;
(url?it:it.skip)('reproduces every stored scoring snapshot after real PostgreSQL restore',async()=>{
 const u=new URL(url!);if(u.hostname!=='127.0.0.1'||u.port!=='55489'||!/^\/en66_master_restore_[a-f0-9]+$/.test(u.pathname))throw new Error('Isolated restore database required');
 const db=new PrismaClient({datasources:{db:{url}}});
 try{const runs=await db.playthrough.findMany({where:{status:'completed',scoreInput:{not:null}},select:{score:true,scoreInput:true,scoringVersion:true}});expect(runs.length).toBeGreaterThan(0);
  for(const run of runs){const input=run.scoreInput as unknown as {state:DreamState;seed:number};const versions={"v2.0":evaluatePersonalityV2,"v2.1":evaluatePersonalityV21,"v2.2":evaluatePersonalityV22,"v2.3":evaluatePersonalityV23,"v2.4":evaluatePersonalityV24};
   if(!run.scoringVersion || !Object.hasOwn(versions,run.scoringVersion))throw new Error("Unknown scoring version");
   const result=versions[run.scoringVersion as keyof typeof versions](input.state,activeStoryRelationship(input.state)?.kind??null,input.seed);expect(JSON.stringify(result)===run.score).toBe(true);expect(result.scoringVersion).toBe(run.scoringVersion);}
  console.log(JSON.stringify({restoredScoresVerified:runs.length}));
 }finally{await db.$disconnect();}
});
