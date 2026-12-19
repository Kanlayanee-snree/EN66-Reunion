import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { buildStoryFrames, CinematicBeatPlayer } from "./cinematic-beat-player";
import { SpeechBubble } from "./speech-bubble";
import { PreviousAnswerButton } from "./playback-controls";
import {
  answerQuestion,
  dressCodeSuggestions,
  hasActiveAnswer,
  initialDream,
  nextQuestion,
  planningSnapshot,
  questions,
  reopenAnswer,
  updatePlanningAnswer,
} from "./dream";
import {
  questionLeadIn,
  reactionDurationMs,
  responseDialogue,
  sceneIntroBeats,
  shouldShowReaction,
} from "./story-dialogue";
import { DressCodeControls } from "./party-interactions";
import { BudgetDesk } from "./budget-desk";

describe("M13.11 — frame separation, shared speech bubbles, and controls", () => {
  it("separates narration frames from dialogue frames and groups consecutive dialogue lines", () => {
    const beats = [
      { kind: "narration" as const, text: "กลิ่นอาหารลอยมาแตะจมูก" },
      { kind: "dialogue" as const, speaker: "เพื่อน B", text: "เจอเป้าหมายของคืนนี้แล้ว!" },
      { kind: "dialogue" as const, speaker: "เพื่อน C", text: "มาช่วยกันจัดจานดีกว่า" },
      { kind: "narration" as const, text: "ไฟบนโต๊ะอาหารค่อย ๆ สว่างขึ้น" },
    ];
    const frames = buildStoryFrames(beats, false);
    expect(frames).toHaveLength(3);
    expect(frames[0]).toEqual({ kind: "narration", beats: [beats[0]] });
    expect(frames[1]).toEqual({ kind: "dialogue", beats: [beats[1], beats[2]] });
    expect(frames[2]).toEqual({ kind: "narration", beats: [beats[3]] });
  });

  it("renders one beat per frame for farewell montage without mixing narration and dialogue", () => {
    const beats = [
      { kind: "narration" as const, text: "เพลงในห้องค่อย ๆ เบาลง" },
      { kind: "dialogue" as const, speaker: "เพื่อน A", text: "เวลาผ่านไวจัง" },
      { kind: "narration" as const, text: "คุณนึกถึงภาพจากโฟโต้บูธ" },
    ];
    const frames = buildStoryFrames(beats, true);
    expect(frames).toHaveLength(3);
    expect(frames.every((frame) => frame.beats.length === 1)).toBe(true);
  });

  it("renders shared SpeechBubble with avatar beside message, aligned speaker name, and tail", () => {
    const html = renderToStaticMarkup(
      <SpeechBubble speaker="เพื่อน B" text="เจอเป้าหมายของคืนนี้แล้ว!" />
    );
    expect(html).toContain('data-speech-bubble="true"');
    expect(html).toContain('data-speaker-side="left"');
    expect(html).toContain("speech-bubble-avatar");
    expect(html).toContain("speech-bubble-speaker");
    expect(html).toContain("เพื่อน B");
    expect(html).toContain("speech-bubble-surface");
    expect(html).toContain("speech-bubble-tail");
    expect(html.replace(/<wbr\/>/g, "")).toContain("เจอเป้าหมายของคืนนี้แล้ว!");
  });

  it("renders icon-only PreviousAnswerButton with accessible Thai label and tooltip", () => {
    const html = renderToStaticMarkup(<PreviousAnswerButton onClick={vi.fn()} />);
    expect(html).toContain('aria-label="แก้ไขคำตอบก่อนหน้า"');
    expect(html).toContain('title="แก้ไขคำตอบก่อนหน้า"');
    expect(html).toContain("<svg");
    expect(html).not.toContain(">แก้ไขคำตอบก่อนหน้า<");
  });

  it("renders Narrative Mode with narration-only initial frame and compact 3-slot icon/next controls", () => {
    const html = renderToStaticMarkup(
      <CinematicBeatPlayer
        scene={3}
        title="โต๊ะอาหารมีเรื่อง · 18:30"
        clock="18:30 · โต๊ะอาหาร"
        beats={sceneIntroBeats[3]}
        paused={false}
        speed={1}
        onTogglePause={vi.fn()}
        onComplete={vi.fn()}
        onEditPrevious={vi.fn()}
      />
    );
    expect(html).toContain('data-frame-kind="narration"');
    expect(html.replace(/<wbr\/>/g, "")).toContain("กลิ่นอาหารลอยมาแตะจมูก");
    // Dialogue beat must not appear inside the narration frame
    expect(html).not.toContain("เจอเป้าหมายที่แท้จริงของคืนนี้แล้ว");
    expect(html).toContain('aria-label="แก้ไขคำตอบก่อนหน้า"');
    expect(html).not.toContain(">แก้ไขคำตอบก่อนหน้า<");
    expect(html).toContain('aria-label="หยุดชั่วคราว"');
    expect(html).toContain("ต่อไป");
  });
});

