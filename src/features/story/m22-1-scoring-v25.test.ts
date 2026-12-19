import { describe, expect, it } from "vitest";
import {
  activeStoryRelationship,
  chooseZoneAction,
  deriveResult,
  initialDream,
  questions,
  recordEncounter,
  visitZone,
  zoneActions,
  type DreamState,
} from "./dream";
import {
  evaluatePersonalityV2,
  evaluatePersonalityV21,
  evaluatePersonalityV22,
  evaluatePersonalityV23,
  evaluatePersonalityV24,
  evaluatePersonalityV25,
  personas,
} from "./persona-catalog";

function play(
  energy: string[],
  role: string,
  entrance: string,
  actions: Record<string, string> = {},
  closing: string[] = [],
): DreamState {
  const s = initialDream();
  s.planning = { energy, table_challenge: role ? [role] : [], closing };
  s.story.zoneActions = actions;
  s.story.visitedZones = Object.keys(actions);
  if (entrance) s.story.encounterChoices[2] = entrance;
  return s;
}

const friends = "เดินเข้าไปหาแก๊งเพื่อนเก่า";
const stranger = "เข้าไปทำความรู้จักเพื่อนใหม่";
const special = "เดินไปหาคนพิเศษที่อยากเจอ";
const randomJoin = "เดินสุ่มไปแจมสักกลุ่ม";
const chillGreet = "ยิ้มทักทายแล้วขอเดินดูงานก่อน";

