import { describe, expect, it } from "vitest";
import { initialDream, visitZone, chooseZoneAction, startReplay, recordEncounter, chooseRelationship } from "./dream";
import { collectRun, initialSession, collectActivity, activityForSeed, activityMemoryLabel } from "./session";

describe("in-memory adventure collection",()=>{
  it("records optional fictional activities idempotently without changing completed runs",()=>{
    const completed=collectRun(initialSession(),initialDream(),1);
    const activity=activityForSeed("connection",0);
    const next=collectActivity(completed,{...activity,choice:activity.choices[0]},"attempt-1");
    expect(next.runs).toEqual(completed.runs);
    expect(next.activities).toHaveLength(1);
    expect(activityMemoryLabel(next.activities[0])).toContain(activity.choices[0]);
    expect(activityMemoryLabel(next.activities[0])).toContain("พิม");
    expect(next.activityAchievements).toEqual(["fictional_connection"]);
    expect(collectActivity(next,{...activity,choice:activity.choices[0]},"attempt-1")).toEqual(next);
    const second=collectActivity(next,{...activity,choice:activity.choices[1]},"attempt-2");
    expect(second.activityAchievements).toEqual(["fictional_connection"]);
    const replay=collectRun(second,startReplay({...initialDream(),planning:{theme:["private preference"]}}),2);
    expect(replay.activities).toEqual(second.activities);
    expect(replay.activityAchievements).toEqual(second.activityAchievements);
    expect(replay.runs[0]).toEqual(completed.runs[0]);
    expect(collectActivity(second,{...activity,choice:"not offered"},"bad")).toEqual(second);
    expect(activityForSeed("encounter",0).id).not.toBe(activityForSeed("encounter",1).id);
    expect(JSON.stringify(second)).not.toContain("planning");
  });
  it("retains completed fictional achievements without carrying them into replay",()=>{
    const preferences={...initialDream(),planning:{energy:["เกมข้ามสาขา","นั่งพัก"]}};
    const team=chooseZoneAction(visitZone(preferences,"Game Zone"),"Game Zone","ช่วยต่อสะพาน");
    const first=collectRun(initialSession(),team,1);
    const replay=startReplay(team);
    const second=collectRun(first,replay,2);
    expect(first.runs[0].achievements).toContain("team_activity");
    expect(first.runs[0].achievements).not.toContain("quiet_break");
    expect(second.runs[1].achievements).not.toContain("team_activity");
    expect(second.runs[1].achievements).not.toContain("quiet_break");
    expect(second.runs[0]).toEqual(first.runs[0]);
    expect(replay.story.visitedZones).toEqual([]);
    expect(replay.planning).toEqual(preferences.planning);
  });
  it("retains the fictional mission outcome without carrying it into a new run",()=>{
    const visited=chooseZoneAction(visitZone(initialDream(),"Game Zone"),"Game Zone","ช่วยต่อสะพาน");
    const run=recordEncounter(visited,"ขอเชียร์อยู่ข้าง ๆ",6,"team");
    const saved=collectRun(initialSession(),run,1);
    expect(saved.runs[0].mission).toMatchObject({friend:"ต้น",participation:"supported"});
    const replay=collectRun(saved,startReplay(run),2);
    expect(replay.runs[1].mission).toBeNull();
    expect(replay.runs[0]).toEqual(saved.runs[0]);
  });
  it("retains an explicitly selected fictional route even when the mission is skipped",()=>{
    const met=chooseZoneAction(visitZone(initialDream(),"Food Zone"),"Food Zone","แบ่งขนมกับเพื่อน");
    const route=chooseRelationship(met,"khao","romance");
    const session=collectRun(initialSession(),route,1);
    expect(session.runs[0].relationship).toEqual({friendId:"khao",kind:"romance"});
    expect(session.runs[0].mission).toBeNull();
    expect(collectRun(session,startReplay(route),2).runs[1].relationship).toBeNull();
  });
  it("retains completed fictional friend arcs across replay without inventing an interaction",()=>{
    const initial=initialDream();
    const met=chooseZoneAction(visitZone(initial,"Food Zone"),"Food Zone","ดูเมนูก่อน");
    const followed=recordEncounter(met,"ชวนข้าวคุยเรื่องเพลง",5);
    const session=collectRun(initialSession(),followed,1);
    expect(session.runs[0].arcs).toMatchObject([{friendId:"khao",followedUp:true,mission:"independent"}]);
    const replay=collectRun(session,startReplay(followed),2);
    expect(replay.runs[1].arcs).toEqual([]);
    expect(replay.runs[0]).toEqual(session.runs[0]);
  });
  it("records each run once without copying planning answers",()=>{
    const dream=chooseZoneAction(visitZone({...initialDream(),planning:{budget_comfort:["300"],attendance:["ไม่น่ามา"]}},"Photobooth"),"Photobooth","ถ่ายภาพกับเพื่อน");
    const one=collectRun(initialSession(),dream,1);
    expect(one.runs).toHaveLength(1);
    expect(one.runs[0].ending.id).toBe("memory");
    expect(one.runs[0].friendships).toEqual([{id:"pim",name:"พิม",status:"shared"}]);
    expect(JSON.stringify(one)).not.toContain("300");
    expect(JSON.stringify(one)).not.toContain("ไม่น่ามา");
    expect(collectRun(one,dream,1)).toEqual(one);
    expect(collectRun(one,initialDream(),2).runs).toHaveLength(2);
  });
});

