import { describe, expect, it } from "vitest";
import { questions, initialDream, answerQuestion, seededOrder, budgetValid, deriveResult, eligible, recordEncounter, sampleRankings, encounters, chooseEncounters, moveRanked, scoreBehavior, visitZone, toggleEnergy, farewellCallback, reopenAnswer, deriveRelationship, recordGreeting, canAutoContinue, toggleSelection, chooseZoneAction, planningSnapshot, priorityCallback, entranceCallback, partnerCallback } from "./dream";

describe("dream reunion model", () => {
  it("accepts a custom theme or explicit no preference, and removes organizer volunteering", () => {
    const theme = questions.find(item => item.id === "theme")!;
    expect(theme.type).toBe("text");
    expect(answerQuestion(initialDream(), theme, ["  คืนดวงดาว  "])?.planning.theme).toEqual(["คืนดวงดาว"]);
    expect(answerQuestion(initialDream(), theme, ["ไม่เจาะจง"])?.planning.theme).toEqual(["ไม่เจาะจง"]);
    expect(answerQuestion(initialDream(), theme, ["   "])).toBeNull();
    expect(questions.some(item => item.id === "organize")).toBe(false);
  });
  it("marks local ranking examples as sample data without respondent counts", () => {
    expect(sampleRankings.themes.source).toBe("sample");
    expect(sampleRankings.themes.items.length).toBeGreaterThan(0);
    expect(sampleRankings.themes.items[0]).not.toHaveProperty("respondentCount");
  });
  it("normalizes whitespace and rejects repeated ranked artists and duplicate selections", () => {
    const artist = questions.find(item => item.id === "artists")!;
    const theme = questions.find(item => item.id === "theme")!;
    const energy = questions.find(item => item.id === "energy")!;
    expect(answerQuestion(initialDream(), artist, ["  The   Band ", "the band"])).toBeNull();
    expect(answerQuestion(initialDream(), artist, ["  The   Band ", "อื่น"])?.planning.artists).toEqual(["The Band", "อื่น"]);
    expect(answerQuestion(initialDream(), theme, ["  คืน   ดาว  "])?.planning.theme).toEqual(["คืน ดาว"]);
    expect(answerQuestion(initialDream(), theme, ["หนึ่ง", "สอง"])).toBeNull();
    expect(answerQuestion(initialDream(), energy, ["เต้น", "เต้น"])).toBeNull();
  });
  it("reorders nominations without changing or dropping entries", () => {
    expect(moveRanked(["A", "B", "C"], 1, -1)).toEqual(["B", "A", "C"]);
    expect(moveRanked(["A", "B", "C"], 0, -1)).toEqual(["A", "B", "C"]);
    expect(moveRanked(["A", "B", "C"], 1, 1)).toEqual(["A", "C", "B"]);
  });
  it("scores behavior deterministically without using sensitive planning constraints", () => {
    const baseline = initialDream();
    const withChoices = {...baseline, planning:{energy:["คาราโอเกะ", "เกมข้ามสาขา"]}, story:{...baseline.story,moments:["ชวนเพื่อนถ่ายภาพ", "ช่วยทีมร้องเพลง"]}};
    const constrained = {...withChoices, planning:{...withChoices.planning,budget_comfort:["300"],diet:["ฮาลาล"],transport:["รถส่วนตัว"],attendance:["ไม่น่ามา"]}};
    expect(scoreBehavior(withChoices)).toEqual(scoreBehavior(constrained));
    expect(scoreBehavior(withChoices).music).toBeGreaterThan(0);
    expect(scoreBehavior(withChoices).teamwork).toBeGreaterThan(0);
    expect(deriveResult(withChoices)).toEqual(deriveResult(withChoices));
    expect(JSON.stringify(deriveResult(constrained))).not.toContain("ฮาลาล");
  });
  it("tracks fictional exploration once without recording a planning answer", () => {
    const visited=visitZone(initialDream(),"Photobooth");
    expect(visited.story.visitedZones).toEqual(["Photobooth"]);
    expect(visitZone(visited,"Photobooth")).toEqual(visited);
    expect(visitZone(visited,"invented zone")).toEqual(visited);
    expect(visited.planning).toEqual({});
    expect(deriveResult(visited).nightRecap.visitedZones).toEqual(["Photobooth"]);
    expect(farewellCallback(visited)).toContain("Photobooth");
    expect(farewellCallback(initialDream())).toBeNull();
  });
  it("records one editable zone action without duplicating visits or survey answers", () => {
    const initial=initialDream();
    expect(chooseZoneAction(initial,"Photobooth","ถ่ายภาพกับเพื่อน")).toEqual(initial);
    const visited=visitZone(initial,"Photobooth");
    const photo=chooseZoneAction(visited,"Photobooth","ถ่ายภาพกับเพื่อน");
    expect(photo.story.zoneActions.Photobooth).toBe("ถ่ายภาพกับเพื่อน");
    expect(chooseZoneAction(photo,"Photobooth","คำตอบที่ไม่รู้จัก")).toEqual(photo);
    const edited=chooseZoneAction(photo,"Photobooth","ชมภาพก่อน");
    expect(edited.story.zoneActions.Photobooth).toBe("ชมภาพก่อน");
    expect(edited.story.visitedZones).toEqual(["Photobooth"]);
    expect(edited.planning).toEqual({});
    expect(deriveResult(edited).nightRecap.zoneActions).toEqual({Photobooth:"ชมภาพก่อน"});
    expect(scoreBehavior(photo).social).toBeGreaterThan(scoreBehavior(edited).social);
  });
  it("reserves and restores energy tickets and keeps rest exclusive", () => {
    expect(toggleEnergy(["เต้น"],"เต้น")).toEqual([]);
    expect(toggleEnergy(["เต้น","ภาพหมู่","คาราโอเกะ"],"มินิเกม")).toEqual(["เต้น","ภาพหมู่","คาราโอเกะ"]);
    expect(toggleEnergy(["เต้น","ภาพหมู่","คาราโอเกะ"],"นั่งพัก")).toEqual(["นั่งพัก"]);
    expect(toggleEnergy(["นั่งพัก"],"เต้น")).toEqual(["เต้น"]);
  });
  it("keeps explicit uncertainty and none answers exclusive without losing normal edits", () => {
    const genres=questions.find(item=>item.id==="genres")!;
    expect(answerQuestion(initialDream(),genres,["ป๊อป","ไม่เจาะจง"])).toBeNull();
    expect(toggleSelection(genres,["ป๊อป","ร็อก","อินดี้"],"ไม่เจาะจง")).toEqual(["ไม่เจาะจง"]);
    expect(toggleSelection(genres,["ไม่เจาะจง"],"ป๊อป")).toEqual(["ป๊อป"]);
    const transport=questions.find(item=>item.id==="transport_needs")!;
    expect(answerQuestion(initialDream(),transport,["ที่จอดรถ","ไม่มีเพิ่มเติม"])).toBeNull();
  });
  it("never changes personality when an optional planning preference is edited", () => {
    const energy=questions.find(item=>item.id==="energy")!;
    const music=answerQuestion(initialDream(),energy,["คาราโอเกะ"])!;
    expect(scoreBehavior(music)).toEqual(scoreBehavior(initialDream()));
    const edited=answerQuestion(reopenAnswer(music,"energy"),energy,["นั่งพัก"])!;
    expect(scoreBehavior(edited).music).toBe(0);
    expect(scoreBehavior(edited)).toEqual(scoreBehavior(music));
  });
  it("derives a provisional persona deterministically and leaves an empty game unclassified", () => {
    expect(deriveResult(initialDream()).personaCard.persona).toBeNull();
    const state=chooseZoneAction(visitZone(initialDream(),"Karaoke"),"Karaoke","นั่งฟังเพลง");
    expect(deriveResult(state).personaCard.persona).toBe("นักร้องเดซิเบลแตก");
    expect(deriveResult(state)).toEqual(deriveResult(state));
  });
  it("explains the leading signal using an actual fictional action and excludes logistical/financial planning inputs", () => {
    const state=chooseZoneAction(visitZone(initialDream(),"Karaoke"),"Karaoke","นั่งฟังเพลง");
    const changed={...state,planning:{major:["secret-major"],studentId:["0012"],theme:["private-theme"],budget_max:["500"],diet:["private-diet"],transport:["private-trip"],attendance:["private-attendance"]}};
    expect(deriveResult(changed).personaCard).toEqual(deriveResult(state).personaCard);
    expect(deriveResult(state).personaCard.evidence).toContain("นั่งฟังเพลง");
  });
  it("reaches all six approved personas from fictional actions and resolves ties in dimension order", () => {
    const fromMoment=(choice:string,scene:number)=>recordEncounter(initialDream(),choice,scene);
    expect(deriveResult(fromMoment("ชวนเพื่อนนั่งด้วย",1)).personaCard.persona).toBeNull();
    expect(deriveResult(fromMoment("เข้าไปทำความรู้จักเพื่อนใหม่",2)).personaCard.persona).toBe("เอ็กโทรแว้ด");
    expect(deriveResult(fromMoment("สำรวจต่อ",4)).personaCard.persona).toBe("ตัวเปิดโอเวอร์โหลด");
    expect(deriveResult(fromMoment("ฟังเพลงต่อ",5)).personaCard.persona).toBe("นักร้องเดซิเบลแตก");
    expect(deriveResult(fromMoment("อาหารก่อนเลย",2)).personaCard.persona).toBe("วิศวกรสายตัก");
    expect(deriveResult(fromMoment("นั่งพักสักครู่",4)).personaCard.persona).toBe("อินเวอร์เตอร์");
    const creative=chooseZoneAction(visitZone(fromMoment("ถ่ายภาพขนม",3),"Photobooth"),"Photobooth","ชมภาพก่อน");
    expect(deriveResult(creative).personaCard.persona).toBe("ตากล้องไม่ยอมกิน");
    const tie=fromMoment("ร้องกับเพื่อน",4);
    expect(deriveResult(tie).personaCard.primary).toBe("social");
    expect(deriveResult(tie).personaCard.secondary).toBe("music");
  });
  it("has unique planning questions across all ten scenes", () => {
    expect(questions.length).toBeGreaterThanOrEqual(25);
    expect(new Set(questions.map(q => q.id)).size).toBe(questions.length);
    expect(new Set(questions.map(q => q.scene)).size).toBe(10);
  });
  it("only auto-continues after all scene gates are satisfied", () => {
    expect(canAutoContinue({intro:false,encounterPending:false,questionPending:false,finished:false})).toBe(true);
    for (const gate of ["intro","encounterPending","questionPending","finished"] as const) expect(canAutoContinue({intro:false,encounterPending:false,questionPending:false,finished:false,[gate]:true})).toBe(false);
  });
  it("enforces choice limits and records an answer at most once", () => {
    const q = questions.find(q => q.id === "energy")!;
    expect(answerQuestion(initialDream(), q, ["ภาพหมู่", "เต้น", "คาราโอเกะ", "นั่งพัก"])).toBeNull();
    const updated = answerQuestion(initialDream(), q, ["ภาพหมู่"] )!;
    expect(answerQuestion(updated, q, ["เต้น"])).toBeNull();
  });
  it("reopens an answer without retaining invalid dependent answers", () => {
    const state={...initialDream(),planning:{budget_comfort:["500"],budget_max:["700"],artists:["ตัวอย่าง"],artist_premium:["ไม่จ่ายเพิ่ม"]}};
    const budget=reopenAnswer(state,"budget_comfort");
    expect(budget.planning).not.toHaveProperty("budget_comfort");
    expect(budget.planning).not.toHaveProperty("budget_max");
    const artist=reopenAnswer(state,"artists");
    expect(artist.planning).not.toHaveProperty("artist_premium");
    expect(state.planning.artist_premium).toEqual(["ไม่จ่ายเพิ่ม"]);
  });
  it("rejects an inverted numeric budget and permits unknown", () => {
    expect(budgetValid("700", "500")).toBe(false);
    expect(budgetValid("unsure", "500")).toBe(true);
  });
  it("carries protected priorities into the farewell without displaying a budget", () => {
    const state={...initialDream(),planning:{priorities:["อาหาร","กิจกรรม"],budget_comfort:["300"]}};
    expect(priorityCallback(state)).toContain("อาหาร");
    expect(priorityCallback(state)).not.toContain("300");
    expect(priorityCallback(initialDream())).toBeNull();
  });
  it("is reproducible and separates planning from entertainment signals", () => {
    expect(seededOrder(123)).toEqual(seededOrder(123));
    const result = deriveResult(initialDream());
    expect(result).not.toHaveProperty("digits");
    expect(result).toHaveProperty("personality");
  });
  it("reaches every eligible question with and without an artist and prevents duplicate answers", () => {
    for (const artist of [false,true]) {
      let state=initialDream();
      for(const question of questions) {
        if(!eligible(question,state)) continue;
        const answer=question.id === "artists" ? (artist ? ["ศิลปินสมมติ"] : []) : question.id === "theme" ? ["คืนดาว"] : question.id === "dress" ? ["กาลา"] : question.type === "text" ? [] : [question.options![0]];
        const next=answerQuestion(state,question,answer);
        expect(next, question.id).not.toBeNull();
        state=next!;
        expect(answerQuestion(state,question,answer)).toBeNull();
      }
      expect("artist_premium" in state.planning).toBe(artist);
      expect(questions.filter(question=>!question.optional && eligible(question,state)).every(question=>question.id in state.planning)).toBe(true);
    }
  });
  it("projects only known planning answers without treating budget bands as exact amounts", () => {
    const state={...initialDream(),planning:{theme:["ไม่เจาะจง"],artists:["A","B"],budget_comfort:["2001+"],days:["ศุกร์"],organize:["สนใจ"]}};
    const snapshot=planningSnapshot(state);
    expect(snapshot.theme).toEqual({kind:"no-preference",value:"ไม่เจาะจง"});
    expect(snapshot.artists).toEqual({kind:"ranked",values:["A","B"]});
    expect(snapshot.budget_comfort).toEqual({kind:"band",value:"2001+"});
    expect(snapshot.days).toEqual({kind:"multi",values:["ศุกร์"]});
    expect(snapshot).not.toHaveProperty("organize");
    expect(snapshot).not.toHaveProperty("digits");
  });
  it("keeps encounter signals separate and records the entrance callback", () => {
    const state=recordEncounter(initialDream(),"คนที่เคยแอบชอบในจินตนาการ",2);
    expect(state.story.encounter).toContain("จินตนาการ");
    expect(state).not.toHaveProperty("personality");
    expect(scoreBehavior(state).social).toBe(1);
    expect(state.planning).toEqual({});
    expect(initialDream().story.moments).toEqual([]);
  });
  it("records at most one valid encounter choice per scene", () => {
    const first=recordEncounter(initialDream(),"อาหารก่อนเลย",2);
    expect(recordEncounter(first,"อาหารก่อนเลย",2)).toEqual(first);
    expect(recordEncounter(first,"เพื่อนเก่า",2)).toEqual(first);
    expect(recordEncounter(initialDream(),"ตัวเลือกที่ไม่มี",2)).toEqual(initialDream());
    expect(first.story.moments).toEqual(["อาหารก่อนเลย"]);
  });
  it("derives fictional relationship progress from recorded events without real identities", () => {
    const start=recordEncounter(initialDream(),"เพื่อนเก่า",2);
    expect(deriveRelationship(start)).toEqual({connection:"friend",greeted:false,cooperation:"none"});
    const greeted=recordGreeting(start,"casual","โบกมือทักทาย");
    expect(deriveRelationship(greeted)).toEqual({connection:"friend",greeted:true,cooperation:"none"});
    expect(deriveRelationship(recordEncounter(initialDream(),"อาหารก่อนเลย",2))).toEqual({connection:"independent",greeted:false,cooperation:"none"});
    expect(deriveResult(greeted).nightRecap.relationship).toEqual(deriveRelationship(greeted));
    expect(recordGreeting(greeted,"casual","โบกมือทักทาย")).toEqual(greeted);
  });
  it("gives independent and imagined entrance routes coherent concert and farewell callbacks", () => {
    const independent=recordEncounter(initialDream(),"อาหารก่อนเลย",2);
    expect(entranceCallback(independent,"concert")).toContain("ขนม");
    expect(entranceCallback(independent,"farewell")).not.toContain("มองหาอาหารก่อนเลย");
    const imagined=recordGreeting(recordEncounter(initialDream(),"คนที่เคยแอบชอบในจินตนาการ",2),"casual","ยิ้มให้จากตรงนี้");
    expect(entranceCallback(imagined,"concert")).toContain("คนที่เคยแอบชอบในจินตนาการ");
    expect(entranceCallback(imagined,"farewell")).toContain("ยิ้ม");
    expect(entranceCallback(imagined,"farewell")).not.toContain("ในจินตนาการในจินตนาการ");
    expect(entranceCallback(initialDream(),"concert")).toBeNull();
  });
  it("remembers fictional cooperation without treating a planning preference as an event", () => {
    const quiet=recordEncounter(initialDream(),"ขอเชียร์อยู่ข้าง ๆ",6,"partner");
    const team=recordEncounter(initialDream(),"ร่วมกับเพื่อนใหม่",6,"partner");
    expect(partnerCallback(quiet)).toContain("เชียร์");
    expect(partnerCallback(team)).toContain("เพื่อนใหม่");
    expect(partnerCallback(initialDream())).toBeNull();
    expect(deriveRelationship(quiet).cooperation).toBe("cheering");
    expect(deriveRelationship(team).cooperation).toBe("new_friend");
    expect(deriveResult(quiet).nightRecap.relationship.cooperation).toBe("cheering");
    expect(deriveRelationship({...initialDream(),planning:{partner:["เพื่อนใหม่"]}}).cooperation).toBe("none");
  });
  it("derives achievement eligibility idempotently from recorded gameplay", () => {
    const once=visitZone(initialDream(),"Photobooth");
    const twice=visitZone(once,"Photobooth");
    const achievements=deriveResult(twice).achievements;
    expect(achievements.filter(item=>item.id === "photo_visit")).toEqual([{id:"photo_visit",eligible:true}]);
    expect(deriveResult(once).achievements).toEqual(achievements);
    expect(deriveResult(initialDream()).achievements.find(item=>item.id === "photo_visit")?.eligible).toBe(false);
  });
  it("isolates fictional team and rest achievements from optional preferences and replay", async () => {
    const {startReplay}=await import("./dream");
    const preferences={...initialDream(),planning:{energy:["เกมข้ามสาขา","นั่งพัก"]}};
    const earned=(state:ReturnType<typeof initialDream>,id:string)=>deriveResult(state).achievements.find(item=>item.id === id)?.eligible;
    expect(earned(preferences,"team_activity")).toBe(false);
    expect(earned(preferences,"quiet_break")).toBe(false);
    const team=chooseZoneAction(visitZone(preferences,"Game Zone"),"Game Zone","ช่วยต่อสะพาน");
    const rest=chooseZoneAction(visitZone(team,"Chill Zone"),"Chill Zone","นั่งพักเงียบ ๆ");
    expect(earned(rest,"team_activity")).toBe(true);
    expect(earned(rest,"quiet_break")).toBe(true);
    expect(earned(startReplay(rest),"team_activity")).toBe(false);
    expect(earned(startReplay(rest),"quiet_break")).toBe(false);
    expect(startReplay(rest).planning).toEqual(preferences.planning);
  });
  it("awards distinct zone moments only for the action actually chosen", () => {
    const initial=initialDream();
    const shared=chooseZoneAction(visitZone(initial,"Food Zone"),"Food Zone","แบ่งขนมกับเพื่อน");
    const quiet=chooseZoneAction(visitZone(initial,"Karaoke"),"Karaoke","นั่งฟังเพลง");
    const earned=(state:typeof initial)=>deriveResult(state).achievements.filter(item=>item.eligible).map(item=>item.id);
    expect(earned(shared)).toContain("shared_snack");
    expect(earned(shared)).not.toContain("music_listener");
    expect(earned(quiet)).toContain("music_listener");
    expect(earned(quiet)).not.toContain("shared_snack");
    expect(earned({...quiet,planning:{budget_max:["300"],attendance:["ไม่น่ามา"]}})).toEqual(earned(quiet));
    expect(earned(chooseZoneAction(quiet,"Karaoke","ร้องเพลงกับเพื่อน"))).not.toContain("music_listener");
  });
  it("selects reproducible, non-repeated eligible encounters and prepares result contracts", () => {
    expect(encounters.length).toBeGreaterThanOrEqual(20);
    const selected = chooseEncounters(66);
    expect(selected).toEqual(chooseEncounters(66));
    expect(selected.length).toBeGreaterThanOrEqual(4);
    expect(new Set(selected.map(item=>item.id)).size).toBe(selected.length);
    const result = deriveResult(initialDream());
    expect(result).toHaveProperty("personaCard");
    expect(result).toHaveProperty("dreamPartyPoster");
    expect(result).toHaveProperty("nightRecap");
    expect(result).toHaveProperty("achievements");
  });
  it("chooses contextual food and quiet encounters without duplicating scenes", () => {
    const foodie=recordEncounter(initialDream(),"อาหารก่อนเลย",2);
    expect(chooseEncounters(66,foodie).find(item=>item.scene===3)?.id).toBe("dessert");
    const friend=recordEncounter(initialDream(),"เพื่อนเก่า",2);
    const quiet=recordGreeting(friend,"casual","ยิ้มให้จากตรงนี้");
    const selected=chooseEncounters(66,quiet);
    expect(selected.find(item=>item.scene===4)?.id).toBe("quiet");
    expect(new Set(selected.map(item=>item.scene)).size).toBe(selected.length);
  });
  it("uses the selected activity to contextualize the cooperative encounter", () => {
    const team=chooseZoneAction(visitZone(initialDream(),"Game Zone"),"Game Zone","ช่วยต่อสะพาน");
    const resting=chooseZoneAction(visitZone(initialDream(),"Chill Zone"),"Chill Zone","นั่งพักเงียบ ๆ");
    expect(chooseEncounters(66,team).find(item=>item.scene===6)?.id).toBe("team");
    expect(chooseEncounters(66,resting).find(item=>item.scene===6)?.id).toBe("memory");
    expect(chooseEncounters(66,{...team,planning:{energy:["นั่งพัก"]}})).toEqual(chooseEncounters(66,team));
  });
});

