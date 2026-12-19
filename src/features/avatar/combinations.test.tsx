import { describe, expect, it } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AvatarRenderer } from "./avatar-renderer";
import { accessoryOptions, expressionOptions, furOptions, outfitOptions } from "./config";

describe("avatar layer combinations", () => {
  it("uses naturally clothed complete-pose M9B artwork across supported combinations and falls back honestly only when missing", () => {
    let completeCount = 0;
    let fallbackCount = 0;
    for (const fur of furOptions) for (const outfit of outfitOptions) for (const expression of expressionOptions) for (const accessory of accessoryOptions) {
      const markup = renderToStaticMarkup(<AvatarRenderer config={{ fur:fur.id, outfit:outfit.id, expression:expression.id, accessory:accessory.id }} />);
      expect(markup).toContain("avatar-render");
      if (markup.includes('data-avatar-renderer="prepared-complete-pose"')) {
        expect(markup).not.toContain('data-layer="garment-front"');
        completeCount++;
      } else {
        expect(markup).toContain('data-avatar-renderer="legacy-layered"');
        fallbackCount++;
      }
    }
    expect(completeCount + fallbackCount).toBe(400);
    // All 5 outfits x 4 fur x 4 expressions x 5 accessories = 400/400 complete-pose M9B coverage
    expect(completeCount).toBe(400);
    expect(fallbackCount).toBe(0);
    const formalBow = renderToStaticMarkup(<AvatarRenderer config={{ fur:"dark", outfit:"formal", expression:"smile", accessory:"bow" }} />);
    expect(formalBow).toContain('data-avatar-renderer="prepared-complete-pose"');
    expect(formalBow).toContain("bow-formal.svg");
    const handsomeBow = renderToStaticMarkup(<AvatarRenderer config={{ fur:"cream", outfit:"handsome", expression:"sleepy", accessory:"bow" }} />);
    expect(handsomeBow).toContain('data-avatar-renderer="prepared-complete-pose"');
    expect(handsomeBow).toContain("bow.svg");
    // Verify all 5 outfits x all 4 expressions render complete-pose art, never pasted-on SVG garments
    for (const outfit of outfitOptions) {
      for (const expression of expressionOptions) {
        const html = renderToStaticMarkup(<AvatarRenderer config={{ fur:"cream", outfit:outfit.id, expression:expression.id, accessory:"glasses" }} />);
        expect(html).toContain('data-avatar-renderer="prepared-complete-pose"');
        expect(html).not.toContain('data-layer="garment-front"');
      }
    }
  });
  it("uses a shared curved forearm contour for each legacy fallback outfit without rectangular crop edges", () => {
    for (const outfit of outfitOptions) {
      const markup=renderToStaticMarkup(<AvatarRenderer config={{fur:"light",outfit:outfit.id,expression:"blank",accessory:"none"}} legacy />);
      expect(markup).toContain('data-avatar-template="bear-1024x1536"');
      expect(markup).toContain('data-layer="garment-front"');
      expect(markup).toContain('data-layer="forearms"');
      expect(markup).toContain('data-layer="garment-sleeves"');
      expect(markup.indexOf('data-layer="garment-sleeves"')).toBeGreaterThan(markup.indexOf('data-layer="forearms"'));
      expect(markup).toContain('data-mask="forearm-contours"');
      expect(markup).not.toContain('M145 820 H316 V1125 H145 Z');
    }
  });
  it("renders all 400 legacy fallback configurations cleanly when requested", () => {
    let count = 0;
    for (const fur of furOptions) for (const outfit of outfitOptions) for (const expression of expressionOptions) for (const accessory of accessoryOptions) {
      const markup = renderToStaticMarkup(<AvatarRenderer config={{ fur:fur.id, outfit:outfit.id, expression:expression.id, accessory:accessory.id }} legacy />);
      expect(markup).toContain("bear-base.webp");
      expect(markup).toContain("avatar-layer");
      expect(markup).toContain("avatar-arm-occlusion");
      count++;
    }
    expect(count).toBe(400);
  });
  it("uses distinct satin gradient IDs when multiple legacy glam avatars render together", () => {
    const config={fur:"light",outfit:"glam",expression:"blank",accessory:"none"} as const;
    const markup=renderToStaticMarkup(<><AvatarRenderer config={config} legacy/><AvatarRenderer config={config} legacy/></>);
    const ids=[...markup.matchAll(/<linearGradient id="([^"]+)"/g)].map(match=>match[1]);
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
    for (const id of ids) expect(markup).toContain(`url(#${id})`);
  });
  it("supports contextual bear poses and renders prop layers when active on legacy fallback", () => {
    const defaultHtml = renderToStaticMarkup(<AvatarRenderer config={{fur:"light",outfit:"casual",expression:"blank",accessory:"none"}} legacy />);
    expect(defaultHtml).toContain('data-pose="stand"');
    const poseMarkers: Record<string, string> = {
      sit: 'data-pose-prop="sit"',
      walk: 'data-pose-prop="walk"',
      wave: 'data-pose-prop="wave"',
      talk: 'data-pose-prop="talk"',
      eat: 'data-pose-prop="eat"',
      drink: 'data-pose-prop="drink"',
      dance: 'data-pose-prop="dance"',
      cheer: 'data-pose-prop="cheer"',
      think: 'data-pose-prop="think"',
    };
    for (const [pose, marker] of Object.entries(poseMarkers)) {
      const html = renderToStaticMarkup(
        <AvatarRenderer config={{fur:"light",outfit:"casual",expression:"smile",accessory:"none"}} pose={pose as never} legacy />
      );
      expect(html).toContain(`data-pose="${pose}"`);
      expect(html).toContain('data-layer="pose-props"');
      expect(html).toContain(marker);
    }
  });

});
