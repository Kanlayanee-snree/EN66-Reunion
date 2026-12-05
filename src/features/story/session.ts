import { deriveEnding, deriveFriendships, deriveFriendArc, zoneFriends, encounters, activeStoryRelationship, deriveMission, deriveResult, type DreamState, type FictionalEnding, type FriendStatus, type ZoneFriend, type MissionMemory, type StoryRelationship, type FriendArc } from "./dream";
import type { AvatarConfig } from "../avatar/config";
import { resolvePreparedPose } from "../character-playground/pose-assets";
import type { PersonaId } from "./persona-catalog";

/** Only fictional, catalog-derived moments are retained for the current browser session. */
export type RunMemory = { runId:number; personaId:PersonaId|null; ending:FictionalEnding; moments:string[]; visitedZones:string[]; achievements:string[]; mission:MissionMemory|null; relationship:StoryRelationship|null; arcs:FriendArc[]; friendships:Array<{id:ZoneFriend["id"];name:string;status:Exclude<FriendStatus,"unmet">}> };
export type ActivityKind = "connection"|"encounter";
export type Activity = {kind:ActivityKind; id:string; prompt:string; choices:readonly string[]};
export type ActivityMemory = {attemptId:string; kind:ActivityKind; id:string; choice:string};
export type AdventureSession = { runs:RunMemory[]; activities:ActivityMemory[]; activityAchievements:string[]; personas:PersonaId[]; photos:PhotoMemory[] };
export type PhotoMemory = { key:string; avatar:AvatarConfig };
export function initialSession():AdventureSession { return {runs:[],activities:[],activityAchievements:[],personas:[],photos:[]}; }
/** Store only an eligible fictional capture; identical appearances deduplicate. */
export function collectPhoto(session:AdventureSession, avatar:AvatarConfig):AdventureSession {
 if(!resolvePreparedPose(avatar,"wave_empty").asset && !resolvePreparedPose(avatar,"stand").asset) return session;
 const key=[avatar.outfit,avatar.fur,avatar.expression,avatar.accessory].join("|");
 if(session.photos.some(photo=>photo.key===key)) return session;
 return {...session,photos:[...session.photos,{key,avatar:{...avatar}}]};
}
const fictionalMajors:Record<ZoneFriend["id"],string>={pim:"เครื่องกล",khao:"เคมี",note:"ไฟฟ้า",ton:"โยธา",mek:"สิ่งแวดล้อม",prae:"อุตสาหการ"};
/** Deterministic rotation through approved fictional people or existing encounters. */
export function activityForSeed(kind:ActivityKind,seed:number):Activity {
  if(kind === "connection") { const friend=zoneFriends[((seed%zoneFriends.length)+zoneFriends.length)%zoneFriends.length]; return {kind,id:friend.id,prompt:`${friend.name} · ${friend.role} จากสาขา${fictionalMajors[friend.id]}สมมติ ชวนคุณแวะ ${friend.zone} คุณอยากใช้เวลาช่วงนี้อย่างไร`,choices:[friend.sharedAction,friend.quietAction]}; }
  const pool=encounters.filter(item=>["photo","karaoke","game","quiet","song","band","volume","lights"].includes(item.id));
  const item=pool[((seed%pool.length)+pool.length)%pool.length]; return {kind,id:item.id,prompt:item.prompt,choices:item.choices};
}
export function activityMemoryLabel(memory:ActivityMemory):string {
  const subject=memory.kind === "connection" ? zoneFriends.find(friend=>friend.id===memory.id)?.name ?? "เพื่อนสมมติ" : "เรื่องบังเอิญ";
  return `${subject} · ${memory.choice}`;
}
export function collectActivity(session:AdventureSession,activity:Activity & {choice:string},attemptId:string):AdventureSession {
  if(session.activities.some(item=>item.attemptId === attemptId)) return session;
  const valid=activity.kind === "connection" ? zoneFriends.some(friend=>friend.id===activity.id && [friend.sharedAction,friend.quietAction].includes(activity.choice)) : encounters.some(item=>["photo","karaoke","game","quiet","song","band","volume","lights"].includes(item.id) && item.id===activity.id && item.choices.includes(activity.choice));
  if(!valid) return session;
  const achievement=activity.kind === "connection" ? "fictional_connection" : "fictional_encounter";
  return {...session,activities:[...session.activities,{attemptId,kind:activity.kind,id:activity.id,choice:activity.choice}],activityAchievements:session.activityAchievements.includes(achievement) ? session.activityAchievements : [...session.activityAchievements,achievement]};
}
export function collectRun(session:AdventureSession,state:DreamState,runId:number):AdventureSession {
  if (session.runs.some(run=>run.runId===runId)) return session;
  const result=deriveResult(state);
  const activeRelationship=activeStoryRelationship(state);
  const relationship=activeRelationship ? {friendId:activeRelationship.friendId,kind:activeRelationship.kind} : null;
  const arcs=zoneFriends.map(friend=>deriveFriendArc(state,friend.id)).filter((arc):arc is FriendArc=>arc !== null);
  const friendships=deriveFriendships(state).filter(friend=>friend.status!=="unmet").map(friend=>({id:friend.id,name:friend.name,status:friend.status as Exclude<FriendStatus,"unmet">}));
  const personaId=result.personaCard.personaId;
  return {...session,personas:personaId && !session.personas.includes(personaId) ? [...session.personas,personaId] : session.personas,runs:[...session.runs,{runId,personaId,ending:deriveEnding(state),mission:deriveMission(state),relationship,arcs,moments:[...state.story.moments],visitedZones:[...state.story.visitedZones],achievements:result.achievements.filter(item=>item.eligible).map(item=>item.id),friendships}]};
}
