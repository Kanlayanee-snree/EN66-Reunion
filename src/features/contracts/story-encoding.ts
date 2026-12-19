import type { DreamState } from "../story/dream";
import { validateStory } from "./story";

/** Refuses lossy reconstruction; the caller must show a retry/conflict instead of silently dropping a beat. */
export function encodeStory(story:DreamState["story"],seed:number):{events:unknown[]} {
 const events:unknown[]=[];
 const encounter=(scene:number)=>{
  const id=story.encounterIds[scene],choice=story.encounterChoices[scene];
  if(Boolean(id)!==Boolean(choice))throw new Error("Incomplete encounter");
  if(id && choice)events.push({type:"encounter",scene,id,choice});
 };
 for(const scene of [1,2,3,4]) {
  encounter(scene);
  if(scene===2 && (story.greeting || story.outfit))events.push({type:"greeting",outfit:story.outfit,greeting:story.greeting});
  if(scene===3 && story.scenarioChoices?.solo_friend)events.push({type:"scenario",id:"solo_friend",choice:story.scenarioChoices.solo_friend});
 }
 for(const zone of story.visitedZones){events.push({type:"visit",zone});const action=story.zoneActions[zone];if(action)events.push({type:"zoneAction",zone,action});}
 encounter(5);
 if(story.scenarioChoices?.stage_spotlight)events.push({type:"scenario",id:"stage_spotlight",choice:story.scenarioChoices.stage_spotlight});
 if(story.relationship)events.push({type:"relationship",...story.relationship});
 encounter(6);
 if(story.scenarioChoices?.last_15_min)events.push({type:"scenario",id:"last_15_min",choice:story.scenarioChoices.last_15_min});
 const reconstructed=validateStory({events},seed);
 // Sort record keys: property insertion order is not a narrative fact.
 const canonical=(value:unknown):unknown=>Array.isArray(value)?value.map(canonical):value && typeof value==="object"?Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>[k,canonical(v)])):value;
 if(JSON.stringify(canonical(reconstructed))!==JSON.stringify(canonical(story)))throw new Error("Story cannot be recovered without changing it");
 return {events};
}
