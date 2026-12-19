import { describe, expect, it } from "vitest";
import {
  activeStoryRelationship,
  answerQuestion,
  chooseZoneAction,
  deriveResult,
  initialDream,
  questions,
  recordEncounter,
  visitZone,
  zoneFriends,
} from "./dream";
import {
  evaluatePersonalityV2,
  evaluatePersonalityV21,
  evaluatePersonalityV22,
  evaluatePersonalityV23,
  personas,
  SCORING_V23_VERSION,
} from "./persona-catalog";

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

const M21_ENTRANCE_CHOICES = [
  "เดินเข้าไปหาแก๊งเพื่อนเก่า",
  "เข้าไปทำความรู้จักเพื่อนใหม่",
  "เดินไปหาคนพิเศษที่อยากเจอ",
  "เดินสุ่มไปแจมสักกลุ่ม",
  "ยิ้มทักทายแล้วขอเดินดูงานก่อน",
] as const;

function simulateM21Run(rng: () => number, visitCount: number, skipOptional: boolean) {
  let state = initialDream();
  const qMap = Object.fromEntries(questions.map((q) => [q.id, q]));

  state = answerQuestion(state, qMap.table_challenge, [pick(qMap.table_challenge.options!, rng)]) ?? state;
  state = answerQuestion(state, qMap.closing, pickMulti(qMap.closing.options!, 1 + Math.floor(rng() * 3), rng)) ?? state;
  state = answerQuestion(state, qMap.performance, [pick(qMap.performance.options!, rng)]) ?? state;
  state = answerQuestion(state, qMap.zones, pickMulti(qMap.zones.options!, 1 + Math.floor(rng() * 3), rng)) ?? state;
  state = answerQuestion(state, qMap.theme, [pick(["คืนดาว", "ย้อนวันเรียน", "เทศกาลสีสัน", "เรียบง่าย", "ธีมเอง"], rng)]) ?? state;
  state = answerQuestion(state, qMap.dress, [pick(["กาลา", "สมาร์ตแคชชวล", "ย้อนยุค", "แฟนซี", "ตามสบาย"], rng)]) ?? state;
  state = answerQuestion(state, qMap.catering, [pick(qMap.catering.options!, rng)]) ?? state;
  state = answerQuestion(state, qMap.genres, pickMulti(qMap.genres.options!.filter((o) => o !== "ไม่เจาะจง"), 1 + Math.floor(rng() * 3), rng)) ?? state;

  if (!skipOptional) {
    const energyChoices =
      rng() < 0.1
        ? ["นั่งพัก"]
        : pickMulti(
            qMap.energy.options!.filter((o) => o !== "นั่งพัก" && o !== "ชิมอาหาร"),
            1 + Math.floor(rng() * 3),
            rng,
          );
    state = answerQuestion(state, qMap.energy, energyChoices) ?? state;
  }

  if (visitCount > 0) {
    for (const zf of pickMulti(zoneFriends, visitCount, rng)) {
      state = visitZone(state, zf.zone);
      state = chooseZoneAction(state, zf.zone, rng() < 0.5 ? zf.sharedAction : zf.quietAction);
    }
  }

  state = recordEncounter(state, pick(M21_ENTRANCE_CHOICES, rng), 2, "entrance");
  return state;
}

