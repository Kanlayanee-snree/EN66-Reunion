import { describe, expect, it } from "vitest";
import { validateAnswers } from "../contracts/catalog";
import { initialAvatar } from "../avatar/config";
import { questions, reopenAnswer } from "../story/dream";
import { rehydrateDreamState } from "../story/dream-game";
import { evaluatePersonalityV2, evaluatePersonalityV21, evaluatePersonalityV22 } from "../story/persona-scoring-v2";
import { collectRun, initialSession } from "../story/session";
import { summarizeAnswers } from "./organizer-analytics";
import { aggregateAcceptedResponses } from "./popularity";

function completeAnswers(overrides: Record<string, string[]> = {}): Record<string, string[]> {
  const base = Object.fromEntries(
    questions
      .filter((q) => q.id !== "artist_premium" && q.id !== "suggestions")
      .map((q) => [q.id, q.type === "text" ? (q.optional ? [] : ["ตัวอย่าง"]) : [q.options![0]]]),
  );
  return { ...base, ...overrides };
}

describe("M20.1 — Legacy compatibility, multi-select denominators, budget draft restoration, and V2.1/V2.2 compatibility", () => {
  it("accepts both legacy single-value and multi-select area answers in final validation and rehydration", () => {
    const legacy = validateAnswers(completeAnswers({ area: ["กรุงเทพฯ ชั้นใน"] }), "final");
    expect(legacy.success).toBe(true);

    const multi = validateAnswers(completeAnswers({ area: ["กรุงเทพฯ ชั้นใน", "พื้นที่ใกล้รถไฟฟ้า"] }), "final");
    expect(multi.success).toBe(true);

    const legacyState = legacy.success ? legacy.state : undefined;
    const restoredLegacy = rehydrateDreamState(
      null,
      {
        runId: "11111111-1111-4111-8111-111111111111",
        revision: 1,
        seed: 77,
        avatar: initialAvatar,
        answers: completeAnswers({ area: ["ปทุมธานี"] }),
        story: { events: [] },
        scoring: evaluatePersonalityV21(legacyState!, null, 77),
        photos: [],
      },
    );
    expect(restoredLegacy.planning.area).toEqual(["ปทุมธานี"]);
  });

  it("computes multi-select analytics denominators over answered respondents only and handles mixed legacy + multi rows", () => {
    const rows: Record<string, string[]>[] = [
      { area: ["กรุงเทพฯ ชั้นใน"] }, // legacy single
      { area: ["กรุงเทพฯ ชั้นใน", "ปทุมธานี", "ปทุมธานี"] }, // multi + duplicate probe
      { area: [] }, // skipped
      {}, // missing
    ];
    const summary = summarizeAnswers(rows).find((q) => q.id === "area")!;
    expect(summary.eligible).toBe(4);
    expect(summary.answered).toBe(2);
    expect(summary.skipped).toBe(1);
    expect(summary.missing).toBe(1);
    expect(summary.denominator).toBe("answered respondents");
    expect(summary.items.find((i) => i.value === "กรุงเทพฯ ชั้นใน")?.count).toBe(2);
    expect(summary.items.find((i) => i.value === "กรุงเทพฯ ชั้นใน")?.percentage).toBe(100);
    expect(summary.items.find((i) => i.value === "ปทุมธานี")?.count).toBe(1);
    expect(summary.items.find((i) => i.value === "ปทุมธานี")?.percentage).toBe(50);

    // Public popularity with >= 5 answered respondents and >= 5 cell counts
    const pubRows = Array.from({ length: 6 }, () => ({
      answers: { area: ["กรุงเทพฯ ชั้นใน", "พื้นที่ใกล้รถไฟฟ้า"] },
    }));
    const pop = aggregateAcceptedResponses(pubRows, { kind: "question", questionId: "area" });
    expect(pop.status).toBe("ok");
    expect(pop.answeredCount).toBe(6);
    expect(pop.items.every((i) => i.percentage === 100)).toBe(true);
  });

  it("restores partial and complete budget drafts and preserves comfort when reopening max", () => {
    const partial = rehydrateDreamState(
      {
        id: "22222222-2222-4222-8222-222222222222",
        revision: 2,
        seed: 88,
        avatar: initialAvatar,
        state: {
          answers: { budget_comfort: ["700"] },
          story: { events: [] },
        },
      },
      null,
    );
    expect(partial.planning.budget_comfort).toEqual(["700"]);
    expect(partial.planning.budget_max).toBeUndefined();

    const both = rehydrateDreamState(
      {
        id: "33333333-3333-4333-8333-333333333333",
        revision: 3,
        seed: 88,
        avatar: initialAvatar,
        state: {
          answers: { budget_comfort: ["700"], budget_max: ["1000"] },
          story: { events: [] },
        },
      },
      null,
    );
    expect(reopenAnswer(both, "budget_max").planning).toEqual({ budget_comfort: ["700"] });
    expect(reopenAnswer(both, "budget_comfort").planning).toEqual({});
  });

  it("preserves V2.0 and V2.1 evaluators alongside V2.2 and accepts both V2.1 and V2.2 stored results", () => {
    const validated = validateAnswers(completeAnswers({ partner: ["เพื่อนเก่า"] }), "final");
    expect(validated.success).toBe(true);
    if (!validated.success) return;

    const v20 = evaluatePersonalityV2(validated.state, null, 66);
    const v21 = evaluatePersonalityV21(validated.state, null, 66);
    const v22 = evaluatePersonalityV22(validated.state, null, 66);
    expect(v20.scoringVersion).toBe("v2.0");
    expect(v21.scoringVersion).toBe("v2.1");
    expect(v22.scoringVersion).toBe("v2.2");

    // Stored V2.1 result and new V2.2 result both work in session collection
    const s1 = collectRun(initialSession(), validated.state, 66, v21);
    const s2 = collectRun(s1, validated.state, 67, v22);
    expect(s1.personas.length).toBeGreaterThanOrEqual(1);
    expect(s2.runs).toHaveLength(2);
  });
});