describe("fictional timeline", () => {
  it("keeps planning separate and advances the fictional evening by scene without immersion-breaking simulation labels", async () => {
    const { sceneClock } = await import("./dream");
    expect(sceneClock(0)).toBe("ก่อนวันงาน · วางแผน");
    expect(sceneClock(1)).toBe("17:30 · ออกเดินทาง");
    expect(sceneClock(2)).toBe("18:00 · ทางเข้างาน");
    expect(sceneClock(5)).toBe("20:00 · เวทีคอนเสิร์ต");
    expect(sceneClock(9)).toBe("22:00 · กลับสู่ความจริง");
    for (let s = 0; s < 10; s++) {
      const c = sceneClock(s) ?? "";
      expect(c).not.toContain("งานจำลอง");
      expect(c).not.toContain("ในจินตนาการ");
    }
    expect(sceneClock(-1)).toBeNull();
    expect(sceneClock(10)).toBeNull();
  });
});

describe("fictional farewell", () => {
  it("derives stable, non-punitive endings without using private constraints", async () => {
    const { deriveEnding } = await import("./dream");
    const initial=initialDream();
    expect(deriveEnding(initial).id).toBe("quiet");
    const photo=chooseZoneAction(visitZone(initial,"Photobooth"),"Photobooth","ถ่ายภาพกับเพื่อน");
    expect(deriveEnding(photo).id).toBe("memory");
    const food=chooseZoneAction(visitZone(initial,"Food Zone"),"Food Zone","แบ่งขนมกับเพื่อน");
    expect(deriveEnding(food).id).toBe("sweet");
    expect(deriveEnding({...photo,planning:{budget_comfort:["300"],attendance:["ไม่น่ามา"]}})).toEqual(deriveEnding(photo));
    expect(deriveEnding(photo)).toEqual(deriveEnding(photo));
  });
});

