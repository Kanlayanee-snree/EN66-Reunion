import { describe,it,expect } from "vitest";
import { registrationFingerprint } from "./local-registration";

describe("registration retry identity",()=>{
 it('never binds ordinary display names into a persisted request digest',()=>{
  const value={name:'private nickname',major:'Soft-En',luckyDraw:false,digits:'',noticeVersion:'local-test-v1'};
  expect(registrationFingerprint('secret',value)).toBe(registrationFingerprint('secret',{...value,name:'another nickname'}));
 });
 it("binds the same normalized request to its private bootstrap token",()=>{
  const a={name:"ทดสอบ",major:"Soft-En",luckyDraw:true,digits:"0042",noticeVersion:"local-test-v1"};
  expect(registrationFingerprint("secret-a",a)).toBe(registrationFingerprint("secret-a",a));
  expect(registrationFingerprint("secret-a",a)).not.toBe(registrationFingerprint("secret-b",a));
  expect(registrationFingerprint("secret-a",a)).not.toBe(registrationFingerprint("secret-a",{...a,digits:"0043"}));
 });
});
