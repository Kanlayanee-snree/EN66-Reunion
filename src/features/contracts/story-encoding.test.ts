import { describe,it,expect } from "vitest";
import { initialDream, visitZone, chooseZoneAction, chooseRelationship } from "../story/dream";
import { encodeStory } from "./story-encoding";
import { validateStory } from "./story";

describe("story state encoding",()=>{
 it("round-trips fictional zone actions and explicitly opted-in relationships",()=>{
  let state=visitZone(initialDream(),"Chill Zone");
  state=chooseZoneAction(state,"Chill Zone","นั่งพักเงียบ ๆ");
  state=chooseRelationship(state,"mek","romance");
  expect(validateStory(encodeStory(state.story,42),42)).toEqual(state.story);
 });
 it("rejects fabricated story data instead of silently discarding it",()=>{
  const story={...initialDream().story,moments:["unapproved"]};
  expect(()=>encodeStory(story,42)).toThrow();
 });
});