describe("main story question selection", () => {
  it("allows optional preferences to be skipped without inventing answers", async () => {
    const { questionImportance, nextQuestion } = await import("./dream");
    expect(questions.filter(question=>questionImportance(question)==="essential")).toHaveLength(17);
    expect(questionImportance(questions.find(q=>q.id==="energy")!)).toBe("essential");
    const state=initialDream();
    const candidate=nextQuestion(4,state,new Set(["energy"]));
    expect(candidate).toBeUndefined();
    expect(nextQuestion(4,state,new Set(["energy","facilities"]))).toBeUndefined();
    expect(state.planning).toEqual({});
  });
});

describe("replay isolation", () => {
  it("retains independent planning answers while clearing the fictional run", async () => {
    const { startReplay } = await import("./dream");
    const state=visitZone({...initialDream(),planning:{theme:["คืนดาว"],energy:["เต้น"]}},"Photobooth");
    const replay=startReplay(state);
    expect(replay.planning).toEqual(state.planning);
    expect(replay.planning).not.toBe(state.planning);
    expect(replay.planning.theme).not.toBe(state.planning.theme);
    expect(replay.story).toEqual(initialDream().story);
    replay.planning.theme.push("แก้ไขเฉพาะสำเนา");
    expect(state.planning.theme).toEqual(["คืนดาว"]);
  });
});