it('retains immutable, deduplicated fictional photo captures through later session changes', async()=>{
 const {collectPhoto}=await import('./session');
 const {initialAvatar}=await import('../avatar/config');
 const avatar:import('../avatar/config').AvatarConfig={...initialAvatar,fur:'cream'};
 const first=collectPhoto(initialSession(),avatar);
 avatar.fur='dark';
 expect(first.photos).toHaveLength(1);
 expect(first.photos[0].avatar.fur).toBe('cream');
 expect(collectPhoto(first,{...initialAvatar,fur:'cream'}).photos).toHaveLength(1);
 expect(collectPhoto(first,{...initialAvatar,outfit:'formal',accessory:'bow'}).photos).toHaveLength(2);
 expect(collectPhoto(first,{...initialAvatar,outfit:'handsome',accessory:'bow'}).photos).toHaveLength(2);
 expect(collectRun(first,initialDream(),2).photos).toEqual(first.photos);
 expect(JSON.stringify(first)).not.toContain('planning');
});

it('keeps Food Zone actions separate from saved food and drink planning answers',()=>{
 const planning={food:['อาหารไทย'],drinks:['น้ำเปล่า']};
 for(const choice of ['แบ่งขนมกับเพื่อน','ดูเมนูก่อน']) {
  const state=chooseZoneAction(visitZone({...initialDream(),planning},'Food Zone'),'Food Zone',choice);
  expect(state.planning).toEqual(planning);
  expect(state.story.zoneActions['Food Zone']).toBe(choice);
  expect(startReplay(state).planning).toEqual(planning);
 }
});

it('keeps current-run photos separate from the cumulative collection across replay', async()=>{
 const {collectPhoto, beginReplay}=await import('./session');
 const {initialAvatar}=await import('../avatar/config');
 const one=collectPhoto(initialSession(),initialAvatar);
 expect(one.currentRunPhotos).toHaveLength(1);
 const replay=beginReplay(one);
 expect(replay.currentRunPhotos).toEqual([]);
 expect(replay.photos).toEqual(one.photos);
 const again=collectPhoto(replay,initialAvatar);
 expect(again.currentRunPhotos).toHaveLength(1);
 expect(again.photos).toHaveLength(1);
});

it('captures all 400 appearances and resets each run without losing historical photos',async()=>{
 const {collectPhoto,beginReplay}=await import('./session');
 const {furOptions,outfitOptions,expressionOptions,accessoryOptions}=await import('../avatar/config');
 let session=initialSession();
 for(const fur of furOptions) for(const outfit of outfitOptions) for(const expression of expressionOptions) for(const accessory of accessoryOptions) {
  session=collectPhoto(session,{fur:fur.id,outfit:outfit.id,expression:expression.id,accessory:accessory.id});
 }
 expect(session.photos).toHaveLength(400);
 expect(session.currentRunPhotos).toHaveLength(400);
 for(let i=0;i<2;i++) {
  session=beginReplay(session);
  expect(session.currentRunPhotos).toHaveLength(0);
  session=collectPhoto(session,{fur:'light',outfit:'casual',expression:'blank',accessory:'none'});
  expect(session.currentRunPhotos).toHaveLength(1);
  expect(session.photos).toHaveLength(400);
 }
});
