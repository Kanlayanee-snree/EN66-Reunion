import { describe, expect, it } from "vitest";
import {
  activeStoryRelationship,
  answerQuestion,
  chooseRelationship,
  chooseZoneAction,
  deriveResult,
  initialDream,
  questions,
  recordEncounter,
  visitZone,
  zoneFriends,
} from "./dream";
import { evaluatePersonalityV23, evaluatePersonalityV21, evaluatePersonalityV22, personas } from "./persona-catalog";

function lcg(seed: number) {
  let x = seed >>> 0;
  return () => {
    x = (1664525 * x + 1013904223) >>> 0;
    return x / 0x100000000;
  };
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function pickMulti<T>(arr: readonly T[], count: number, rng: () => number): T[] {
  return [...arr].sort(() => rng() - 0.5).slice(0, count);
}

function simulateRun(
  rng: () => number,
  opts: { visitCount: number; skipOptional: boolean; consolidatedEncounters: boolean },
) {
  let state = initialDream();
  const qMap = Object.fromEntries(questions.map((q) => [q.id, q]));

  state = answerQuestion(state, qMap.partner, [pick(qMap.partner.options!, rng)]) ?? state;
  state = answerQuestion(state, qMap.closing, pickMulti(qMap.closing.options!, 1 + Math.floor(rng() * 3), rng)) ?? state;
  state = answerQuestion(state, qMap.performance, [pick(qMap.performance.options!, rng)]) ?? state;
  state = answerQuestion(state, qMap.zones, pickMulti(qMap.zones.options!, 1 + Math.floor(rng() * 3), rng)) ?? state;
  state = answerQuestion(state, qMap.theme, [pick(["คืนดาว", "ย้อนวันเรียน", "เทศกาลสีสัน", "เรียบง่าย", "ธีมเอง"], rng)]) ?? state;
  state = answerQuestion(state, qMap.dress, [pick(["กาลา", "สมาร์ตแคชชวล", "ย้อนยุค", "แฟนซี", "ตามสบาย"], rng)]) ?? state;
  state = answerQuestion(state, qMap.catering, [pick(qMap.catering.options!, rng)]) ?? state;
  state = answerQuestion(state, qMap.genres, pickMulti(qMap.genres.options!.filter((o) => o !== "ไม่เจาะจง"), 1 + Math.floor(rng() * 3), rng)) ?? state;
  state = answerQuestion(state, qMap.priorities, pickMulti(qMap.priorities.options!, 1 + Math.floor(rng() * 3), rng)) ?? state;

  if (!opts.skipOptional) {
    const energyChoices =
      rng() < 0.1
        ? ["นั่งพัก"]
        : pickMulti(qMap.energy.options!.filter((o) => o !== "นั่งพัก" && o !== "ชิมอาหาร"), 1 + Math.floor(rng() * 3), rng);
    state = answerQuestion(state, qMap.energy, energyChoices) ?? state;
  }

  if (opts.visitCount > 0) {
    const chosenZones = pickMulti(zoneFriends, opts.visitCount, rng);
    for (const zf of chosenZones) {
      state = visitZone(state, zf.zone);
      state = chooseZoneAction(state, zf.zone, rng() < 0.5 ? zf.sharedAction : zf.quietAction);
    }
  }

  // Consolidated Scene 2 entrance encounter (skip 20% of the time)
  if (rng() > 0.2) {
    const entranceChoices = ["เพื่อนเก่า", "เพื่อนร่วมโปรเจกต์", "คนที่เคยแอบชอบในจินตนาการ", "เพื่อนใหม่", "อาหารก่อนเลย"];
    state = recordEncounter(state, pick(entranceChoices, rng), 2, "entrance");
  } else if (!opts.consolidatedEncounters) {
    const met = zoneFriends.filter((f) => Boolean(state.story.zoneActions[f.zone]));
    if (met.length > 0) {
      state = chooseRelationship(state, pick(met, rng).id, pick(["friendship", "romance", "quiet"] as const, rng));
    }
  }

  return state;
}

describe("M20 — Personality Scoring V2.2 balance, invariance, and counterfactuals", () => {
  it("establishes 10,000+ synthetic playthrough baseline (V2.1 vs V2.2) with all 12 personas reachable and no single dominance", () => {
    const rng = lcg(20261213);
    const makeCounts = () =>
      Object.fromEntries([["unclassified", 0], ...personas.map((p) => [p.id, 0])]) as Record<string, number>;

    const v21Counts = makeCounts();
    const v22Counts = makeCounts();

    const totalRuns = 12000;
    for (let i = 0; i < totalRuns; i++) {
      const strategy = i % 3;
      const st = simulateRun(rng, {
        visitCount: strategy === 0 ? 1 + Math.floor(rng() * 6) : strategy === 1 ? Math.floor(rng() * 3) : 0,
        skipOptional: strategy === 2,
        consolidatedEncounters: true,
      });
      const seed = 100 + i;
      const rel = activeStoryRelationship(st)?.kind ?? null;
      const w21 = evaluatePersonalityV21(st, rel, seed).selectedPersonaId ?? "unclassified";
      const w22 = evaluatePersonalityV22(st, rel, seed).selectedPersonaId ?? "unclassified";
      v21Counts[w21] += 1;
      v22Counts[w22] += 1;
    }

    console.log("M20_SIM_V21_12K:", JSON.stringify(v21Counts));
    console.log("M20_SIM_V22_12K:", JSON.stringify(v22Counts));

    // All 12 personas must be reachable in V2.2 without 2-group romance inflation or 5-group crushing
    for (const p of personas) {
      expect(v22Counts[p.id], `V2.2 persona ${p.id} count`).toBeGreaterThanOrEqual(150);
      expect(v22Counts[p.id] / totalRuns, `V2.2 persona ${p.id} share`).toBeLessThan(0.22);
    }
    expect(v22Counts.music, "music should not collapse").toBeGreaterThanOrEqual(700);
    expect(v22Counts.romance, "single-click romance should not hijack").toBeLessThan(900);
    expect(v22Counts.unclassified).toBe(0);
  });

  it("does not let a single casual romance choice override a strongly music-aligned playthrough, and reaches all 12 representative profiles", () => {
    const qMap = Object.fromEntries(questions.map((q) => [q.id, q]));
    let musicWithOneRomance = initialDream();
    musicWithOneRomance = answerQuestion(musicWithOneRomance, qMap.partner, ["คนพิเศษในจินตนาการ"])!;
    musicWithOneRomance = answerQuestion(musicWithOneRomance, qMap.performance, ["ศิลปินที่มีชื่อเสียง"])!;
    musicWithOneRomance = answerQuestion(musicWithOneRomance, qMap.genres, ["ร็อก", "ป๊อป"])!;
    musicWithOneRomance = answerQuestion(musicWithOneRomance, qMap.energy, ["คาราโอเกะ", "เต้น"])!;
    musicWithOneRomance = answerQuestion(musicWithOneRomance, qMap.closing, ["ร้องเพลงด้วยกัน"])!;
    musicWithOneRomance = answerQuestion(musicWithOneRomance, qMap.priorities, ["ศิลปิน"])!;
    musicWithOneRomance = visitZone(musicWithOneRomance, "Karaoke");
    musicWithOneRomance = chooseZoneAction(musicWithOneRomance, "Karaoke", "ร้องเพลงกับเพื่อน");
    musicWithOneRomance = recordEncounter(musicWithOneRomance, "เพื่อนเก่า", 2, "entrance");

    const res = evaluatePersonalityV22(musicWithOneRomance, null, 77);
    expect(res.selectedPersonaId).toBe("music");

    // Representative profiles for all 12 personas
    const profiles: Record<string, ReturnType<typeof initialDream>> = {
      foodie: (() => {
        let s = answerQuestion(initialDream(), qMap.catering, ["บุฟเฟต์"])!;
        s = answerQuestion(s, qMap.priorities, ["อาหาร"])!;
        s = visitZone(s, "Food Zone");
        s = chooseZoneAction(s, "Food Zone", "แบ่งขนมกับเพื่อน");
        return recordEncounter(s, "อาหารก่อนเลย", 2, "entrance");
      })(),
      music: (() => {
        let s = answerQuestion(initialDream(), qMap.performance, ["ศิลปินที่มีชื่อเสียง"])!;
        s = answerQuestion(s, qMap.energy, ["คาราโอเกะ"])!;
        s = visitZone(s, "Karaoke");
        return chooseZoneAction(s, "Karaoke", "ร้องเพลงกับเพื่อน");
      })(),
      social: (() => {
        let s = answerQuestion(initialDream(), qMap.partner, ["เพื่อนใหม่"])!;
        s = answerQuestion(s, qMap.catering, ["ค็อกเทล"])!;
        s = answerQuestion(s, qMap.energy, ["พบเพื่อนใหม่"])!;
        return recordEncounter(s, "เพื่อนใหม่", 2, "entrance");
      })(),
      chill: (() => {
        let s = answerQuestion(initialDream(), qMap.theme, ["เรียบง่าย"])!;
        s = answerQuestion(s, qMap.dress, ["ตามสบาย"])!;
        s = answerQuestion(s, qMap.energy, ["นั่งพัก"])!;
        s = visitZone(s, "Chill Zone");
        return chooseZoneAction(s, "Chill Zone", "นั่งพักเงียบ ๆ");
      })(),
      adventure: (() => {
        let s = answerQuestion(initialDream(), qMap.theme, ["เทศกาลสีสัน"])!;
        s = answerQuestion(s, qMap.performance, ["ดีเจ"])!;
        s = visitZone(s, "Dance Floor");
        return chooseZoneAction(s, "Dance Floor", "เต้นกับเพื่อน");
      })(),
      creativity: (() => {
        let s = answerQuestion(initialDream(), qMap.theme, ["คืนดาว"])!;
        s = answerQuestion(s, qMap.dress, ["แฟนซี"])!;
        s = answerQuestion(s, qMap.priorities, ["ตกแต่ง", "โฟโต้บูธ"])!;
        s = visitZone(s, "Photobooth");
        return chooseZoneAction(s, "Photobooth", "ถ่ายภาพกับเพื่อน");
      })(),
      friendship: (() => {
        let s = answerQuestion(initialDream(), qMap.partner, ["เพื่อนเก่า"])!;
        s = answerQuestion(s, qMap.energy, ["คุยกับเพื่อน"])!;
        s = visitZone(s, "Chill Zone");
        s = chooseZoneAction(s, "Chill Zone", "คุยเบา ๆ กับเพื่อน");
        return recordEncounter(s, "เพื่อนเก่า", 2, "entrance");
      })(),
      romance: (() => {
        let s = answerQuestion(initialDream(), qMap.partner, ["คนพิเศษในจินตนาการ"])!;
        return recordEncounter(s, "คนที่เคยแอบชอบในจินตนาการ", 2, "entrance");
      })(),
      leadership: (() => {
        let s = answerQuestion(initialDream(), qMap.performance, ["การแสดงนักศึกษา"])!;
        s = answerQuestion(s, qMap.dress, ["สมาร์ตแคชชวล"])!;
        s = answerQuestion(s, qMap.energy, ["ภารกิจร่วมกัน"])!;
        return recordEncounter(s, "เพื่อนร่วมโปรเจกต์", 2, "entrance");
      })(),
      sentimental: (() => {
        let s = answerQuestion(initialDream(), qMap.theme, ["ย้อนวันเรียน"])!;
        s = answerQuestion(s, qMap.dress, ["ย้อนยุค"])!;
        s = answerQuestion(s, qMap.energy, ["ภาพหมู่", "วิดีโอความทรงจำ"])!;
        return answerQuestion(s, qMap.priorities, ["ของที่ระลึก"])!;
      })(),
      competitive: (() => {
        let s = answerQuestion(initialDream(), qMap.energy, ["เกมข้ามสาขา", "มินิเกม", "ลุ้นรางวัล"])!;
        s = visitZone(s, "Game Zone");
        return chooseZoneAction(s, "Game Zone", "ช่วยต่อสะพาน");
      })(),
      wildcard: (() => {
        // Balanced multi-interest explorer across 5+ personas and 3+ groups (no single dominant persona)
        let s = answerQuestion(initialDream(), qMap.theme, ["คืนดาว"])!;
        s = answerQuestion(s, qMap.dress, ["ตามสบาย"])!;
        s = answerQuestion(s, qMap.catering, ["บุฟเฟต์"])!;
        s = answerQuestion(s, qMap.performance, ["ศิลปินที่มีชื่อเสียง"])!;
        s = answerQuestion(s, qMap.energy, ["พบเพื่อนใหม่", "คาราโอเกะ", "เกมข้ามสาขา"])!;
        s = visitZone(s, "Photobooth");
        s = chooseZoneAction(s, "Photobooth", "ถ่ายภาพกับเพื่อน");
        s = visitZone(s, "Food Zone");
        s = chooseZoneAction(s, "Food Zone", "ดูเมนูก่อน");
        s = visitZone(s, "Chill Zone");
        s = chooseZoneAction(s, "Chill Zone", "นั่งพักเงียบ ๆ");
        s = visitZone(s, "Game Zone");
        return chooseZoneAction(s, "Game Zone", "ช่วยต่อสะพาน");
      })(),
    };

    for (const [expectedId, profile] of Object.entries(profiles)) {
      const outcome = evaluatePersonalityV22(profile, null, 77);
      expect(outcome.selectedPersonaId, `Profile for ${expectedId}`).toBe(expectedId);
    }
  });

  it("preserves explicit romance consent, counterfactual sensitivity, logistical/area invariance, and determinism", () => {
    const qMap = Object.fromEntries(questions.map((q) => [q.id, q]));
    let romantic = initialDream();
    romantic = answerQuestion(romantic, qMap.partner, ["คนพิเศษในจินตนาการ"])!;
    romantic = recordEncounter(romantic, "คนที่เคยแอบชอบในจินตนาการ", 2, "entrance");
    romantic = answerQuestion(romantic, qMap.theme, ["คืนดาว"])!;
    romantic = answerQuestion(romantic, qMap.energy, ["นั่งพัก"])!;

    const r1 = evaluatePersonalityV22(romantic, null, 77);
    const r2 = evaluatePersonalityV22(romantic, null, 77);
    expect(r1).toEqual(r2);
    expect(r1.selectedPersonaId).toBe("romance");

    // Counterfactual: remove explicit romance answers -> romance score must be 0
    let nonRomantic = initialDream();
    nonRomantic = answerQuestion(nonRomantic, qMap.partner, ["เพื่อนเก่า"])!;
    nonRomantic = recordEncounter(nonRomantic, "เพื่อนเก่า", 2, "entrance");
    nonRomantic = answerQuestion(nonRomantic, qMap.theme, ["คืนดาว"])!;
    nonRomantic = answerQuestion(nonRomantic, qMap.energy, ["นั่งพัก"])!;
    const rNon = evaluatePersonalityV22(nonRomantic, null, 77);
    expect(rNon.personaScores.find((p) => p.id === "romance")?.score).toBe(0);
    expect(rNon.selectedPersonaId).not.toBe("romance");

    // Logistical, financial, and multi-select area invariance
    let withLogistical = answerQuestion(nonRomantic, qMap.area, ["กรุงเทพฯ ชั้นใน", "พื้นที่ใกล้รถไฟฟ้า"])!;
    withLogistical = answerQuestion(withLogistical, qMap.budget_comfort, ["1000"])!;
    withLogistical = answerQuestion(withLogistical, qMap.budget_max, ["1500"])!;
    withLogistical = answerQuestion(withLogistical, qMap.attendance, ["น่าจะมา"])!;
    expect(evaluatePersonalityV22(withLogistical, null, 77)).toEqual(rNon);

    // evaluatePersonalityV22 stays V2.2 while deriveResult advances to current V2.3
    expect(evaluatePersonalityV22(romantic, null, 77).scoringVersion).toBe("v2.2");
    expect(deriveResult(romantic, 77, evaluatePersonalityV23(romantic,null,77)).scoring.scoringVersion).toBe("v2.3");
  });
});