describe("explicit preference editing", () => {
  it("edits an optional preference only after validation without changing story state", async () => {
    const { updatePlanningAnswer } = await import("./dream");
    const state=visitZone(initialDream(),"Photobooth");
    const updated=updatePlanningAnswer(state,"transport",["รถสาธารณะ"]);
    expect(updated?.planning.transport).toEqual(["รถสาธารณะ"]);
    expect(updated?.story).toEqual(state.story);
    expect(state.planning).toEqual({});
    expect(updatePlanningAnswer(state,"transport",["not valid"])).toBeNull();
    expect(updatePlanningAnswer(state,"invented",["x"])).toBeNull();
  });
  it("rejects conflicting budget edits and invalidates artist-dependent premium only on a valid change", async () => {
    const { updatePlanningAnswer } = await import("./dream");
    const state={...initialDream(),planning:{budget_comfort:["500"],budget_max:["700"],artists:["A"],artist_premium:["ไม่จ่ายเพิ่ม"]}};
    expect(updatePlanningAnswer(state,"budget_comfort",["1000"])).toBeNull();
    expect(state.planning.budget_max).toEqual(["700"]);
    const changed=updatePlanningAnswer(state,"artists",["B"]);
    expect(changed?.planning.artists).toEqual(["B"]);
    expect(changed?.planning.artist_premium).toBeUndefined();
  });
});

describe("additional fictional endings", () => {
  it("supports a food-first ending and a discoverable independent ending without planning inputs", async () => {
    const {deriveEnding}=await import("./dream");
    const food=recordEncounter(initialDream(),"อาหารก่อนเลย",2);
    expect(deriveEnding(food).id).toBe("buffet");
    let secret=initialDream();
    for (const zone of ["Photobooth","Chill Zone","Karaoke"]) secret=visitZone(secret,zone);
    secret=chooseZoneAction(secret,"Photobooth","ชมภาพก่อน");
    secret=chooseZoneAction(secret,"Chill Zone","นั่งพักเงียบ ๆ");
    secret=chooseZoneAction(secret,"Karaoke","นั่งฟังเพลง");
    expect(deriveEnding(secret).id).toBe("secret");
    expect(deriveEnding({...secret,planning:{attendance:["no"],budget_max:["300"]}})).toEqual(deriveEnding(secret));
  });
  it("recognizes a completed fictional cooperative mission without a zone preference", async () => {
    const {deriveEnding}=await import("./dream");
    const mission=recordEncounter(initialDream(),"ช่วยเพื่อนเก่า",6,"team");
    expect(deriveEnding(mission).id).toBe("team");
    expect(deriveEnding({...mission,planning:{energy:["นั่งพัก"],attendance:["ไม่แน่ใจ"]}})).toEqual(deriveEnding(mission));
  });
  it("distinguishes dancing, singing, and an optional imagined connection", async () => {
    const { deriveEnding }=await import("./dream");
    const initial=initialDream();
    const dance=chooseZoneAction(visitZone(initial,"Dance Floor"),"Dance Floor","เต้นกับเพื่อน");
    const song=chooseZoneAction(visitZone(initial,"Karaoke"),"Karaoke","ร้องเพลงกับเพื่อน");
    const imagined=recordGreeting(recordEncounter(initial,"คนที่เคยแอบชอบในจินตนาการ",2),"casual","เดินเข้าไปคุย");
    expect(deriveEnding(dance).id).toBe("dance");
    expect(deriveEnding(song).id).toBe("song");
    expect(deriveEnding(imagined).id).toBe("connection");
    expect(deriveEnding({...dance,planning:{budget_comfort:["300"],attendance:["ไม่น่ามา"]}})).toEqual(deriveEnding(dance));
    const both=chooseZoneAction(visitZone(dance,"Photobooth"),"Photobooth","ถ่ายภาพกับเพื่อน");
    expect(deriveEnding(both).id).toBe("memory");
  });
});

describe("fictional friend callbacks", () => {
  it("remembers an optional photo interaction at the concert without consulting preferences", async () => {
    const { zoneFriendCallback }=await import("./dream");
    const initial=initialDream();
    expect(zoneFriendCallback(initial,"concert")).toBeNull();
    const visit=visitZone(initial,"Photobooth");
    expect(zoneFriendCallback(visit,"concert")).toBeNull();
    const photo=chooseZoneAction(visit,"Photobooth","ถ่ายภาพกับเพื่อน");
    const watch=chooseZoneAction(visit,"Photobooth","ชมภาพก่อน");
    expect(zoneFriendCallback(photo,"concert")).toContain("พิม");
    expect(zoneFriendCallback(photo,"concert")).toContain("รูป");
    expect(zoneFriendCallback(watch,"concert")).toContain("พิม");
    expect(zoneFriendCallback(watch,"concert")).not.toBe(zoneFriendCallback(photo,"concert"));
    expect(zoneFriendCallback({...photo,planning:{budget_comfort:["300"],attendance:["ไม่น่ามา"]}},"concert")).toEqual(zoneFriendCallback(photo,"concert"));
  });
});

