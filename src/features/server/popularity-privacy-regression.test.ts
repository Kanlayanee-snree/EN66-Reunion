import { describe, expect, it } from "vitest";
import { aggregateAcceptedResponses,readPublishedPopularity } from "./popularity";
import type {PrismaClient} from '@prisma/client';
it('does not reactivate legacy publications lacking the M19.2 privacy policy envelope',async()=>{
 const legacy=aggregateAcceptedResponses(Array.from({length:5},()=>({answers:{food:['อาหารไทย']}})),{kind:'question',questionId:'food'});
 const db={publicPublication:{findUnique:async()=>({payload:{food:legacy}})}} as unknown as PrismaClient;
 expect((await readPublishedPopularity(db,{kind:'question',questionId:'food'})).status).toBe('insufficient_data');
 const current={publicPublication:{findUnique:async()=>({payload:{policy:'m19.2',questions:{food:legacy}}})}} as unknown as PrismaClient;
 expect(await readPublishedPopularity(current,{kind:'question',questionId:'food'})).toEqual(legacy);
});
it('requires review even for labels once used in development samples and protects complementary cells',()=>{
 expect(aggregateAcceptedResponses(Array.from({length:5},()=>({answers:{theme:['คืนดาว']}})),{kind:'themes'}).status).toBe('insufficient_data');
 const rows=Array.from({length:10},(_,i)=>({answers:{food:i<9?['อาหารไทย','ของหวาน']:['อาหารไทย']}}));
 expect(aggregateAcceptedResponses(rows,{kind:'question',questionId:'food'}).status).toBe('insufficient_data');
});

describe("public aggregate suppression",()=>{
 it("does not reveal a single suppressed category by subtraction",()=>{
  const rows=[...Array.from({length:3},()=>({answers:{period:["หลังสอบ"]}})),...Array.from({length:3},()=>({answers:{period:["หลังจบโปรเจกต์"]}})),{answers:{period:["ได้ทั้งสองช่วง"]}}];
  const result=aggregateAcceptedResponses(rows,{kind:"question",questionId:"period"});
  expect(result.status).toBe("insufficient_data");
  expect(result.items).toEqual([]);
 });
});

it('distinguishes unanswered from explicitly skipped and publishes only reviewed custom labels',()=>{
 const rows=Array.from({length:5},()=>({answers:{}}));
 expect(aggregateAcceptedResponses(rows,{kind:'themes'})).toMatchObject({missingCount:null});
 const reviewed=Array.from({length:5},()=>({answers:{theme:['ชื่อที่ทีมตรวจแล้ว']}}));
 expect(aggregateAcceptedResponses(reviewed,{kind:'themes'},{theme:new Set(['ชื่อที่ทีมตรวจแล้ว'])}).items[0]?.value).toBe('ชื่อที่ทีมตรวจแล้ว');
});
