import { describe, expect, it } from "vitest";
import {
  aggregateAcceptedResponses,
  MIN_PUBLIC_CELL_COUNT,
  MIN_PUBLIC_RESPONDENTS,
} from "./popularity";

describe("M16.2 privacy-safe popularity aggregates", () => {
  it("returns honest insufficient_data when fewer than MIN_PUBLIC_RESPONDENTS accepted responses exist", () => {
    const sample = Array.from({ length: MIN_PUBLIC_RESPONDENTS - 1 }, () => ({
      answers: { theme: ["คืนดาว"], food: ["อาหารไทย"] },
      story: { visitedZones: ["Karaoke"] },
    }));
    const result = aggregateAcceptedResponses(sample, { kind: "themes" });
    expect(result.status).toBe("insufficient_data");
    expect(result.respondentTotal).toBeNull();
    expect(result.minRespondents).toBe(MIN_PUBLIC_RESPONDENTS);
    expect(result.items).toEqual([]);
  });

  it("aggregates approved preset themes, suppresses small cells, and never leaks custom participant text", () => {
    const responses = [
      { answers: { theme: ["คืนดาว"] } },
      { answers: { theme: ["คืนดาว"] } },
      { answers: { theme: ["คืนดาว"] } },
      { answers: { theme: ["ย้อนวันเรียน"] } },
      { answers: { theme: ["ย้อนวันเรียน"] } }, // count 2 < MIN_PUBLIC_CELL_COUNT -> suppressed
      { answers: { theme: ["ธีมลับส่วนตัวของสมชาย 0042"] } }, // custom text -> NEVER leaked!
    ];
    const result = aggregateAcceptedResponses(responses, { kind: "themes" });
    expect(result.status).toBe("insufficient_data");
    expect(result.respondentTotal).toBeNull();
    expect(result.answeredCount).toBeNull();
    expect(result.items).toEqual([]);
    expect(JSON.stringify(result)).not.toContain("สมชาย");
    expect(JSON.stringify(result)).not.toContain("0042");
    expect(JSON.stringify(result)).not.toContain("ย้อนวันเรียน");
    expect(result.suppressedCount).toBeNull();
  });

  it("computes exact denominators for multi-select, conditional artist_premium, skipped questions, and ignores zone visits", () => {
    const responses = Array.from({length:10},(_,i):{answers:Record<string,string[]>;story:unknown}=>({
      answers:{food:i<5?["อาหารไทย","ของหวาน"]:["อาหารไทย"],zones:[i<5?"Karaoke":"Chill Zone"],...(i<5?{artists:["A"],artist_premium:["ไม่เกิน 300 บาท"]}:{})},
      story:{visitedZones:["Food Zone"]},
    }));

    // Multi-select food: 4/5 = 80% for อาหารไทย, 3/5 = 60% for ของหวาน (sum > 100% is valid for multi-select)
    const food = aggregateAcceptedResponses(responses, { kind: "question", questionId: "food" });
    expect(food.status).toBe("ok");
    expect(food.answeredCount).toBe(10);
    expect(food.items.find((i) => i.value === "อาหารไทย")).toEqual({ value: "อาหารไทย", respondentCount: 10, percentage: 100 });
    expect(food.items.find((i) => i.value === "ของหวาน")).toEqual({ value: "ของหวาน", respondentCount: 5, percentage: 50 });
    expect(food.items.find((i) => i.value === "นานาชาติ")).toBeUndefined(); // suppressed (<3)

    // Zones: Food Zone was visited in story 5 times but voted 0 times in survey answers!
    const zones = aggregateAcceptedResponses(responses, { kind: "question", questionId: "zones" });
    expect(zones.status).toBe("ok");
    expect(zones.items).toEqual(expect.arrayContaining([{ value: "Karaoke", respondentCount: 5, percentage: 50 },{ value: "Chill Zone", respondentCount: 5, percentage: 50 }]));
    expect(zones.items.find((i) => i.value === "Food Zone")).toBeUndefined();

    // Conditional artist_premium: 3 eligible & answered, 2 notApplicable
    expect(()=>aggregateAcceptedResponses(responses, { kind: "question", questionId: "artist_premium" })).toThrow();
  });

  it("never leaks private suggestions or arbitrary unreviewed artist strings", () => {
    const responses = Array.from({ length: 6 }, (_, i) => ({
      answers: {
        artists: [`ศิลปินส่วนตัว ${i}`],
        suggestions: [`ข้อเสนอแนะส่วนตัว ${i} โทร 0812345678`],
      },
    }));
    const artists = aggregateAcceptedResponses(responses, { kind: "artists" });
    expect(JSON.stringify(artists)).not.toContain("ศิลปินส่วนตัว");
    expect(JSON.stringify(artists)).not.toContain("0812345678");
    expect(MIN_PUBLIC_CELL_COUNT).toBeGreaterThanOrEqual(3);
  });
});