describe("recurring fictional zone friends", () => {
  it("uses selected food or music interactions for distinct callbacks without requiring romance", async () => {
    const { zoneFriendCallback }=await import("./dream");
    const initial=initialDream();
    const food=chooseZoneAction(visitZone(initial,"Food Zone"),"Food Zone","แบ่งขนมกับเพื่อน");
    const music=chooseZoneAction(visitZone(initial,"Karaoke"),"Karaoke","นั่งฟังเพลง");
    expect(zoneFriendCallback(food,"farewell")).toContain("ข้าว");
    expect(zoneFriendCallback(music,"concert")).toContain("โน้ต");
    expect(zoneFriendCallback(music,"concert")).not.toBe(zoneFriendCallback(food,"concert"));
    expect(zoneFriendCallback({...music,planning:{transport:["รถส่วนตัว"],budget_max:["300"]}},"concert")).toEqual(zoneFriendCallback(music,"concert"));
  });
});

describe("fictional zone friendships", () => {
  it("derives relationships from visits and editable fictional actions only", async () => {
    const { deriveFriendships }=await import("./dream");
    const initial=initialDream();
    expect(deriveFriendships(initial).find(friend=>friend.id==="pim")?.status).toBe("unmet");
    const visited=visitZone(initial,"Photobooth");
    expect(deriveFriendships(visited).find(friend=>friend.id==="pim")?.status).toBe("met");
    const photo=chooseZoneAction(visited,"Photobooth","ถ่ายภาพกับเพื่อน");
    const preview=chooseZoneAction(photo,"Photobooth","ชมภาพก่อน");
    expect(deriveFriendships(photo).find(friend=>friend.id==="pim")?.status).toBe("shared");
    expect(deriveFriendships(preview).find(friend=>friend.id==="pim")?.status).toBe("quiet");
    expect(deriveFriendships({...photo,planning:{budget_max:["300"],diet:["ฮาลาล"],attendance:["ไม่น่ามา"]}})).toEqual(deriveFriendships(photo));
    expect(deriveFriendships(initialDream())).toEqual(deriveFriendships(initial));
  });
});

describe("additional fictional friend callbacks",()=>{
  it.each([
    ["Game Zone","ช่วยต่อสะพาน","ต้น"],
    ["Chill Zone","นั่งพักเงียบ ๆ","เมฆ"],
    ["Dance Floor","ฟังเพลงอยู่ข้าง ๆ","แพร"],
  ])("remembers %s without using financial or attendance data",async(zone,action,name)=>{
    const { zoneFriendCallback }=await import("./dream");
    const state=chooseZoneAction(visitZone(initialDream(),zone),zone,action);
    expect(zoneFriendCallback(state,"farewell")).toContain(name);
    expect(zoneFriendCallback({...state,planning:{budget_max:["300"],attendance:["ไม่น่ามา"]}},"farewell")).toEqual(zoneFriendCallback(state,"farewell"));
  });
});

describe("fictional mission callbacks",()=>{
  it("returns different contextual support for shared and quiet encounters without consulting preferences",async()=>{
    const {zoneFriendCallback,startReplay}=await import("./dream");
    const visit=visitZone(initialDream(),"Game Zone");
    const shared=chooseZoneAction(visit,"Game Zone","ช่วยต่อสะพาน");
    const quiet=chooseZoneAction(visit,"Game Zone","เชียร์ทีม");
    expect(zoneFriendCallback(shared,"mission")).toContain("ต้น");
    expect(zoneFriendCallback(shared,"mission")).toContain("สะพาน");
    expect(zoneFriendCallback(quiet,"mission")).toContain("เชียร์");
    expect(zoneFriendCallback(quiet,"mission")).not.toEqual(zoneFriendCallback(shared,"mission"));
    expect(zoneFriendCallback({...quiet,planning:{energy:["เกมข้ามสาขา"]}},"mission")).toEqual(zoneFriendCallback(quiet,"mission"));
    expect(zoneFriendCallback(startReplay(shared),"mission")).toBeNull();
  });
});

describe("fictional cooperative mission progression",()=>{
  it("records collaborative and quiet outcomes separately and resets them for replay",async()=>{
    const {deriveMission,startReplay}=await import("./dream");
    const visited=chooseZoneAction(visitZone(initialDream(),"Game Zone"),"Game Zone","ช่วยต่อสะพาน");
    const worked=recordEncounter(visited,"ช่วยทีมต่างสาขา",6);
    const cheered=recordEncounter(visited,"ขอเชียร์อยู่ข้าง ๆ",6,"team");
    expect(deriveMission(visited)).toBeNull();
    expect(deriveMission(worked)).toMatchObject({friend:"ต้น",participation:"collaborated"});
    expect(deriveMission(cheered)).toMatchObject({friend:"ต้น",participation:"supported"});
    expect(deriveMission({...worked,planning:{attendance:["ไม่น่ามา"],budget_max:["300"]}})).toEqual(deriveMission(worked));
    expect(deriveMission(startReplay(worked))).toBeNull();
  });
});

describe("optional fictional relationship routes",()=>{
  it("requires an in-story friend interaction and explicit opt-in, resets on replay, and ignores planning",async()=>{
    const {relationshipOptions,chooseRelationship,startReplay,deriveEnding,deriveMission}=await import("./dream");
    const empty=initialDream();
    expect(relationshipOptions(empty)).toEqual([]);
    const met=chooseZoneAction(visitZone(empty,"Food Zone"),"Food Zone","แบ่งขนมกับเพื่อน");
    expect(relationshipOptions(met).map(item=>item.kind)).toEqual(["friendship","romance","quiet"]);
    expect(chooseRelationship(empty,"khao","romance")).toEqual(empty);
    expect(chooseRelationship(met,"pim","romance")).toEqual(met);
    const romantic=chooseRelationship(met,"khao","romance");
    const friend=chooseRelationship(met,"khao","friendship");
    const quiet=chooseRelationship(met,"khao","quiet");
    expect(deriveEnding(romantic).id).toBe("connection");
    expect(deriveEnding(friend).id).toBe("friendship");
    expect(deriveEnding(quiet).id).toBe("sweet");
    const mission=recordEncounter(romantic,"ช่วยทีมต่างสาขา",6);
    expect(deriveMission(mission)).toMatchObject({friend:"ข้าว",relationship:"romance"});
    expect(deriveEnding({...romantic,planning:{budget_max:["300"],attendance:["ไม่น่ามา"]}})).toEqual(deriveEnding(romantic));
    expect(startReplay(romantic).story).toEqual(initialDream().story);
  });
});

it("uses an opted-in relationship to offer a different mission without forcing it on quiet paths",async()=>{
  const {chooseRelationship}=await import("./dream");
  const met=chooseZoneAction(visitZone(initialDream(),"Food Zone"),"Food Zone","แบ่งขนมกับเพื่อน");
  const romance=chooseRelationship(met,"khao","romance");
  const friendship=chooseRelationship(met,"khao","friendship");
  const quiet=chooseRelationship(met,"khao","quiet");
  expect(chooseEncounters(66,romance).find(item=>item.scene===6)?.id).toBe("romance_mission");
  expect(chooseEncounters(66,friendship).find(item=>item.scene===6)?.id).toBe("friend_mission");
  expect(chooseEncounters(66,quiet).find(item=>item.scene===6)?.id).not.toMatch(/^(romance|friend)_mission$/);
  expect(chooseEncounters(66,met).find(item=>item.scene===6)?.id).not.toMatch(/^(romance|friend)_mission$/);
});