describe("M22.1 — Personality Scoring V2.5 balance, consistency, and compatibility (RED -> GREEN)", () => {
  it("uses v2.5 in deriveResult, ignores non-behavioral survey fields, deduplicates, and enforces explicit romance consent", () => {
    expect(deriveResult(initialDream()).scoring.scoringVersion).toBe("v2.7");
    expect(evaluatePersonalityV25(initialDream(), null, 66).selectedPersonaId).toBeNull();

    const base = play(["พบเพื่อนใหม่"], "", stranger);
    const noisy: DreamState = {
      ...base,
      planning: {
        ...base.planning,
        energy: ["พบเพื่อนใหม่", "พบเพื่อนใหม่"],
        ...Object.fromEntries(
          questions
            .filter((q) => !["energy", "closing", "table_challenge"].includes(q.id))
            .map((q) => [q.id, [q.options?.[0] ?? "ข้อความกำหนดเอง"]]),
        ),
        budget_comfort: ["1500"],
        budget_max: ["2000"],
        attendance: ["น่าจะมา"],
        artists: ["ศิลปินตัวอย่าง A"],
        drinks: ["แอลกอฮอล์จ่ายแยกเมื่อกฎหมายอนุญาต"],
      },
    };
    expect(evaluatePersonalityV25(noisy, null, 66)).toEqual(evaluatePersonalityV25(base, null, 66));

    // Romance requires explicit consent: special entrance + chill choices -> chill, romance=0 if non-romantic
    expect(evaluatePersonalityV25(base, null, 66).personaScores.find((p) => p.id === "romance")?.score).toBe(0);
    expect(evaluatePersonalityV25(play(["นั่งพัก"], "ขอนั่งดูชิล ๆ ดีกว่า", special), null, 66).selectedPersonaId).toBe("chill");

    // Counterfactual: swapping special entrance to chillGreet removes romance eligibility
    const romantic = play([], "", special, { Photobooth: "ชมภาพก่อน" });
    expect(evaluatePersonalityV25(romantic, "romance", 66).selectedPersonaId).toBe("romance");
    const nonRomantic = play([], "", chillGreet, { Photobooth: "ชมภาพก่อน" });
    expect(evaluatePersonalityV25(nonRomantic, null, 66).personaScores.find((p) => p.id === "romance")?.score).toBe(0);
  });

  it("reaches all 12 representative personas with >= 2 independent evidence items and preserves historical V2.0–V2.4", () => {
    const profiles: Record<string, DreamState> = {
      foodie: play(["ชิมอาหาร"], "", friends, { "Food Zone": "แบ่งขนมกับเพื่อน" }),
      music: play(["คาราโอเกะ"], "", stranger, { Karaoke: "ร้องเพลงกับเพื่อน" }, ["ร้องเพลงด้วยกัน"]),
      social: play(["พบเพื่อนใหม่"], "", stranger, { "Chill Zone": "คุยเบา ๆ กับเพื่อน" }),
      chill: play(["นั่งพัก"], "ขอนั่งดูชิล ๆ ดีกว่า", chillGreet, { "Chill Zone": "นั่งพักเงียบ ๆ" }),
      adventure: play(["เต้น"], "รีบขึ้นเวทีเลย", randomJoin, { "Dance Floor": "เต้นกับเพื่อน" }),
      creativity: play([], "ช่วยคิดโชว์ให้ไม่เหมือนใคร", "", { Photobooth: "ถ่ายภาพกับเพื่อน" }, ["ฉายอวตารรวมในจินตนาการ"]),
      friendship: play(["คุยกับเพื่อน"], "ขอเป็นกองเชียร์ตัวตึง", friends, { "Game Zone": "เชียร์ทีม" }),
      romance: play([], "", special, { Photobooth: "ชมภาพก่อน" }),
      leadership: play(["ภารกิจร่วมกัน"], "รับหน้าที่จัดทีมและแบ่งงาน", ""),
      sentimental: play(["วิดีโอความทรงจำ"], "", friends, { Photobooth: "ชมภาพก่อน" }, ["ถ่ายภาพหมู่"]),
      competitive: play(["มินิเกม"], "ขอวางแผนเอาชนะก่อน", "", { "Game Zone": "ช่วยต่อสะพาน" }),
      wildcard: play(
        ["ชิมอาหาร"],
        "ช่วยคิดโชว์ให้ไม่เหมือนใคร",
        stranger,
        { "Chill Zone": "นั่งพักเงียบ ๆ", "Game Zone": "ช่วยต่อสะพาน" },
        ["เต้นเพลงสุดท้าย"],
      ),
    };

    for (const [id, st] of Object.entries(profiles)) {
      const res = evaluatePersonalityV25(st, id === "romance" ? "romance" : null, 66);
      expect(res.selectedPersonaId, id).toBe(id);
      expect(res.personaScores.find((p) => p.id === id)?.evidence.length).toBeGreaterThanOrEqual(2);
    }

    // Short route (0 zones) and exploration-heavy route (6 zones) both produce valid outcomes
    const shortRoute = play(["ชิมอาหาร"], "ขอวางแผนเอาชนะก่อน", stranger);
    expect(evaluatePersonalityV25(shortRoute, null, 66).selectedPersonaId).not.toBeNull();

    let heavyRoute = initialDream();
    for (const z of Object.keys(zoneActions)) {
      heavyRoute = visitZone(heavyRoute, z);
      heavyRoute = chooseZoneAction(heavyRoute, z, zoneActions[z][0]);
    }
    heavyRoute = recordEncounter(heavyRoute, friends, 2, "entrance");
    expect(evaluatePersonalityV25(heavyRoute, activeStoryRelationship(heavyRoute)?.kind ?? null, 66).selectedPersonaId).not.toBeNull();

    // Historical evaluators untouched
    expect(evaluatePersonalityV2(profiles.music, null, 66).scoringVersion).toBe("v2.0");
    expect(evaluatePersonalityV21(profiles.music, null, 66).scoringVersion).toBe("v2.1");
    expect(evaluatePersonalityV22(profiles.music, null, 66).scoringVersion).toBe("v2.2");
    expect(evaluatePersonalityV23(profiles.music, null, 66).scoringVersion).toBe("v2.3");
    expect(evaluatePersonalityV24(profiles.music, null, 66).scoringVersion).toBe("v2.4");
  });

  it("pairs 12,000 seeded M22 nights (V2.4 vs V2.5): reduces friendship dominance and raises foodie/social/sentimental", () => {
    let seed = 20261214;
    const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
    const pick = <T,>(items: readonly T[]) => items[Math.floor(rand() * items.length)];
    const sample = (items: string[], n: number) => {
      const pool = [...items];
      return Array.from({ length: n }, () => pool.splice(Math.floor(rand() * pool.length), 1)[0]);
    };
    const options = (id: string) => questions.find((q) => q.id === id)!.options!;

    const v24Counts: Record<string, number> = Object.fromEntries([["unclassified", 0], ...personas.map((p) => [p.id, 0])]);
    const v25Counts: Record<string, number> = Object.fromEntries([["unclassified", 0], ...personas.map((p) => [p.id, 0])]);

    const totalRuns = 12000;
    for (let i = 0; i < totalRuns; i++) {
      const n = 1 + Math.floor(rand() * 3);
      const tickets =
        rand() < 0.1
          ? ["นั่งพัก"]
          : sample(
              options("energy").filter((x) => x !== "นั่งพัก"),
              n,
            );
      const actions = Object.fromEntries(sample(Object.keys(zoneActions), i % 7).map((z) => [z, pick(zoneActions[z])]));
      const state = play(
        tickets,
        pick(options("table_challenge")),
        pick([friends, stranger, special, randomJoin, chillGreet]),
        actions,
        sample(options("closing"), 1 + Math.floor(rand() * 3)),
      );
      const rel = i % 7 && rand() < 0.3 ? pick(["romance", "friendship", "quiet"] as const) : null;
      const r24 = evaluatePersonalityV24(state, rel, i);
      const r25 = evaluatePersonalityV25(state, rel, i);
      v24Counts[r24.selectedPersonaId ?? "unclassified"] += 1;
      v25Counts[r25.selectedPersonaId ?? "unclassified"] += 1;
    }

    console.log("M22_1_SIM_V24_12K:", JSON.stringify(v24Counts));
    console.log("M22_1_SIM_V25_12K:", JSON.stringify(v25Counts));

    expect(v25Counts.unclassified).toBe(0);
    for (const p of personas) {
      expect(v25Counts[p.id], `V2.5 ${p.id} count`).toBeGreaterThanOrEqual(180);
      expect(v25Counts[p.id] / totalRuns, `V2.5 ${p.id} share`).toBeLessThan(0.22);
    }
    expect(v25Counts.friendship).toBeLessThan(v24Counts.friendship);
    expect(v25Counts.foodie).toBeGreaterThan(v24Counts.foodie);
    expect(v25Counts.social).toBeGreaterThan(v24Counts.social);
    expect(v25Counts.sentimental).toBeGreaterThan(v24Counts.sentimental);
  });
});
