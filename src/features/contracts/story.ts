import { z } from "zod";
import { initialDream, visitZone, chooseZoneAction, recordEncounter, recordGreeting, recordScenario, chooseRelationship, chooseEncounters, shouldOfferEncounter, type BehavioralScenarioId, type DreamState, type StoryRelationship } from "../story/dream";

const event = z.discriminatedUnion("type", [
 z.strictObject({type:z.literal("visit"),zone:z.string().max(30)}),
 z.strictObject({type:z.literal("zoneAction"),zone:z.string().max(30),action:z.string().max(120)}),
 z.strictObject({type:z.literal("encounter"),scene:z.number().int().min(1).max(6),id:z.string().max(60),choice:z.string().max(120)}),
 z.strictObject({type:z.literal("scenario"),id:z.enum(["solo_friend","stage_spotlight","last_15_min"]),choice:z.string().max(120)}),
 z.strictObject({type:z.literal("greeting"),outfit:z.enum(["casual","formal","gown"]),greeting:z.string().max(120)}),
 z.strictObject({type:z.literal("relationship"),friendId:z.enum(["pim","khao","note","ton","mek","prae"]),kind:z.enum(["friendship","romance","quiet"])}),
]);
const storySchema = z.strictObject({events:z.array(event).max(40)});
const scenarioScene:Record<BehavioralScenarioId,number> = {solo_friend:3,stage_spotlight:5,last_15_min:8};
/** Replay authored operations through game guards; unknown or impossible events fail closed. */
export function validateStory(input:unknown, seed?:number):DreamState["story"] {
 const {events}=storySchema.parse(input);
 let state=initialDream();
 let scene=0;
 for(const e of events) {
  const eventScene=e.type==="encounter" ? e.scene : e.type==="scenario" ? scenarioScene[e.id] : e.type==="greeting" ? 2 : e.type==="relationship" ? 6 : 4;
  if(eventScene<scene) throw new Error("Out-of-order story transition");
  scene=eventScene;
  let next:DreamState;
  switch(e.type) {
   case "visit": next=visitZone(state,e.zone); break;
   case "zoneAction": next=chooseZoneAction(state,e.zone,e.action); break;
   case "encounter": {
    if(seed!==undefined && (!shouldOfferEncounter(seed,e.scene) || chooseEncounters(seed,state).find(item=>item.scene===e.scene)?.id!==e.id)) throw new Error("Ineligible encounter");
    next=recordEncounter(state,e.choice,e.scene,e.id); break;
   }
   case "scenario": next=recordScenario(state,e.id,e.choice); break;
   case "greeting": next=recordGreeting(state,e.outfit,e.greeting); break;
   case "relationship": next=chooseRelationship(state,e.friendId,e.kind as StoryRelationship["kind"]); break;
  }
  if(next===state) throw new Error("Invalid story transition");
  state=next;
 }
 return state.story;
}