it("clears a relationship if its originating action is edited and keeps seed variation deterministic",async()=>{
  const {chooseRelationship,activeStoryRelationship,startReplay}=await import("./dream");
  const initial=initialDream();
  const met=chooseZoneAction(visitZone(initial,"Food Zone"),"Food Zone","แบ่งขนมกับเพื่อน");
  const connected=chooseRelationship(met,"khao","romance");
  expect(activeStoryRelationship(connected)?.kind).toBe("romance");
  const edited=chooseZoneAction(connected,"Food Zone","ดูเมนูก่อน");
  expect(activeStoryRelationship(edited)).toBeNull();
  expect(activeStoryRelationship(startReplay(connected))).toBeNull();
  expect(chooseEncounters(66,initial)).toEqual(chooseEncounters(66,initial));
  expect(chooseEncounters(66,initial).map(item=>item.id)).not.toEqual(chooseEncounters(67,initial).map(item=>item.id));
});

it("rejects relationship-specific mission choices without their explicit route",async()=>{
  const {chooseRelationship}=await import("./dream");
  const initial=initialDream();
  expect(recordEncounter(initial,"ช่วยจัดดาวด้วยกัน",6)).toEqual(initial);
  const met=chooseZoneAction(visitZone(initial,"Food Zone"),"Food Zone","แบ่งขนมกับเพื่อน");
  expect(recordEncounter(chooseRelationship(met,"khao","friendship"),"ช่วยจัดดาวด้วยกัน",6).story.encounterChoices[6]).toBeUndefined();
  const romance=chooseRelationship(met,"khao","romance");
  expect(recordEncounter(romance,"ช่วยจัดดาวด้วยกัน",6).story.encounterChoices[6]).toBe("ช่วยจัดดาวด้วยกัน");
});

it("supports each fictional friend with opt-in routes without reading registration or planning constraints",async()=>{
  const {zoneFriends,chooseRelationship,activeStoryRelationship}=await import("./dream");
  for (const friend of zoneFriends) {
    const met=chooseZoneAction(visitZone(initialDream(),friend.zone),friend.zone,friend.quietAction);
    for (const kind of ["friendship","romance","quiet"] as const) {
      const state=chooseRelationship(met,friend.id,kind);
      expect(activeStoryRelationship(state)).toMatchObject({friendId:friend.id,name:friend.name,kind});
      const privatePlanning={...state,planning:{diet:["ฮาลาล"],budget_max:["300"],attendance:["ไม่น่ามา"],transport:["รถส่วนตัว"]}};
      expect(activeStoryRelationship(privatePlanning)).toEqual(activeStoryRelationship(state));
      expect(chooseEncounters(3,privatePlanning)).toEqual(chooseEncounters(3,state));
    }
  }
});

describe("contextual encounter continuity",()=>{
  it("uses previous fictional decisions to select related later scenes without reading planning",()=>{
    const travel=recordEncounter(initialDream(),"ชวนไปด้วยกัน",1);
    expect(chooseEncounters(66,travel).find(item=>item.scene===3)?.id).toBe("table");
    const food=recordEncounter(initialDream(),"ถ่ายภาพขนม",3);
    expect(chooseEncounters(66,food).find(item=>item.scene===4)?.id).toBe("photo");
    const music=recordEncounter(initialDream(),"ช่วยเลือกเพลง",4);
    expect(chooseEncounters(66,music).find(item=>item.scene===5)?.id).toBe("song");
    const photo=recordEncounter(initialDream(),"ชวนเพื่อนถ่ายภาพ",5);
    expect(chooseEncounters(66,photo).find(item=>item.scene===6)?.id).toBe("memory");
    expect(chooseEncounters(66,{...music,planning:{attendance:["ไม่น่ามา"],budget_max:["300"]}})).toEqual(chooseEncounters(66,music));
  });
});

it("invalidates a dependent mission if the relationship or its source action changes",async()=>{
  const {chooseRelationship,deriveMission}=await import("./dream");
  const met=chooseZoneAction(visitZone(initialDream(),"Food Zone"),"Food Zone","แบ่งขนมกับเพื่อน");
  const romance=chooseRelationship(met,"khao","romance");
  const completed=recordEncounter(romance,"ช่วยจัดดาวด้วยกัน",6);
  expect(deriveMission(completed)?.relationship).toBe("romance");
  const edited=chooseZoneAction(completed,"Food Zone","ดูเมนูก่อน");
  expect(edited.story.relationship).toBeNull();
  expect(edited.story.encounterChoices[6]).toBeUndefined();
  expect(edited.story.encounterIds[6]).toBeUndefined();
  expect(edited.story.moments).not.toContain("ช่วยจัดดาวด้วยกัน");
  expect(deriveMission(edited)).toBeNull();
  const changed=chooseRelationship(completed,"khao","friendship");
  expect(changed.story.encounterChoices[6]).toBeUndefined();
  expect(deriveMission(changed)).toBeNull();
});

it("advances a fictional friend thread through a matching concert encounter",async()=>{
  const {deriveFriendships,chooseRelationship}=await import("./dream");
  const met=chooseZoneAction(visitZone(initialDream(),"Karaoke"),"Karaoke","นั่งฟังเพลง");
  expect(deriveFriendships(met).find(friend=>friend.id === "note")?.concertFollowup).toBe(false);
  const followed=recordEncounter(met,"ฟังจากที่นั่ง",5);
  expect(deriveFriendships(followed).find(friend=>friend.id === "note")?.concertFollowup).toBe(true);
  const related=chooseRelationship(followed,"note","friendship");
  expect(chooseEncounters(66,related).find(item=>item.scene===6)?.prompt).toContain("ข้างเวที");
  expect(deriveFriendships({...followed,planning:{budget_max:["300"],attendance:["ไม่น่ามา"]}})).toEqual(deriveFriendships(followed));
});

it.each([
  ["Food Zone","แบ่งขนมกับเพื่อน","snack_concert"],
  ["Game Zone","ช่วยต่อสะพาน","draft_concert"],
  ["Dance Floor","เต้นกับเพื่อน","dance_concert"],
])("offers a contextual concert continuation for %s",(zone,action,id)=>{
  const state=chooseZoneAction(visitZone(initialDream(),zone),zone,action);
  expect(chooseEncounters(66,state).find(item=>item.scene===5)?.id).toBe(id);
});

it.each([
  ["Food Zone","แบ่งขนมกับเพื่อน","khao","แบ่งขนมระหว่างฟังเพลง"],
  ["Game Zone","ช่วยต่อสะพาน","ton","ช่วยต้นดูภาพสะพาน"],
  ["Dance Floor","เต้นกับเพื่อน","prae","ลองท่าเต้นกับแพร"],
])("carries the %s concert follow-up into a later mission",async(zone,action,id,choice)=>{
  const {deriveFriendships,chooseRelationship}=await import("./dream");
  const met=chooseZoneAction(visitZone(initialDream(),zone),zone,action);
  const followed=recordEncounter(met,choice,5);
  expect(deriveFriendships(followed).find(friend=>friend.id===id)?.concertFollowup).toBe(true);
  const related=chooseRelationship(followed,id as "khao"|"ton"|"prae","romance");
  expect(chooseEncounters(66,related).find(item=>item.scene===6)?.prompt).toContain("ข้างเวที");
});

it("invalidates the matching concert continuation when its source zone action is edited",()=>{
  const met=chooseZoneAction(visitZone(initialDream(),"Food Zone"),"Food Zone","แบ่งขนมกับเพื่อน");
  const followed=recordEncounter(met,"แบ่งขนมระหว่างฟังเพลง",5);
  const edited=chooseZoneAction(followed,"Food Zone","ดูเมนูก่อน");
  expect(edited.story.encounterChoices[5]).toBeUndefined();
  expect(edited.story.encounterIds[5]).toBeUndefined();
  expect(edited.story.moments).not.toContain("แบ่งขนมระหว่างฟังเพลง");
});

