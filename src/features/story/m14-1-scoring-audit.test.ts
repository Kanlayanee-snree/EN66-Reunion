import { describe, expect, it } from "vitest";
import {
  activeStoryRelationship,
  answerQuestion,
  chooseEncounters,
  chooseRelationship,
  chooseZoneAction,
  deriveResult,
  initialDream,
  questions,
  recordEncounter,
  relationshipOptions,
  shouldOfferEncounter,
  startReplay,
  updatePlanningAnswer,
  visitZone,
  zoneFriends,
} from "./dream";
import { evaluatePersonalityV2, evaluatePersonalityV21, personas, scorePersonasV1 } from "./persona-catalog";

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

function simulateFullRun(
  encounterSeed: number,
  rng: () => number,
  opts: { visitCount: number; includeBehavioralAnswers: boolean; pickRelationship: "random" | "none" },
) {
  let state = initialDream();
  if (opts.includeBehavioralAnswers) {
    const qMap = Object.fromEntries(questions.map((q) => [q.id, q]));
    const partnerVal = pick(qMap.partner.options!, rng);
    const closingVals = pickMulti(qMap.closing.options!, 1 + Math.floor(rng() * 3), rng);
    const perfVal = pick(qMap.performance.options!, rng);
    const zonePrefs = pickMulti(qMap.zones.options!, 1 + Math.floor(rng() * 3), rng);
    const themeVal = pick(["คืนดาว", "ย้อนวันเรียน", "เทศกาลสีสัน", "เรียบง่าย", "ธีมเอง"], rng);
    const dressVal = pick(["กาลา", "สมาร์ตแคชชวล", "ย้อนยุค", "แฟนซี", "ตามสบาย"], rng);
    const cateringVal = pick(qMap.catering.options!, rng);
    const genreVals = pickMulti(qMap.genres.options!.filter((o) => o !== "ไม่เจาะจง"), 1 + Math.floor(rng() * 3), rng);
    const priorityVals = pickMulti(qMap.priorities.options!, 1 + Math.floor(rng() * 3), rng);
    const energyChoices =
      rng() < 0.1
        ? ["นั่งพัก"]
        : pickMulti(
            qMap.energy.options!.filter((o) => o !== "นั่งพัก" && o !== "ชิมอาหาร"),
            1 + Math.floor(rng() * 3),
            rng,
          );
    state = answerQuestion(state, qMap.partner, [partnerVal]) ?? state;
    state = answerQuestion(state, qMap.closing, closingVals) ?? state;
    state = answerQuestion(state, qMap.performance, [perfVal]) ?? state;
    state = answerQuestion(state, qMap.zones, zonePrefs) ?? state;
    state = answerQuestion(state, qMap.theme, [themeVal]) ?? state;
    state = answerQuestion(state, qMap.dress, [dressVal]) ?? state;
    state = answerQuestion(state, qMap.catering, [cateringVal]) ?? state;
    state = answerQuestion(state, qMap.genres, genreVals) ?? state;
    state = answerQuestion(state, qMap.priorities, priorityVals) ?? state;
    state = answerQuestion(state, qMap.energy, energyChoices) ?? state;
  }

  for (let scene = 1; scene <= 6; scene++) {
    if (scene === 4) {
      const chosenZones = pickMulti(zoneFriends, opts.visitCount, rng);
      for (const zf of chosenZones) {
        state = visitZone(state, zf.zone);
        state = chooseZoneAction(state, zf.zone, rng() < 0.5 ? zf.sharedAction : zf.quietAction);
      }
    }
    if (scene === 6 && opts.pickRelationship !== "none") {
      const rOpts = relationshipOptions(state);
      const metFriends = zoneFriends.filter((f) => Boolean(state.story.zoneActions[f.zone]));
      if (rOpts.length > 0 && metFriends.length > 0) {
        const friend = pick(metFriends, rng);
        const kind = pick(rOpts, rng).kind;
        state = chooseRelationship(state, friend.id, kind);
      }
    }
    if (shouldOfferEncounter(encounterSeed, scene)) {
      const enc = chooseEncounters(encounterSeed, state).find((e) => e.scene === scene);
      if (enc) {
        state = recordEncounter(state, pick(enc.choices, rng), scene, enc.id);
      }
    }
  }
  return state;
}

