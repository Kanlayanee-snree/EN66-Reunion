import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
  answerQuestion,
  encounters,
  initialDream,
  nextQuestion,
  questions,
  recordEncounter,
} from "./dream";
import { validateAnswers, catalogVersion } from "../contracts/catalog";
import { validateStory } from "../contracts/story";
import { summarizeAnswers } from "../server/organizer-analytics";
import { buildAnonymousPlanning } from "../server/anonymous-planning";
import { encounterReply } from "./story-dialogue";
import { BudgetDesk } from "./budget-desk";
import { CombinedBudgetPlanner } from "./party-interactions";
import { PreferenceEditor } from "./preference-editor";

const budgetLabels: Record<string, string> = {
  "300": "ไม่เกิน 300 บาท",
  "500": "301–500 บาท",
  "700": "501–700 บาท",
  "1000": "701–1,000 บาท",
  "1500": "1,001–1,500 บาท",
  "2000": "1,501–2,000 บาท",
  "2001+": "มากกว่า 2,000 บาท",
  decline: "ไม่สะดวกตอบ",
};

describe("M21 — Questionnaire Simplification & Compatibility (RED -> GREEN)", () => {
  it("retires partner, extras, priorities while adding table_challenge and preserving historical answers", () => {
    expect(catalogVersion).toBe("en66-m22-23-v1");
    expect(questions).toHaveLength(27);

    const retiredIds = ["partner", "extras", "priorities"];
    for (const id of retiredIds) {
      const q = questions.find((item) => item.id === id) as (typeof questions)[number] & { retired?: boolean };
      expect(q).toBeDefined();
      expect(q.retired).toBe(true);
    }

    const challenge = questions.find((item) => item.id === "table_challenge");
    expect(challenge).toBeDefined();
    expect(challenge?.scene).toBe(6);
    expect(challenge?.options).toEqual([
      "รีบขึ้นเวทีเลย",
      "ขอวางแผนเอาชนะก่อน",
      "ช่วยคิดโชว์ให้ไม่เหมือนใคร",
      "รับหน้าที่จัดทีมและแบ่งงาน",
      "ขอเป็นกองเชียร์ตัวตึง",
      "ขอนั่งดูชิล ๆ ดีกว่า",
    ]);

    // nextQuestion never returns retired questions and does return table_challenge in scene 6
    let state = initialDream();
    for (const q of questions) {
      if (q.id === "suggestions" || q.id === "artist_premium" || (q as { retired?: boolean }).retired) continue;
      if (q.scene === 4 && q.id === "energy") {
        state = answerQuestion(state, q, [q.options![0]])!;
      }
    }
    const nextInScene6 = nextQuestion(6, state, new Set());
    expect(nextInScene6?.id).toBe("table_challenge");

    // nextQuestion skips retired questions in scene 7 after budget_max
    let s7 = initialDream();
    s7 = answerQuestion(s7, questions.find((q) => q.id === "budget_comfort")!, ["500"])!;
    s7 = answerQuestion(s7, questions.find((q) => q.id === "budget_max")!, ["1000"])!;
    expect(nextQuestion(7, s7, new Set())).toBeUndefined();

    // Final validation succeeds without retired partner/extras/priorities, and also accepts legacy answers with them
    const m21Answers = Object.fromEntries(
      questions
        .filter((q) => !(q as { retired?: boolean }).retired && q.id !== "artist_premium" && q.id !== "suggestions")
        .map((q) => [q.id, q.type === "text" ? (q.optional ? [] : ["ตัวอย่าง"]) : [q.options![0]]]),
    );
    expect(validateAnswers(m21Answers, "final").success).toBe(true);

    const legacyAnswers = {
      ...m21Answers,
      area: ["กรุงเทพฯ ชั้นใน"],
      partner: ["เพื่อนเก่า"],
      extras: ["ของที่ระลึก"],
      priorities: ["อาหาร"],
    };
    expect(validateAnswers(legacyAnswers, "final").success).toBe(true);
  });

  it("distinguishes retired/ineligible questions as notApplicable rather than missing in analytics", () => {
    const m21Row = Object.fromEntries(
      questions
        .filter((q) => !(q as { retired?: boolean }).retired && q.id !== "artist_premium" && q.id !== "suggestions")
        .map((q) => [q.id, q.type === "text" ? (q.optional ? [] : ["ตัวอย่าง"]) : [q.options![0]]]),
    );
    const legacyRow = {
      ...m21Row,
      partner: ["เพื่อนเก่า"],
      extras: ["ของที่ระลึก"],
      priorities: ["อาหาร"],
    };
    delete (legacyRow as Record<string, unknown>).table_challenge;

    const summary = summarizeAnswers([m21Row, legacyRow]);
    const partnerStat = summary.find((s) => s.id === "partner")!;
    expect(partnerStat.answered).toBe(1);
    expect(partnerStat.notApplicable).toBe(1);
    expect(partnerStat.missing).toBe(0);

    const challengeStat = summary.find((s) => s.id === "table_challenge")!;
    expect(challengeStat.answered).toBe(1);
    expect(challengeStat.notApplicable).toBe(1);
    expect(challengeStat.missing).toBe(0);

    const anon = buildAnonymousPlanning(
      Array.from({ length: 6 }, () => ({ answers: m21Row, major: "วิศวกรรมคอมพิวเตอร์", persona: "music" })),
    );
    const anonPriorities = anon.questions.find((q) => q.id === "priorities");
    expect(anonPriorities?.status).toBe("ok");
    expect(anonPriorities?.answered).toBe(0);
    expect(anonPriorities?.notApplicable).toBe(6);

    const mixedAnon = buildAnonymousPlanning([
      { answers: legacyRow, major: "วิศวกรรมคอมพิวเตอร์", persona: "music" },
      ...Array.from({ length: 5 }, () => ({ answers: m21Row, major: "วิศวกรรมคอมพิวเตอร์", persona: "music" })),
    ]);
    expect(mixedAnon.questions.find((q) => q.id === "priorities")?.status).toBe("suppressed");
  });

  it("uses the 5 new entrance choices with immediate distinct NPC replies while retaining legacy story compatibility", () => {
    const entrance = encounters.find((e) => e.id === "entrance" && e.scene === 2)!;
    const expectedChoices = [
      "เดินเข้าไปหาแก๊งเพื่อนเก่า",
      "เข้าไปทำความรู้จักเพื่อนใหม่",
      "เดินไปหาคนพิเศษที่อยากเจอ",
      "เดินสุ่มไปแจมสักกลุ่ม",
      "ยิ้มทักทายแล้วขอเดินดูงานก่อน",
    ];
    expect(entrance.choices).toEqual(expectedChoices);

    const replies = expectedChoices.map((c) => encounterReply(c, "entrance"));
    expect(new Set(replies).size).toBe(5);
    for (const r of replies) {
      expect(r.length).toBeGreaterThan(10);
    }

    // Both new and legacy entrance choices record and validate cleanly
    const sNew = recordEncounter(initialDream(), "เดินไปหาคนพิเศษที่อยากเจอ", 2, "entrance");
    expect(sNew.story.encounter).toBe("เดินไปหาคนพิเศษที่อยากเจอ");

    const sLegacy = validateStory({
      events: [{ type: "encounter", scene: 2, id: "entrance", choice: "คนที่เคยแอบชอบในจินตนาการ" }],
    });
    expect(sLegacy.encounter).toBe("คนที่เคยแอบชอบในจินตนาการ");
  });

  it("simplifies CombinedBudgetPlanner and distributes concise comfort/max prices across BudgetDesk pages", () => {
    const comfortQ = questions.find((q) => q.id === "budget_comfort")!;
    const maxQ = questions.find((q) => q.id === "budget_max")!;
    const plannerHtml = renderToStaticMarkup(
      <CombinedBudgetPlanner
        comfortOptions={comfortQ.options!}
        maxOptions={maxQ.options!}
        comfortSelected="500"
        maxSelected="1000"
        labels={budgetLabels}
        onSelectComfort={() => {}}
        onSelectMax={() => {}}
      />,
    );
    expect(plannerHtml).toContain("ถ้าซื้อบัตรเข้างาน คุณสบายใจที่จะจ่ายในช่วงราคาเท่าไหร่?");
    expect(plannerHtml).toContain("ถ้างานออกมาตรงใจมาก ๆ คุณยอมจ่ายค่าบัตรได้สูงสุดเท่าไหร่?");
    expect(plannerHtml).not.toContain("เลือกช่วงราคาที่จ่ายได้สบาย ๆ ไม่ต้องคิดหนัก");
    expect(plannerHtml).not.toContain("เลือกเพดานราคาที่คุณยังรับไหว จะเท่ากับข้อแรกก็ได้");
    expect(plannerHtml).not.toContain("budget-non-additive");

    const deskHtml = renderToStaticMarkup(
      <BudgetDesk
        comfortable="500"
        maximum="1000"
        labels={budgetLabels}
        extras={["ของที่ระลึก"]}
        priorities={["อาหาร"]}
        artistPremium="ไม่เกิน 300 บาท"
        artists={["ศิลปินตัวอย่าง A"]}
      />,
    );
    expect(deskHtml).toContain("/images/m12/treasurer-ledger.webp");
    expect(deskHtml).toContain("สมุดจดงบของเหรัญญิก");
    expect(deskHtml).toContain('data-summary-slot="comfort"');
    expect(deskHtml).toContain('data-summary-slot="max"');
    expect(deskHtml).toContain("301–500 บาท");
    expect(deskHtml).toContain("701–1,000 บาท");
    expect(deskHtml).not.toContain("ช่วงที่คุณเลือก:");
    expect(deskHtml).not.toContain("เลือกช่วงราคาที่รู้สึกสบายใจสำหรับคืนนี้");
    expect(deskHtml).not.toContain("ของที่ระลึก");
    expect(deskHtml).not.toContain("ปกป้อง:");
    expect(deskHtml).toContain("ไม่เกิน 300 บาท");
  });

  it("excludes retired questions from PreferenceEditor dropdown", () => {
    const html = renderToStaticMarkup(
      <PreferenceEditor data={initialDream()} onSave={() => {}} onClose={() => {}} />,
    );
    expect(html).not.toContain('value="partner"');
    expect(html).not.toContain('value="extras"');
    expect(html).not.toContain('value="priorities"');
    expect(html).toContain('value="table_challenge"');
  });
});
