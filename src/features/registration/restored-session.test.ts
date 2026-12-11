import { describe,expect,it } from "vitest";
import { createRestoredPlayerSession } from "./registration";
describe("restored player session",()=>{
 it("restores opted-in players without requesting their private suffix again",()=>{
  const result=createRestoredPlayerSession({name:"ทดสอบ",major:"Soft-En",luckyDraw:true});
  expect(result.registration.luckyDraw).toBe(true);expect(result.registration.digits).toBe("");
 });
 it("rejects unknown majors",()=>expect(()=>createRestoredPlayerSession({name:"ทดสอบ",major:"invalid",luckyDraw:false})).toThrow());
});
