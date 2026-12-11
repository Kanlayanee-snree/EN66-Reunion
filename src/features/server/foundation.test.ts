import { describe, expect, it } from "vitest";
import { issueCredential, hashCredential } from "./credentials";
import { validateStory } from "../contracts/story";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { scorerSourceHash } from "./persistence";

describe("M16.1 server contracts", () => {
 it("issues high entropy, independently generated credentials and stores only their digests", () => {
  const first=issueCredential(), second=issueCredential();
  expect(first.token).not.toBe(second.token);
  expect(first.token).toMatch(/^[A-Za-z0-9_-]{43}$/);
  expect(first.hash).toMatch(/^[0-9a-f]{64}$/);
  expect(first.hash).not.toContain(first.token);
  expect(hashCredential(first.token)).toBe(first.hash);
  expect(()=>hashCredential("invalid")).toThrow();
 });
 it("records the fingerprint of the scorer actually in the working tree",()=>{
  expect(createHash("sha256").update(readFileSync("src/features/story/persona-scoring-v2.ts")).digest("hex")).toBe(scorerSourceHash);
 });
 it("rejects unknown, contradictory or unauthored story actions", () => {
  expect(validateStory({events:[]})).toBeTruthy();
  expect(()=>validateStory({events:[{type:"zoneAction",zone:"Karaoke",action:"ร้องเพลงกับเพื่อน"}]})).toThrow();
  expect(()=>validateStory({events:[{type:"admin"}]})).toThrow();
  expect(()=>validateStory({events:[],score:{selectedPersonaId:"foodie"}})).toThrow();
  expect(()=>validateStory({events:[{type:"encounter",scene:1,id:"ride",choice:"ชวนไปด้วยกัน"}]},0)).toThrow();
  expect(()=>validateStory({events:[{type:"visit",zone:"Chill Zone"},{type:"relationship",friendId:"mek",kind:"romance"}]})).toThrow();
  const story=validateStory({events:[{type:"visit",zone:"Chill Zone"},{type:"zoneAction",zone:"Chill Zone",action:"นั่งพักเงียบ ๆ"},{type:"relationship",friendId:"mek",kind:"romance"}]},42);
  expect(story.relationship).toEqual({friendId:"mek",kind:"romance"});
  expect(()=>validateStory({events:[{type:"visit",zone:"Chill Zone"},{type:"zoneAction",zone:"Chill Zone",action:"นั่งพักเงียบ ๆ"},{type:"relationship",friendId:"mek",kind:"quiet"},{type:"visit",zone:"Karaoke"}]},42)).toThrow();
 });
});
