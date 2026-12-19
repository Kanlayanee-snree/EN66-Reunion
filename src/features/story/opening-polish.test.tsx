import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { scenes } from "./cinematic";
import * as Pacing from "./pacing";
import { OpeningControlBar } from "./playback-controls";
import { OpeningGame } from "./opening-game";
import { SpeechBubble } from "./speech-bubble";

describe("EN66 opening cinematic — corrective UI/UX pass", () => {
  it("renders OpeningControlBar with purple bottom-left Play/Pause and gold bottom-right Next (no skip inside bar)", () => {
    const html = renderToStaticMarkup(
      <OpeningControlBar
        paused={false}
        onTogglePause={vi.fn()}
        onNext={vi.fn()}
      />,
    );
    expect(html).toContain('data-opening-nav="true"');
    expect(html).toContain("opening-nav-bar");
    expect(html).toContain("opening-nav-left");
    expect(html).toContain("opening-nav-right");
    expect(html).toContain("opening-toggle-btn");
    expect(html).toContain("opening-next-btn");
    expect(html).not.toContain('class="opening-next-btn primary"');
    expect(html).toContain("ต่อไป →");
    expect(html).toContain('aria-label="หยุดชั่วคราว"');
    expect(html).not.toContain("opening-nav-group");
    expect(html).not.toContain("opening-skip-btn");
  });

  it("keeps openingBeatDelay text-length-aware with +500ms chat typing buffer and multiline invitation buffer", () => {
    const shortDelay = Pacing.openingBeatDelay("dialogue", "ห๊ะ?");
    const longDelay = Pacing.openingBeatDelay(
      "narration",
      "หลังผ่านการสอบและการแก้โปรเจกต์ที่เหมือนไม่มีวันจบ คืนนี้เหลืออีกแค่การส่งครั้งสุดท้าย",
    );
    expect(longDelay).toBeGreaterThan(shortDelay);

    const chatText = "ทุกคนนนนนน";
    expect(Pacing.openingBeatDelay("chat", chatText)).toBe(Pacing.readingDelay(chatText, 1) + 500);

    const invitation =
      "EN66: คืนนี้มีเรื่อง\nวันจัดงาน: ยังไม่รู้\nสถานที่: ยังไม่รู้\nศิลปิน: ยังเถียงกันอยู่\nค่าบัตร: เหรัญญิกกำลังคำนวณ\nคนที่จะช่วยตัดสินใจ: คุณ";
    const inviteDelay = Pacing.openingBeatDelay("narration", invitation);
    expect(inviteDelay).toBeGreaterThanOrEqual(7000);
    expect(inviteDelay).toBeLessThanOrEqual(8500);
  });

  it("renders OpeningGame narration in upper-middle zone with secondary header skip and gold Next in OpeningControlBar", () => {
    const html = renderToStaticMarkup(<OpeningGame />);
    expect(html).toContain('data-scene-art="desk"');
    expect(html).toContain('data-narrative-zone="upper-middle"');
    expect(html).toContain('data-opening-nav="true"');
    expect(html).toMatch(/<header class="cinema-header">[\s\S]*opening-secondary-skip[\s\S]*ข้ามฉาก[\s\S]*<\/header>/);
    expect(html).toMatch(/class="opening-next-btn"[^>]*>ต่อไป →</);
  });

  it("resolves NPC speech bubbles left and player speech bubbles right, including scene 4 reaction speaker", () => {
    const npcHtml = renderToStaticMarkup(<SpeechBubble speaker="เพื่อน A" text="พร้อมยัง" />);
    const playerHtml = renderToStaticMarkup(<SpeechBubble speaker="เรา" text="พร้อมละ" />);
    expect(npcHtml).toContain('data-speaker-side="left"');
    expect(playerHtml).toContain('data-speaker-side="right"');
    expect(scenes[4].beats[2]).toMatchObject({ kind: "reaction", speaker: "เพื่อน A" });
  });

  it("enforces distributed bottom bar, 17-19px Thai text, borderless actions, and restored dressing-room bear size", () => {
    const themeCss = readFileSync(resolve(process.cwd(), "src/features/shared/en66-theme.css"), "utf8");
    expect(themeCss).toContain(".opening-nav-bar");
    expect(themeCss).toContain("justify-content: space-between");
    expect(themeCss).toContain("flex: 0 0 auto");
    expect(themeCss).toContain("max-width: fit-content");
    expect(themeCss).not.toContain("grid-template-columns: 7.75rem 2.75rem 6.25rem");
    expect(themeCss).toContain("#f8d79c");
    expect(themeCss).toContain("#e9b96b");
    expect(themeCss).toContain("clamp(1.0625rem, 4.5vw, 1.1875rem)");
    expect(themeCss).toContain("rgba(24, 19, 44, 0.56)");
    expect(themeCss).toMatch(/\.opening-narration-pill[\s\S]*border:\s*0;/);
    expect(themeCss).not.toMatch(/@media\s*\(max-height:\s*700px\)\s*\{[^}]*font-size:\s*0\.94rem/);

    const openingCss = readFileSync(resolve(process.cwd(), "src/features/story/opening.css"), "utf8");
    expect(openingCss).toContain('[data-scene-art="desk"]');
    expect(openingCss).toContain("bottom: 71.5%");
    expect(openingCss).toContain("bottom: 70%");
    expect(openingCss).toContain('[data-scene-art="phone"]');
    expect(openingCss).toContain("bottom: 77%");
    expect(openingCss).toContain("justify-content: flex-end");
    expect(openingCss).not.toMatch(/\.primary,\s*\.opening-primary-action\s*\{[^}]*width:\s*min/);
    expect(openingCss).toMatch(/\.opening-action-card[\s\S]*background:\s*transparent/);
    expect(openingCss).toMatch(/\.opening-action-card[\s\S]*border:\s*0/);

    const phase2Css = readFileSync(resolve(process.cwd(), "src/features/registration/phase2.css"), "utf8");
    expect(phase2Css).toContain("/images/phase2/dressing-room-m13-12.webp");
    expect(phase2Css).toContain("88% 74%");
    expect(phase2Css).toContain(".wardrobe-preview");
    expect(phase2Css).toContain("position: sticky");
    expect(phase2Css).toContain("width: clamp(165px, 44vw, 225px)");
    expect(phase2Css).not.toContain("138px");
    expect(phase2Css).toContain(".phase2-attachment-stage");
  });
});
