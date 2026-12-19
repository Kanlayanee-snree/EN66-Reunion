import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { computeArtworkFloorYPercent, sceneCompositionConfig } from "./scene-stage";
import { needsPausedRecovery } from "./playback-controls";

describe("M13.13 — paused autoplay softlock prevention", () => {
  it("requires recovery controls whenever autoplay is paused on a non-interactive auto-advancing frame", () => {
    expect(needsPausedRecovery({ paused: true, mode: "reaction", autoContinue: false })).toBe(true);
    expect(needsPausedRecovery({ paused: true, mode: "question", autoContinue: true })).toBe(true);
    // Uncluttered when autoplay is active
    expect(needsPausedRecovery({ paused: false, mode: "reaction", autoContinue: false })).toBe(false);
    expect(needsPausedRecovery({ paused: false, mode: "question", autoContinue: true })).toBe(false);
    // Never bypasses required answers on interactive question frames
    expect(needsPausedRecovery({ paused: true, mode: "question", autoContinue: false })).toBe(false);
    expect(needsPausedRecovery({ paused: true, mode: "narrative", autoContinue: false })).toBe(false);
    expect(needsPausedRecovery({ paused: true, mode: "postgame", autoContinue: false })).toBe(false);
  });
});

describe("M13.13 — artwork-aware character grounding coordinate transform", () => {
  it("maps normalized artwork floorY accurately under portrait and wide desktop cover crops", () => {
    // Portrait phone (390x844) with 16:9 image (1672x941): scaled to full height, zero vertical crop
    const portraitY = computeArtworkFloorYPercent({
      imgWidth: 1672,
      imgHeight: 941,
      floorY: 0.72,
      focalY: 0.5,
      viewportWidth: 390,
      viewportHeight: 844,
    });
    expect(portraitY).toBeCloseTo(72, 1);

    // Wide desktop (1600x700) with 16:9 image (1672x941): renderedHeight = 900.5px, cropTop = 100.25px at focalY=0.5
    const desktopY = computeArtworkFloorYPercent({
      imgWidth: 1672,
      imgHeight: 941,
      floorY: 0.72,
      focalY: 0.5,
      viewportWidth: 1600,
      viewportHeight: 700,
    });
    expect(desktopY).toBeGreaterThan(75);
    expect(desktopY).toBeLessThan(82);
  });

  it("defines artwork-derived floorY and image dimensions for all character-bearing scenes", () => {
    for (const idx of [2, 3, 4, 6, 8]) {
      const cfg = sceneCompositionConfig[idx];
      expect(cfg.imgWidth).toBe(1672);
      expect(cfg.imgHeight).toBe(941);
      expect(cfg.floorY).toBeGreaterThanOrEqual(0.68);
      expect(cfg.floorY).toBeLessThanOrEqual(0.9);
    }
  });
});

describe("M13.13 — pre-dressing-room background wiring", () => {
  it("uses the enhanced dressing-room artwork with mobile focal framing that shows furnishings", () => {
    const phase2Css = readFileSync(resolve(process.cwd(), "src/features/registration/phase2.css"), "utf8");
    expect(phase2Css).toContain("/images/phase2/dressing-room-m13-12.webp");
    expect(phase2Css).toContain("88% 74%");
    const dreamCss = readFileSync(resolve(process.cwd(), "src/features/story/dream.css"), "utf8");
    expect(dreamCss).toContain("/images/phase2/dressing-room-m13-12.webp");
  });
});
