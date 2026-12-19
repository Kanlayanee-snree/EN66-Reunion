import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { initialAvatar } from "../avatar/config";
import { resolvePreparedPose } from "../character-playground/pose-assets";
import { PreparedCharacter } from "../character-playground/prepared-character";
import {
  buildScenePreloadUrls,
  isLoadedOrPending,
  preloadAssets,
  resetPreloadRegistryForTests,
  shouldSkipSpeculativePreload,
} from "./asset-preload";

describe("M22.2 — Bounded progressive asset preloading & furMask elimination (RED -> GREEN)", () => {
  const originalImage = globalThis.Image;
  let createdSrcs: string[] = [];
  let instances: Array<{ src: string; decoding: string; onload: (() => void) | null; onerror: (() => void) | null }> = [];

  beforeEach(() => {
    resetPreloadRegistryForTests();
    createdSrcs = [];
    instances = [];
    class MockImage {
      decoding = "";
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      private _src = "";
      get src() {
        return this._src;
      }
      set src(val: string) {
        this._src = val;
        createdSrcs.push(val);
        instances.push(this);
      }
    }
    vi.stubGlobal("Image", MockImage);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    globalThis.Image = originalImage;
    vi.restoreAllMocks();
  });

  it("deduplicates URLs across calls, rejects non-local URLs, and respects bounded concurrency + cancellation", () => {
    const cancel = preloadAssets(
      [
        "https://evil.example/tracker.png",
        "//evil.example/tracker.png",
        "/images/phase3/entrance-v2.webp",
        "/images/phase3/entrance-v2.webp",
        "/images/phase3/food.webp",
        "/images/phase3/scene-exploration-floor-v1.webp",
        "/images/phase3/floorplan-v1.webp",
      ],
      { maxConcurrent: 2, immediate: true },
    );

    // Only 2 local URLs should start immediately (bounded concurrency = 2), external URLs ignored
    expect(createdSrcs).toEqual([
      "/images/phase3/entrance-v2.webp",
      "/images/phase3/food.webp",
    ]);
    expect(isLoadedOrPending("/images/phase3/entrance-v2.webp")).toBe(true);
    expect(instances[0].decoding).toBe("async");

    // Complete first image -> 3rd queued image starts
    instances[0].onload?.();
    expect(createdSrcs).toEqual([
      "/images/phase3/entrance-v2.webp",
      "/images/phase3/food.webp",
      "/images/phase3/scene-exploration-floor-v1.webp",
    ]);

    // Cancel remaining queue (simulating scene skip) -> 4th URL never starts
    cancel();
    instances[1].onload?.();
    instances[2].onload?.();
    expect(createdSrcs).toHaveLength(3);

    // Re-preloading already loaded URLs (simulating replay) triggers 0 new requests
    preloadAssets(["/images/phase3/entrance-v2.webp", "/images/phase3/food.webp"], { immediate: true });
    expect(createdSrcs).toHaveLength(3);
  });

  it("skips speculative preloading on Save-Data or 2g connections", () => {
    vi.stubGlobal("navigator", { connection: { saveData: true, effectiveType: "4g" } });
    expect(shouldSkipSpeculativePreload()).toBe(true);

    preloadAssets(["/images/phase3/travel.webp"], { immediate: true });
    expect(createdSrcs).toHaveLength(0);

    vi.stubGlobal("navigator", { connection: { saveData: false, effectiveType: "2g" } });
    expect(shouldSkipSpeculativePreload()).toBe(true);

    vi.stubGlobal("navigator", { connection: { saveData: false, effectiveType: "4g" } });
    expect(shouldSkipSpeculativePreload()).toBe(false);
  });

  it("builds bounded next-scene preload lists and omits furMask for light fur", () => {
    const lightUrls = buildScenePreloadUrls(3, { ...initialAvatar, fur: "light" });
    expect(lightUrls.length).toBeGreaterThan(0);
    expect(lightUrls.length).toBeLessThanOrEqual(12);
    expect(lightUrls).toContain("/images/phase3/scene-exploration-floor-v1.webp");
    expect(lightUrls).toContain("/images/phase3/floorplan-v1.webp");
    expect(lightUrls.some((u) => u.includes("/masks/"))).toBe(false);

    const creamUrls = buildScenePreloadUrls(3, { ...initialAvatar, fur: "cream" });
    expect(creamUrls.some((u) => u.includes("/masks/"))).toBe(true);
  });

  it("does not render furMask <mask> element when fur === 'light', but renders it for 'cream'", () => {
    const resolved = resolvePreparedPose(initialAvatar, "stand");
    expect(resolved.asset).not.toBeNull();

    const lightHtml = renderToStaticMarkup(
      createElement(PreparedCharacter, {
        asset: resolved.asset!,
        config: { ...initialAvatar, fur: "light" },
        poseName: "stand",
      }),
    );
    expect(lightHtml).not.toContain("<mask");
    expect(lightHtml).not.toContain(resolved.asset!.furMask);

    const creamHtml = renderToStaticMarkup(
      createElement(PreparedCharacter, {
        asset: resolved.asset!,
        config: { ...initialAvatar, fur: "cream" },
        poseName: "stand",
      }),
    );
    expect(creamHtml).toContain("<mask");
    expect(creamHtml).toContain(resolved.asset!.furMask);
  });
});