it("preserves a mission with a different selected friend when an unrelated zone action is edited",async()=>{
  const {chooseRelationship,deriveMission}=await import("./dream");
  const first=chooseZoneAction(visitZone(initialDream(),"Food Zone"),"Food Zone","แบ่งขนมกับเพื่อน");
  const second=chooseZoneAction(visitZone(first,"Karaoke"),"Karaoke","นั่งฟังเพลง");
  const followed=recordEncounter(second,"แบ่งขนมระหว่างฟังเพลง",5);
  const related=chooseRelationship(followed,"note","friendship");
  const mission=recordEncounter(related,"ช่วยประกอบด้วยกัน",6);
  const edited=chooseZoneAction(mission,"Food Zone","ดูเมนูก่อน");
  expect(edited.story.encounterChoices[5]).toBeUndefined();
  expect(deriveMission(edited)).toEqual(deriveMission(mission));
});

it.each([
  ["Food Zone","แบ่งขนมกับเพื่อน","แบ่งขนมระหว่างฟังเพลง"],
  ["Game Zone","ช่วยต่อสะพาน","ช่วยต้นดูภาพสะพาน"],
  ["Dance Floor","เต้นกับเพื่อน","ลองท่าเต้นกับแพร"],
])("does not record a %s concert follow-up without its source interaction",(zone,action,choice)=>{
  const initial=initialDream();
  expect(recordEncounter(initial,choice,5)).toEqual(initial);
  const met=chooseZoneAction(visitZone(initial,zone),zone,action);
  expect(recordEncounter(met,choice,5).story.encounterChoices[5]).toBe(choice);
});

it.each([
  ["Photobooth","ชมภาพก่อน","pim","ชวนเพื่อนถ่ายภาพ"],
  ["Karaoke","นั่งฟังเพลง","note","ฟังจากที่นั่ง"],
  ["Chill Zone","นั่งพักเงียบ ๆ","mek","ไปนั่งกับเพื่อน"],
])("recognizes a %s concert continuation without requiring romance",async(zone,action,id,choice)=>{
  const {deriveFriendships}=await import("./dream");
  const met=chooseZoneAction(visitZone(initialDream(),zone),zone,action);
  const followed=recordEncounter(met,choice,5);
  expect(deriveFriendships(followed).find(friend=>friend.id===id)?.concertFollowup).toBe(true);
  expect(followed.story.relationship).toBeNull();
});

describe("six fictional character arcs",()=>{
  it.each([
    ["pim","Photobooth","ชมภาพก่อน","lights","ชวนเพื่อนถ่ายภาพ"],
    ["khao","Food Zone","ดูเมนูก่อน","snack_concert","ชวนข้าวคุยเรื่องเพลง"],
    ["note","Karaoke","นั่งฟังเพลง","song","ฟังจากที่นั่ง"],
    ["ton","Game Zone","เชียร์ทีม","draft_concert","ช่วยต้นดูภาพสะพาน"],
    ["mek","Chill Zone","นั่งพักเงียบ ๆ","volume","ขอพักเงียบ ๆ"],
    ["prae","Dance Floor","ฟังเพลงอยู่ข้าง ๆ","dance_concert","ชวนแพรฟังเพลง"],
  ])("supports a coherent optional arc for %s",async(id,zone,action,event,choice)=>{
    const {deriveFriendArc,chooseRelationship,startReplay}=await import("./dream");
    const start=chooseZoneAction(visitZone(initialDream(),zone),zone,action);
    const followup=chooseEncounters(66,start).find(item=>item.scene===5);
    expect(followup?.id).toBe(event);
    const {zoneFriends}=await import("./dream");
    expect(followup?.prompt).toContain(zoneFriends.find(friend=>friend.id===id)?.name);
    const followed=recordEncounter(start,choice,5);
    const route=chooseRelationship(followed,id as "pim"|"khao"|"note"|"ton"|"mek"|"prae","friendship");
    const mission=recordEncounter(route,"ช่วยอ่านแบบให้เพื่อน",6);
    expect(deriveFriendArc(mission,id as "pim"|"khao"|"note"|"ton"|"mek"|"prae")).toMatchObject({friendId:id,followedUp:true,mission:"collaborated"});
    expect(deriveFriendArc(mission,id as "pim"|"khao"|"note"|"ton"|"mek"|"prae")?.resolution).toBeTruthy();
    expect(deriveFriendArc(start,id as "pim"|"khao"|"note"|"ton"|"mek"|"prae")?.mission).toBe("independent");
    expect(deriveFriendArc(startReplay(mission),id as "pim"|"khao"|"note"|"ton"|"mek"|"prae")).toBeNull();
  });
  it("resolves the explicitly selected friend instead of a previously visited friend",async()=>{
    const {chooseRelationship,zoneFriendCallback}=await import("./dream");
    const photo=chooseZoneAction(visitZone(initialDream(),"Photobooth"),"Photobooth","ชมภาพก่อน");
    const food=chooseZoneAction(visitZone(photo,"Food Zone"),"Food Zone","ดูเมนูก่อน");
    expect(zoneFriendCallback(chooseRelationship(food,"khao","friendship"),"farewell")).toContain("ข้าว");
  });
});

describe("bounded encounter consequences",()=>{
  it("authors a downstream consequence for each catalog choice without using planning data",async()=>{
    const {deriveEncounterConsequence}=await import("./dream");
    for (const encounter of encounters) {
      const lines=encounter.choices.map(choice=>{
        const base=initialDream();
        const state={...base,story:{...base.story,encounterChoices:{[encounter.scene]:choice}}};
        const result=deriveEncounterConsequence(state,encounter.scene);
        expect(result,`${encounter.id}: ${choice}`).not.toBeNull();
        expect(deriveEncounterConsequence({...state,planning:{budget_max:["300"],diet:["ฮาลาล"],attendance:["ไม่น่ามา"]}},encounter.scene)).toEqual(result);
        return result?.text;
      });
      expect(new Set(lines).size,encounter.id).toBe(encounter.choices.length);
    }
  });
});

it("keeps each friend arc valid across explicit routes, quiet support, skip, replay and planning isolation",async()=>{
  const {zoneFriends,deriveFriendArc,chooseRelationship,startReplay}=await import("./dream");
  for (const friend of zoneFriends) {
    const base=chooseZoneAction(visitZone(initialDream(),friend.zone),friend.zone,friend.quietAction);
    const skipped=deriveFriendArc(base,friend.id);
    expect(skipped?.mission,friend.id).toBe("independent");
    for(const kind of ["friendship","romance","quiet"] as const) {
      const route=chooseRelationship(base,friend.id,kind);
      const supported=recordEncounter(route,"ขอเชียร์อยู่ข้าง ๆ",6);
      const arc=deriveFriendArc(supported,friend.id);
      expect(arc?.mission,`${friend.id}:${kind}`).toBe("supported");
      expect(arc?.resolution).toContain(friend.name);
      const constrained={...supported,planning:{diet:["ฮาลาล"],budget_max:["300"],transport:["รถส่วนตัว"],attendance:["ไม่น่ามา"]}};
      expect(deriveFriendArc(constrained,friend.id)).toEqual(arc);
      expect(deriveFriendArc(startReplay(supported),friend.id)).toBeNull();
    }
  }
});

it("does not invent a companion for an independent generic mission",async()=>{
  const {deriveMission}=await import("./dream");
  const met=chooseZoneAction(visitZone(initialDream(),"Food Zone"),"Food Zone","ดูเมนูก่อน");
  const mission=recordEncounter(met,"ช่วยเพื่อนหาคำใบ้",6);
  expect(deriveMission(mission)?.friend).toBeNull();
});

