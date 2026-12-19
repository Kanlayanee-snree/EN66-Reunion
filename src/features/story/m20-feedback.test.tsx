import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { answerQuestion, budgetValid, initialDream, questions, toggleSelection } from "./dream";
import { validateAnswers } from "../contracts/catalog";
import { summarizeAnswers } from "../server/organizer-analytics";
import { aggregateAcceptedResponses } from "../server/popularity";
import { AreaHighlightMap } from "./venue-planner";
import { CombinedBudgetSummary } from "./budget-desk";
import { CombinedBudgetPlanner } from "./party-interactions";
import { PreferenceEditor } from "./preference-editor";

const labels: Record<string, string> = {
  "300": "ไม่เกิน 300 บาท",
  "500": "301–500 บาท",
  "700": "501–700 บาท",
  "1000": "701–1,000 บาท",
  "1500": "1,001–1,500 บาท",
  "2000": "1,501–2,000 บาท",
  "2001+": "มากกว่า 2,000 บาท",
  decline: "ไม่สะดวกตอบ",
};

describe("M20 — User Feedback Improvements & Requirements 7-8", () => {
  it("supports multi-select meeting areas without arbitrary max, preserves legacy single values, and deduplicates analytics", () => {
    const areaQ = questions.find((q) => q.id === "area")!;
    expect(areaQ.prompt).toBe("ถ้าจะนัดเจอกัน คุณสะดวกเดินทางไปโซนไหนบ้าง?");
    expect(areaQ.type).toBe("multi");
    expect(areaQ.max).toBeUndefined();

    // Select all 4 areas, deselect one
    let sel: string[] = [];
    for (const opt of areaQ.options!) {
      sel = toggleSelection(areaQ, sel, opt);
    }
    expect(sel).toHaveLength(4);
    sel = toggleSelection(areaQ, sel, "ปทุมธานี");
    expect(sel).toEqual(["กรุงเทพฯ ชั้นใน", "กรุงเทพฯ รอบนอก", "พื้นที่ใกล้รถไฟฟ้า"]);

    // Legacy single-value compatibility & multi-value validation
    const single = answerQuestion(initialDream(), areaQ, ["กรุงเทพฯ ชั้นใน"]);
    expect(single?.planning.area).toEqual(["กรุงเทพฯ ชั้นใน"]);
    const multi = answerQuestion(initialDream(), areaQ, sel);
    expect(multi?.planning.area).toEqual(sel);
    expect(validateAnswers({ area: ["กรุงเทพฯ ชั้นใน"] }, "draft").success).toBe(true);
    expect(validateAnswers({ area: sel }, "draft").success).toBe(true);

    // Map highlights multiple areas
    const mapHtml = renderToStaticMarkup(<AreaHighlightMap selected={["กรุงเทพฯ ชั้นใน", "ปทุมธานี"]} />);
    expect(mapHtml).toContain('data-map-pin="กรุงเทพฯ ชั้นใน" data-selected="true"');
    expect(mapHtml).toContain('data-map-pin="ปทุมธานี" data-selected="true"');

    // Organizer analytics deduplicates duplicate entries per respondent & computes unique %
    const summary = summarizeAnswers([
      { area: ["กรุงเทพฯ ชั้นใน", "กรุงเทพฯ ชั้นใน", "ปทุมธานี"] },
      { area: ["กรุงเทพฯ ชั้นใน"] },
    ]);
    const areaStat = summary.find((q) => q.id === "area")!;
    expect(areaStat.answered).toBe(2);
    expect(areaStat.items.find((i) => i.value === "กรุงเทพฯ ชั้นใน")?.count).toBe(2);
    expect(areaStat.items.find((i) => i.value === "กรุงเทพฯ ชั้นใน")?.percentage).toBe(100);
    expect(areaStat.items.find((i) => i.value === "ปทุมธานี")?.percentage).toBe(50);

    // Public popularity enforces privacy suppression when < 5 respondents
    const pop = aggregateAcceptedResponses([{ answers: { area: ["กรุงเทพฯ ชั้นใน"] } }], { kind: "question", questionId: "area" });
    expect(pop.status).toBe("insufficient_data");
  });

  it("renders combined budget scene with truthful empty state, disabled incompatible options, equal bands, and invalid range alert", () => {
    const emptySummary = renderToStaticMarkup(<CombinedBudgetSummary comfortable="" maximum="" labels={labels} />);
    expect(emptySummary).toContain("ยังไม่ได้เลือก");
    expect(emptySummary).toContain("ไม่ใช่นำมาบวกกัน".replace("ไม่ใช่นำมาบวกกัน", "ไม่ใช่การนำมาบวกกัน"));

    const comfortQ = questions.find((q) => q.id === "budget_comfort")!;
    const maxQ = questions.find((q) => q.id === "budget_max")!;

    // When comfort = 1000 and max = 500 (invalid after editing comfort), 300/500/700 are disabled and alert is shown
    const invalidPlanner = renderToStaticMarkup(
      <CombinedBudgetPlanner
        comfortOptions={comfortQ.options!}
        maxOptions={maxQ.options!}
        comfortSelected="1000"
        maxSelected="500"
        labels={labels}
        onSelectComfort={() => {}}
        onSelectMax={() => {}}
      />,
    );
    expect(invalidPlanner).toContain("ถ้าซื้อบัตรเข้างาน คุณสบายใจที่จะจ่ายในช่วงราคาเท่าไหร่?");
    expect(invalidPlanner).toContain("ถ้างานออกมาตรงใจมาก ๆ คุณยอมจ่ายค่าบัตรได้สูงสุดเท่าไหร่?");
    expect(invalidPlanner).not.toContain("dream-hint");
    expect(invalidPlanner).not.toContain("budget-non-additive");
    expect(invalidPlanner).toContain('role="alert"');
    expect(invalidPlanner).toContain("disabled");

    // Equal bands are valid
    expect(budgetValid("1000", "1000")).toBe(true);
    expect(budgetValid("1000", "700")).toBe(false);
  });

  it("removes misleading mock artist popularity from PreferenceEditor and enables sticky avatar preview", () => {
    const prefHtml = renderToStaticMarkup(
      <PreferenceEditor data={initialDream()} onSave={() => {}} onClose={() => {}} />,
    );
    expect(prefHtml).not.toContain("เพื่อน ๆ คุณสนใจสิ่งนี้");

    const phase2Css = readFileSync(resolve(process.cwd(), "src/features/registration/phase2.css"), "utf8");
    expect(phase2Css).toContain(".wardrobe-preview");
    expect(phase2Css).toContain("position: sticky");
  });
});