describe("M21 — Personality Scoring V2.3 balance, M21 flow profiles, and historical preservation", () => {
  it("runs a 12,000-playthrough V2.2 vs V2.3 simulation with all 12 personas reachable and no dominance", () => {
    expect(SCORING_V23_VERSION).toBe("v2.3");
    const rng = lcg(20261213);
    const makeCounts = () =>
      Object.fromEntries([["unclassified", 0], ...personas.map((p) => [p.id, 0])]) as Record<string, number>;

    const v22Counts = makeCounts();
    const v23Counts = makeCounts();
    const totalRuns = 12000;

    for (let i = 0; i < totalRuns; i++) {
      const strategy = i % 3;
      const st = simulateM21Run(
        rng,
        strategy === 0 ? 1 + Math.floor(rng() * 6) : strategy === 1 ? Math.floor(rng() * 3) : 0,
        strategy === 2,
      );
      const seed = 100 + i;
      const rel = activeStoryRelationship(st)?.kind ?? null;
      v22Counts[evaluatePersonalityV22(st, rel, seed).selectedPersonaId ?? "unclassified"] += 1;
      v23Counts[evaluatePersonalityV23(st, rel, seed).selectedPersonaId ?? "unclassified"] += 1;
    }

    console.log("M21_SIM_V22_12K:", JSON.stringify(v22Counts));
    console.log("M21_SIM_V23_12K:", JSON.stringify(v23Counts));

    for (const p of personas) {
      expect(v23Counts[p.id], `V2.3 persona ${p.id} count`).toBeGreaterThanOrEqual(50);
      expect(v23Counts[p.id] / totalRuns, `V2.3 persona ${p.id} share`).toBeLessThan(0.22);
    }
    expect(v23Counts.unclassified).toBe(0);
  });

  it("reaches all 12 representative profiles using M21 inputs only and preserves explicit romance consent", () => {
    const qMap = Object.fromEntries(questions.map((q) => [q.id, q]));

    const profiles: Record<string, ReturnType<typeof initialDream>> = {
      foodie: (() => {
        let s = answerQuestion(initialDream(), qMap.catering, ["บุฟเฟต์"])!;
        s = visitZone(s, "Food Zone");
        s = chooseZoneAction(s, "Food Zone", "แบ่งขนมกับเพื่อน");
        return chooseZoneAction(visitZone(s, "Food Zone"), "Food Zone", "แบ่งขนมกับเพื่อน");
      })(),
      music: (() => {
        let s = answerQuestion(initialDream(), qMap.performance, ["ศิลปินที่มีชื่อเสียง"])!;
        s = answerQuestion(s, qMap.energy, ["คาราโอเกะ"])!;
        s = visitZone(s, "Karaoke");
        return chooseZoneAction(s, "Karaoke", "ร้องเพลงกับเพื่อน");
      })(),
      social: (() => {
        let s = answerQuestion(initialDream(), qMap.catering, ["ค็อกเทล"])!;
        s = answerQuestion(s, qMap.energy, ["พบเพื่อนใหม่"])!;
        return recordEncounter(s, "เข้าไปทำความรู้จักเพื่อนใหม่", 2, "entrance");
      })(),
      chill: (() => {
        let s = answerQuestion(initialDream(), qMap.theme, ["เรียบง่าย"])!;
        s = answerQuestion(s, qMap.table_challenge, ["ขอนั่งดูชิล ๆ ดีกว่า"])!;
        s = answerQuestion(s, qMap.energy, ["นั่งพัก"])!;
        s = visitZone(s, "Chill Zone");
        return chooseZoneAction(s, "Chill Zone", "นั่งพักเงียบ ๆ");
      })(),
      adventure: (() => {
        let s = answerQuestion(initialDream(), qMap.theme, ["เทศกาลสีสัน"])!;
        s = answerQuestion(s, qMap.table_challenge, ["รีบขึ้นเวทีเลย"])!;
        s = visitZone(s, "Dance Floor");
        return chooseZoneAction(s, "Dance Floor", "เต้นกับเพื่อน");
      })(),
      creativity: (() => {
        let s = answerQuestion(initialDream(), qMap.theme, ["คืนดาว"])!;
        s = answerQuestion(s, qMap.dress, ["แฟนซี"])!;
        s = answerQuestion(s, qMap.table_challenge, ["ช่วยคิดโชว์ให้ไม่เหมือนใคร"])!;
        s = visitZone(s, "Photobooth");
        return chooseZoneAction(s, "Photobooth", "ถ่ายภาพกับเพื่อน");
      })(),
      friendship: (() => {
        let s = answerQuestion(initialDream(), qMap.table_challenge, ["ขอเป็นกองเชียร์ตัวตึง"])!;
        s = answerQuestion(s, qMap.energy, ["คุยกับเพื่อน"])!;
        return recordEncounter(s, "เดินเข้าไปหาแก๊งเพื่อนเก่า", 2, "entrance");
      })(),
      romance: (() => {
        let s = answerQuestion(initialDream(), qMap.theme, ["เรียบง่าย"])!;
        return recordEncounter(s, "เดินไปหาคนพิเศษที่อยากเจอ", 2, "entrance");
      })(),
      leadership: (() => {
        let s = answerQuestion(initialDream(), qMap.performance, ["การแสดงนักศึกษา"])!;
        s = answerQuestion(s, qMap.table_challenge, ["รับหน้าที่จัดทีมและแบ่งงาน"])!;
        return answerQuestion(s, qMap.energy, ["ภารกิจร่วมกัน"])!;
      })(),
      sentimental: (() => {
        let s = answerQuestion(initialDream(), qMap.theme, ["ย้อนวันเรียน"])!;
        s = answerQuestion(s, qMap.dress, ["ย้อนยุค"])!;
        return answerQuestion(s, qMap.energy, ["ภาพหมู่", "วิดีโอความทรงจำ"])!;
      })(),
      competitive: (() => {
        let s = answerQuestion(initialDream(), qMap.table_challenge, ["ขอวางแผนเอาชนะก่อน"])!;
        s = answerQuestion(s, qMap.energy, ["เกมข้ามสาขา", "มินิเกม"])!;
        s = visitZone(s, "Game Zone");
        return chooseZoneAction(s, "Game Zone", "ช่วยต่อสะพาน");
      })(),
      wildcard: (() => {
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
      const res = evaluatePersonalityV23(profile, null, 77);
      expect(res.selectedPersonaId, `V2.3 profile for ${expectedId}`).toBe(expectedId);
    }

    // Counterfactual: swap romance entrance to neutral social -> romance strictly 0
    const nonRomantic = recordEncounter(
      answerQuestion(initialDream(), qMap.theme, ["เรียบง่าย"])!,
      "ยิ้มทักทายแล้วขอเดินดูงานก่อน",
      2,
      "entrance",
    );
    expect(evaluatePersonalityV23(nonRomantic, null, 77).personaScores.find((p) => p.id === "romance")?.score).toBe(0);

    // Logistical / financial / multi-select area invariance + determinism + deriveResult v2.3
    let withLogistical = answerQuestion(nonRomantic, qMap.area, ["กรุงเทพฯ ชั้นใน", "ปทุมธานี"])!;
    withLogistical = answerQuestion(withLogistical, qMap.budget_comfort, ["500"])!;
    withLogistical = answerQuestion(withLogistical, qMap.budget_max, ["1000"])!;
    expect(evaluatePersonalityV23(withLogistical, null, 77)).toEqual(evaluatePersonalityV23(nonRomantic, null, 77));
    expect(deriveResult(profiles.music, 77, evaluatePersonalityV23(profiles.music,null,77)).scoring.scoringVersion).toBe("v2.3");

    // Historical V2.0 / V2.1 / V2.2 evaluators remain intact
    expect(evaluatePersonalityV2(profiles.music, null, 77).scoringVersion).toBe("v2.0");
    expect(evaluatePersonalityV21(profiles.music, null, 77).scoringVersion).toBe("v2.1");
    expect(evaluatePersonalityV22(profiles.music, null, 77).scoringVersion).toBe("v2.2");
  });
});