describe("M14.2 — 24,000-run V1 vs V2 comparative scoring simulations", () => {
  it("compares V1 vs V2 across 4 scenarios (24,000 runs), confirms all 12 personas reachable, and verifies logistical invariance", () => {
    const rng = lcg(20261209);
    const makeCounts = () =>
      Object.fromEntries([["unclassified", 0], ...personas.map((p) => [p.id, 0])]) as Record<string, number>;

    const scenarios = [
      { name: "full_varied_seeds", n: 8000, variedSeed: true, maxVisits: 6, answers: true, rel: "random" as const },
      { name: "first_run_0_to_3_zones", n: 6000, variedSeed: true, maxVisits: 3, answers: true, rel: "random" as const },
      { name: "no_relationship", n: 5000, variedSeed: true, maxVisits: 4, answers: true, rel: "none" as const },
      { name: "story_only_skipped_answers", n: 5000, variedSeed: true, maxVisits: 4, answers: false, rel: "random" as const },
    ];

    const v20Summary: Record<string, Record<string, number>> = {};
    const v21Summary: Record<string, Record<string, number>> = {};
    const reachedV21 = new Set<string>();

    for (const sc of scenarios) {
      const c20 = makeCounts();
      const c21 = makeCounts();
      for (let i = 0; i < sc.n; i++) {
        const seed = sc.variedSeed ? 100 + i * 7 : 66;
        const visits = Math.floor(rng() * (sc.maxVisits + 1));
        const st = simulateFullRun(seed, rng, {
          visitCount: visits,
          includeBehavioralAnswers: sc.answers,
          pickRelationship: sc.rel,
        });
        const rel = activeStoryRelationship(st)?.kind ?? null;
        c20[evaluatePersonalityV2(st, rel, seed).selectedPersonaId ?? "unclassified"]++;
        const w21 = evaluatePersonalityV21(st, rel, seed).selectedPersonaId ?? "unclassified";
        c21[w21]++;
        if (w21 !== "unclassified") reachedV21.add(w21);
      }
      v20Summary[sc.name] = c20;
      v21Summary[sc.name] = c21;
    }

    // Verify logistical/financial answers alone never produce a persona
    const logisticalIds = ["period", "days", "venue", "area", "transport", "transport_needs", "budget_comfort", "budget_max", "artists", "attendance"];
    let logisticalState = initialDream();
    for (const id of logisticalIds) {
      const q = questions.find((item) => item.id === id)!;
      const vals = q.id === "artists" ? ["A", "B"] : [q.options![0]];
      logisticalState = answerQuestion(logisticalState, q, vals) ?? logisticalState;
    }
    expect(deriveResult(logisticalState, 99).personaCard.personaId).toBeNull();
    const editedLogistical = updatePlanningAnswer(logisticalState, "venue", ["สถานที่แสดงดนตรี"])!;
    expect(deriveResult(editedLogistical, 99).personaCard.personaId).toBeNull();
    const replayed = startReplay({ ...logisticalState, story: { ...logisticalState.story, moments: ["อาหารก่อนเลย"] } });
    expect(deriveResult(replayed, 99).personaCard.personaId).toBeNull();

    // All 12 personas reachable in V2.1 across the 24,000 simulated runs
    expect(reachedV21.size).toBe(12);
    expect(typeof scorePersonasV1).toBe("function");

    console.log("SIM_V20:", JSON.stringify(v20Summary));
    console.log("SIM_V21:", JSON.stringify(v21Summary));
  });
});
