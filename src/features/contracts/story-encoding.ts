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
 }
 for(const zone of story.visitedZones){events.push({type:"visit",zone});const action=story.zoneActions[zone];if(action)events.push({type:"zoneAction",zone,action});}
 encounter(5);
 if(story.relationship)events.push({type:"relationship",...story.relationship});
 encounter(6);
 const reconstructed=validateStory({events},seed);
 // Sort record keys: property insertion order is not a narrative fact.
 const canonical=(value:unknown):unknown=>Array.isArray(value)?value.map(canonical):value && typeof value==="object"?Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>[k,canonical(v)])):value;
 if(JSON.stringify(canonical(reconstructed))!==JSON.stringify(canonical(story)))throw new Error("Story cannot be recovered without changing it");
 return {events};
}
