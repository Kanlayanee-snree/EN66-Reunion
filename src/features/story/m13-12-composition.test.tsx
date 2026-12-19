import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { resolveTravelVisual, TravelEnvironment } from "./travel-scene";
import { SpeechBubble } from "./speech-bubble";
import { sceneCompositionConfig } from "./scene-stage";
import { venueCaptions } from "./venue-planner";
import { ConcertEnvironment } from "./concert-environment";

describe("M13.12 — authoritative travel visual mapping and synchronization", () => {
  it("maps all three transport choices to synchronized preview and background artwork while preserving public transport", () => {
    const pub = resolveTravelVisual("รถสาธารณะ");
    expect(pub.kind).toBe("public");
    expect(pub.backgroundImage).toBe("/images/phase3/travel.webp");
    expect(pub.previewImage).toBe("/images/phase3/travel.webp");

    const priv = resolveTravelVisual("รถส่วนตัว");
    expect(priv.kind).toBe("private");
    expect(priv.backgroundImage).toBe("/images/m12/travel-private-car-ev-m14-1.webp");
    expect(priv.previewImage).toBe("/images/m12/travel-private-car-ev-m14-1.webp");

    const friends = resolveTravelVisual("ไปกับเพื่อน");
    expect(friends.kind).toBe("friends");
    expect(friends.backgroundImage).toBe("/images/phase3/friends-carpool-arrival-m9a.webp");
    expect(friends.previewImage).toBe("/images/phase3/friends-carpool-arrival-m9a.webp");

    const undecided = resolveTravelVisual(undefined);
    expect(undecided.kind).toBe("undecided");
    expect(undecided.backgroundImage).toBe("/images/phase3/travel.webp");
  });

  it("renders valid non-empty preview artwork for private car and going with friends", () => {
    const privHtml = renderToStaticMarkup(<TravelEnvironment choice="รถส่วนตัว" />);
    expect(privHtml).toContain("/images/m12/travel-private-car-ev-m14-1.webp");
    expect(privHtml).toContain('data-travel-kind="private"');

    const friendsHtml = renderToStaticMarkup(<TravelEnvironment choice="ไปกับเพื่อน" />);
    expect(friendsHtml).toContain("/images/phase3/friends-carpool-arrival-m9a.webp");
    expect(friendsHtml).toContain('data-travel-kind="friends"');
  });
});

describe("M13.12 — single-layer reaction speech bubble without nested card", () => {
  it("renders exactly one speech-bubble-surface and omits legacy character-response inner box class", () => {
    const html = renderToStaticMarkup(
      <SpeechBubble
        speaker="เพื่อน A"
        text="โห ภาพสถานที่ชัดขึ้นมาเลย น่าไปสุด ๆ"
        variant="reaction"
        role="status"
        ariaLive="polite"
      />
    );
    expect(html.match(/class="speech-bubble-surface"/g)?.length).toBe(1);
    expect(html).toContain('class="speech-bubble-text"');
    expect(html).not.toContain("character-response");
  });
});

describe("M13.12 — coordinated scene composition and floor-anchor metadata", () => {
  it("defines viewport-independent background, focal position, and grounded floor anchors for all 10 scenes", () => {
    expect(sceneCompositionConfig).toHaveLength(10);
    for (const cfg of sceneCompositionConfig) {
      expect(cfg.backgroundImage).toMatch(/^\/images\//);
      expect(cfg.focalPosition).toBeTruthy();
      expect(cfg.floorAnchorVh).toBeGreaterThanOrEqual(45);
      expect(cfg.floorAnchorVh).toBeLessThanOrEqual(90);
    }
    // Character-bearing scenes center the cast horizontally on the floor plane
    for (const idx of [2, 3, 4, 6, 8]) {
      expect(sceneCompositionConfig[idx].castCentered).toBe(true);
    }
  });
});

describe("M13.12 — enhanced dressing-room derivative, legacy CSS cleanup, and natural copy", () => {
  it("uses the enhanced dressing-room derivative while preserving the original asset on disk", () => {
    const css = readFileSync(resolve(process.cwd(), "src/features/registration/phase2.css"), "utf8");
    expect(css).toContain("/images/phase2/dressing-room-m13-12.webp");
    expect(existsSync(resolve(process.cwd(), "public/images/phase2/dressing-room.png"))).toBe(true);
    expect(existsSync(resolve(process.cwd(), "public/images/phase2/dressing-room-m13-12.webp"))).toBe(true);
  });

  it("removes legacy fictional qualifiers from venue captions and concert stage heading", () => {
    expect(Object.values(venueCaptions).join(" ")).not.toContain("สมมติ");
    expect(venueCaptions["พื้นที่จัดงานกลางแจ้ง"]).toContain("พื้นที่กลางแจ้ง");

    const concertHtml = renderToStaticMarkup(<ConcertEnvironment genres={["ไม่เจาะจง"]} />);
    expect(concertHtml).toContain("เวทีคอนเสิร์ต");
    expect(concertHtml).not.toContain("เวทีในจินตนาการ");
  });
});