describe("M13.11 — reaction pacing and treasurer repetition removal", () => {
  it("skips repetitive intermediate treasurer reactions and emits one concise reaction at sequence end", () => {
    const state = initialDream();
    expect(shouldShowReaction("budget_comfort", "budget_max", state)).toBe(false);
    expect(shouldShowReaction("budget_max", "extras", state)).toBe(false);
    expect(shouldShowReaction("extras", "priorities", state)).toBe(false);
    expect(shouldShowReaction("priorities", "artist_premium", state)).toBe(false);
    expect(shouldShowReaction("priorities", undefined, state)).toBe(true);
    expect(shouldShowReaction("artist_premium", undefined, state)).toBe(true);

    const completedBudget = {
      ...state,
      planning: {
        budget_comfort: ["500"],
        budget_max: ["1000"],
        priorities: ["อาหาร", "ศิลปิน"],
      },
    };
    const finalLine = responseDialogue("priorities", ["อาหาร", "ศิลปิน"], completedBudget);
    expect(finalLine).toContain("เหรัญญิก:");
    expect(finalLine).not.toContain("โอเคเลย ขอบคุณที่ช่วยกันกะงบตามความสบายใจนะ");
  });

  it("accelerates brief 1x reaction timing into the 1.5–2.5s range", () => {
    const brief = reactionDurationMs("เพื่อน A: ซุ้มหน้างานมีชีวิตขึ้นมาทันทีเลย!");
    expect(brief).toBeGreaterThanOrEqual(1500);
    expect(brief).toBeLessThanOrEqual(2500);
  });
});

describe("M13.11 — editable dress-code question and data contract", () => {
  it("preserves the 5 standard dress-code suggestions without Workshop Shirt and supports custom text", () => {
    expect(dressCodeSuggestions).toEqual(["กาลา", "สมาร์ตแคชชวล", "ย้อนยุค", "แฟนซี", "ตามสบาย"]);
    expect(dressCodeSuggestions).not.toContain("เสื้อช็อป");

    const dressQ = questions.find((item) => item.id === "dress")!;
    expect(dressQ.type).toBe("text");

    const standardState = answerQuestion(initialDream(), dressQ, ["กาลา"])!;
    expect(standardState).not.toBeNull();
    expect(planningSnapshot(standardState).dress).toEqual({ kind: "single", value: "กาลา" });

    const customState = answerQuestion(initialDream(), dressQ, ["โทนม่วงทองสบาย ๆ"])!;
    expect(customState).not.toBeNull();
    expect(planningSnapshot(customState).dress).toEqual({ kind: "text", value: "โทนม่วงทองสบาย ๆ" });

    // Empty and retired Workshop Shirt are rejected/quarantined
    expect(answerQuestion(initialDream(), dressQ, ["   "])).toBeNull();
    expect(answerQuestion(initialDream(), dressQ, ["เสื้อช็อป"])).toBeNull();

    const legacyState = { ...initialDream(), planning: { dress: ["เสื้อช็อป"] } };
    expect(hasActiveAnswer(dressQ, legacyState)).toBe(false);
    expect(planningSnapshot(legacyState).dress).toBeUndefined();

    // Editing previous dress answer works cleanly
    const reopened = reopenAnswer(customState, "dress");
    expect(nextQuestion(2, { ...reopened, planning: { theme: ["คืนดาว"] } }, new Set())?.id).toBe("dress");
    const edited = updatePlanningAnswer(customState, "dress", ["ย้อนยุค"])!;
    expect(planningSnapshot(edited).dress).toEqual({ kind: "single", value: "ย้อนยุค" });
  });

  it("renders DressCodeControls with 5 illustrated suggestions and an editable input", () => {
    const html = renderToStaticMarkup(
      <DressCodeControls value="กาลา" onChange={vi.fn()} prompt="คืนนี้อยากนัดเพื่อน ๆ แต่งตัวแนวไหน?" />
    );
    expect(html.match(/class="dress-code-preview"/g)?.length).toBe(5);
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("<textarea");
    expect(html).not.toContain("เสื้อช็อป");
  });
});

describe("M13.11 — restored dressing-room artwork and disclaimer cleanup", () => {
  it("uses the approved dressing-room background (and never the rejected M13.10 v2 room) in phase2.css", () => {
    const css = readFileSync(resolve(process.cwd(), "src/features/registration/phase2.css"), "utf8");
    expect(css).toMatch(/\/images\/phase2\/dressing-room(-m13-12)?\.(png|webp)/);
    expect(css).not.toContain("/images/m12/dressing-room-v2.png");
  });

  it("removes immersion-breaking fictional disclaimers while preserving Scene 10 dream reveal", () => {
    const ledgerHtml = renderToStaticMarkup(
      <BudgetDesk
        comfortable="500"
        maximum="1000"
        labels={{ "500": "301–500 บาท", "1000": "701–1,000 บาท" }}
        artistPremium="ไม่เกิน 300 บาท"
        artists={["วงตัวอย่าง"]}
      />
    );
    expect(ledgerHtml).toContain("EN66 · สมุดบัญชี");
    expect(ledgerHtml).not.toContain("สมุดบัญชีสมมติ");
    expect(ledgerHtml).not.toContain("ศิลปินสมมติ");

    const dressLead = questionLeadIn("dress", { ...initialDream(), planning: { theme: ["คืนดาว"] } });
    expect(dressLead.text).not.toContain("อวตาร");
    expect(dressLead.text).not.toContain("งานจริง");

    const revealText = sceneIntroBeats[9].map((b) => b.text).join(" ");
    expect(revealText).toContain("การจำลองในความฝัน");
  });
});