it("keeps identical quiet choices distinct by their actual mission encounter",async()=>{
  const {chooseRelationship,deriveEncounterConsequence}=await import("./dream");
  const met=chooseZoneAction(visitZone(initialDream(),"Food Zone"),"Food Zone","ดูเมนูก่อน");
  const friend=chooseRelationship(met,"khao","friendship");
  const romance=chooseRelationship(met,"khao","romance");
  const friendChoice=recordEncounter(friend,"ขอเชียร์อยู่ข้าง ๆ",6,"friend_mission");
  const romanceChoice=recordEncounter(romance,"ขอเชียร์อยู่ข้าง ๆ",6,"romance_mission");
  expect(friendChoice.story.encounterIds[6]).toBe("friend_mission");
  expect(romanceChoice.story.encounterIds[6]).toBe("romance_mission");
  expect(deriveEncounterConsequence(friendChoice,6)).not.toEqual(deriveEncounterConsequence(romanceChoice,6));
  const team=recordEncounter(met,"ขอเชียร์อยู่ข้าง ๆ",6,"team");
  const partner=recordEncounter(met,"ขอเชียร์อยู่ข้าง ๆ",6,"partner");
  expect(new Set([friendChoice,romanceChoice,team,partner].map(state=>deriveEncounterConsequence(state,6)?.text)).size).toBe(4);
  expect(recordEncounter(friend,"ขอเชียร์อยู่ข้าง ๆ",6,"romance_mission")).toEqual(friend);
});

it("does not attribute a generic partner encounter to the Game Zone friend",async()=>{
  const {deriveMission}=await import("./dream");
  const met=chooseZoneAction(visitZone(initialDream(),"Game Zone"),"Game Zone","ช่วยต่อสะพาน");
  const independent=recordEncounter(met,"ขอเชียร์อยู่ข้าง ๆ",6,"partner");
  expect(deriveMission(independent)?.friend).toBeNull();
  const team=recordEncounter(met,"ขอเชียร์อยู่ข้าง ๆ",6,"team");
  expect(deriveMission(team)?.friend).toBe("ต้น");
});

it("does not invent a greeting or mission when optional encounters are skipped",()=>{
  const imagined=recordEncounter(initialDream(),"คนที่เคยแอบชอบในจินตนาการ",2,"entrance");
  expect(entranceCallback(imagined,"concert")).toBeNull();
  expect(entranceCallback(imagined,"farewell")).toBeNull();
  const preferences={...initialDream(),planning:{partner:["เพื่อนเก่า"]}};
  expect(partnerCallback(preferences)).toBeNull();
});

it("does not claim a greeting happened in the continuation when it was skipped",async()=>{
  const {deriveEncounterConsequence}=await import("./dream");
  const state=recordEncounter(initialDream(),"เพื่อนเก่า",2,"entrance");
  expect(state.story.greeting).toBe("");
  expect(deriveEncounterConsequence(state,2)?.text).not.toContain("คำทักทาย");
});

it("carries each completed entrance greeting into a distinct farewell",()=>{
  const met=recordEncounter(initialDream(),"เพื่อนเก่า",2,"entrance");
  const lines=["โบกมือทักทาย","เดินเข้าไปคุย","ยิ้มให้จากตรงนี้"].map(greeting=>entranceCallback(recordGreeting(met,"casual",greeting),"farewell"));
  expect(new Set(lines).size).toBe(3);
});

it("accepts entrance greetings only for an eligible fictional person and approved choices",()=>{
  const initial=initialDream();
  expect(recordGreeting(initial,"casual","โบกมือทักทาย")).toEqual(initial);
  const food=recordEncounter(initial,"อาหารก่อนเลย",2,"entrance");
  expect(recordGreeting(food,"casual","โบกมือทักทาย")).toEqual(food);
  const person=recordEncounter(initial,"เพื่อนเก่า",2,"entrance");
  expect(recordGreeting(person,"invalid","โบกมือทักทาย")).toEqual(person);
  expect(recordGreeting(person,"casual","invalid")).toEqual(person);
});

it("offers four seeded encounters per run while preserving the entrance, concert and mission beats",async()=>{
  const {shouldOfferEncounter}=await import("./dream");
  const optionalScenes=new Set<number>();
  for (let seed=0;seed<12;seed++) {
    const offered=[1,2,3,4,5,6].filter(scene=>shouldOfferEncounter(seed,scene));
    expect(offered).toHaveLength(4);
    expect(offered).toEqual(expect.arrayContaining([2,5,6]));
    offered.filter(scene=>![2,5,6].includes(scene)).forEach(scene=>optionalScenes.add(scene));
  }
  expect([...optionalScenes].sort()).toEqual([1,3,4]);
  expect(shouldOfferEncounter(0,0)).toBe(false);
});

it('offers approved optional questions in story order while retaining the postgame-only suggestion',async()=>{
 const {nextQuestion}=await import('./dream');
 const state=initialDream();
 expect(nextQuestion(4,state,new Set())?.id).toBe('energy');
 expect(nextQuestion(6,state,new Set(['energy']))?.id).toBe('table_challenge');
 expect(nextQuestion(6,state,new Set(['energy','table_challenge']))).toBeUndefined();
 expect(nextQuestion(9,{...state,planning:{attendance:['น่าจะมา'],conditions:['วันเวลา']}},new Set())).toBeUndefined();
});
it('projects an ineligible artist premium as not applicable rather than unanswered',()=>{
 expect(planningSnapshot(initialDream()).artist_premium).toBeUndefined();
 expect(planningSnapshot({...initialDream(),planning:{artists:[]}}).artist_premium).toEqual({kind:'not-applicable'});
});
it('offers every approved story question in catalog order, honors artist eligibility and never invents skipped values',async()=>{
 const {nextQuestion,questionImportance}=await import('./dream');
 for(const nominate of [false,true]) {
  let state=initialDream();
  const shown:string[]=[];
  for(let scene=0;scene<10;scene++) {
   let question;
   while((question=nextQuestion(scene,state,new Set()))) {
    shown.push(question.id);
    const values=question.id==='artists' ? (nominate?['A','B']:[]) : questionImportance(question)==='optional' && question.id!=='artist_premium' ? [] : question.id==='theme' ? ['คืนดาว'] : question.id==='dress' ? ['กาลา'] : question.type==='text' ? [] : [question.options![0]];
    if(questionImportance(question)==='optional' && values.length===0) state={...state,planning:{...state.planning,[question.id]:[]}};
    else {const next=answerQuestion(state,question,values);expect(next,question.id).not.toBeNull();state=next!;}
   }
  }
  expect(shown).toHaveLength(nominate?22:21);
  expect(shown.includes('artist_premium')).toBe(nominate);
  expect(shown).not.toContain('suggestions');
  expect(state.planning.energy).toEqual(['ภาพหมู่']);
 }
});
it('offers a fresh energy activity on each replay without copying its saved preference',async()=>{
 const {replayQuestion,startReplay}=await import('./dream');
 const replay=startReplay({...initialDream(),planning:{energy:['เต้น']}});
 expect(replayQuestion(4,false)?.id).toBe('energy');
 expect(replayQuestion(4,true)).toBeUndefined();
 expect(replayQuestion(5,false)).toBeUndefined();
 expect(replay.planning.energy).toEqual(['เต้น']);
});
it('records only eligible optional skips and clears dependent artist premium',async()=>{
 const {skipOptionalQuestion}=await import('./dream');
 const state={...initialDream(),planning:{artists:['A'],artist_premium:['ไม่เกิน 300 บาท']}};
 expect(skipOptionalQuestion(state,'period')).toBeNull();
 const skipped=skipOptionalQuestion(state,'artists')!;
 expect(skipped.planning.artists).toEqual([]);
 expect(skipped.planning.artist_premium).toBeUndefined();
 expect(planningSnapshot(skipped).artists).toEqual({kind:'skipped'});
 expect(planningSnapshot(skipped).artist_premium).toEqual({kind:'not-applicable'});
});
