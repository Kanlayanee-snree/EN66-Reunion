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
    const withChoices = {...baseline, planning:{energy:["คาราโอเกะ", "เกมข้ามสาขา"]}, story:{...baseline.story,moments:["ชวนเพื่อนถ่ายภาพ"]}};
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
    const diet=questions.find(item=>item.id==="diet")!;
    expect(answerQuestion(initialDream(),diet,["มังสวิรัติ","ไม่สะดวกตอบ"])).toBeNull();
  });
  it("recalculates activity signals after an answer is edited", () => {
    const energy=questions.find(item=>item.id==="energy")!;
    const music=answerQuestion(initialDream(),energy,["คาราโอเกะ"])!;
    expect(scoreBehavior(music).music).toBe(1);
    const edited=answerQuestion(reopenAnswer(music,"energy"),energy,["นั่งพัก"])!;
    expect(scoreBehavior(edited).music).toBe(0);
    expect(scoreBehavior(edited).chill).toBe(1);
  });
  it("derives a provisional persona deterministically and leaves an empty game unclassified", () => {
    expect(deriveResult(initialDream()).personaCard.persona).toBeNull();
    const state=answerQuestion(initialDream(),questions.find(q=>q.id === "energy")!,["คาราโอเกะ"])!;
    expect(deriveResult(state).personaCard.persona).toBe("แมวคอแตก");
    expect(deriveResult(state)).toEqual(deriveResult(state));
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
        const answer=question.id === "artists" ? (artist ? ["ศิลปินสมมติ"] : []) : question.id === "theme" ? ["คืนดาว"] : question.type === "text" ? [] : [question.options![0]];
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
    expect(entranceCallback(initialDream(),"concert")).toBeNull();
  });
  it("remembers the cooperative partner preference without forcing a partner on a quiet player", () => {
    const quiet={...initialDream(),planning:{partner:["ขอเชียร์อยู่ข้าง ๆ"]}};
    const team={...initialDream(),planning:{partner:["เพื่อนใหม่"]}};
    expect(partnerCallback(quiet)).toContain("เชียร์");
    expect(partnerCallback(team)).toContain("เพื่อนใหม่");
    expect(partnerCallback(initialDream())).toBeNull();
    expect(deriveRelationship(quiet).cooperation).toBe("cheering");
    expect(deriveRelationship(team).cooperation).toBe("new_friend");
    expect(deriveResult(quiet).nightRecap.relationship.cooperation).toBe("cheering");
  });
  it("derives achievement eligibility idempotently from recorded gameplay", () => {
    const once=visitZone(initialDream(),"Photobooth");
    const twice=visitZone(once,"Photobooth");
    const achievements=deriveResult(twice).achievements;
    expect(achievements.filter(item=>item.id === "photo_visit")).toEqual([{id:"photo_visit",eligible:true}]);
    expect(deriveResult(once).achievements).toEqual(achievements);
    expect(deriveResult(initialDream()).achievements.find(item=>item.id === "photo_visit")?.eligible).toBe(false);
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
    const energy=questions.find(item=>item.id==="energy")!;
    const team=answerQuestion(initialDream(),energy,["เกมข้ามสาขา"])!;
    const resting=answerQuestion(initialDream(),energy,["นั่งพัก"])!;
    expect(chooseEncounters(66,team).find(item=>item.scene===6)?.id).toBe("team");
    expect(chooseEncounters(66,resting).find(item=>item.scene===6)?.id).toBe("memory");
  });
});

describe("fictional timeline", () => {
  it("keeps planning separate and advances the fictional evening by scene", async () => {
    const { sceneClock } = await import("./dream");
    expect(sceneClock(0)).toBe("ก่อนวันงาน · วางแผน");
    expect(sceneClock(1)).toBe("17:30 · เดินทางในจินตนาการ");
    expect(sceneClock(2)).toBe("18:00 · งานจำลอง");
    expect(sceneClock(5)).toBe("20:00 · งานจำลอง");
    expect(sceneClock(9)).toBe("22:00 · กลับสู่ปัจจุบัน");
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
    expect(questions.filter(question=>questionImportance(question)==="essential")).toHaveLength(18);
    expect(questionImportance(questions.find(q=>q.id==="facilities")!)).toBe("optional");
    const state=initialDream();
    const candidate=nextQuestion(4,state,new Set(["zones"]));
    expect(candidate).toBeUndefined();
    expect(nextQuestion(4,state,new Set(["zones","facilities"]))).toBeUndefined();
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
    const updated=updatePlanningAnswer(state,"facilities",["ที่นั่งพัก"]);
    expect(updated?.planning.facilities).toEqual(["ที่นั่งพัก"]);
    expect(updated?.story).toEqual(state.story);
    expect(state.planning).toEqual({});
    expect(updatePlanningAnswer(state,"facilities",["not valid"])).toBeNull();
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
