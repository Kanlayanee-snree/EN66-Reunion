import { describe, expect, it } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AvatarRenderer } from "./avatar-renderer";
import { accessoryOptions, expressionOptions, furOptions, outfitOptions } from "./config";

describe("avatar layer combinations", () => {
  it("uses a shared curved forearm contour for each outfit without rectangular crop edges", () => {
    for (const outfit of outfitOptions) {
      const markup=renderToStaticMarkup(<AvatarRenderer config={{fur:"light",outfit:outfit.id,expression:"blank",accessory:"none"}} />);
      expect(markup).toContain('data-avatar-template="bear-1024x1536"');
      expect(markup).toContain('data-layer="garment-front"');
      expect(markup).toContain('data-layer="forearms"');
      expect(markup).toContain('data-layer="garment-sleeves"');
      expect(markup.indexOf('data-layer="garment-sleeves"')).toBeGreaterThan(markup.indexOf('data-layer="forearms"'));
      expect(markup).toContain('data-mask="forearm-contours"');
      expect(markup).not.toContain('M145 820 H316 V1125 H145 Z');
    }
  });
  it("renders all 400 supported configurations using the same body and layers", () => {
    let count = 0;
    for (const fur of furOptions) for (const outfit of outfitOptions) for (const expression of expressionOptions) for (const accessory of accessoryOptions) {
      const markup = renderToStaticMarkup(<AvatarRenderer config={{ fur:fur.id, outfit:outfit.id, expression:expression.id, accessory:accessory.id }} />);
      expect(markup).toContain("bear-base.png");
      expect(markup).toContain("avatar-layer");
      expect(markup).toContain("avatar-arm-occlusion");
      count++;
    }
    expect(count).toBe(400);
  });
  it("uses distinct satin gradient IDs when multiple glam avatars render together", () => {
    const config={fur:"light",outfit:"glam",expression:"blank",accessory:"none"} as const;
    const markup=renderToStaticMarkup(<><AvatarRenderer config={config}/><AvatarRenderer config={config}/></>);
    const ids=[...markup.matchAll(/<linearGradient id="([^"]+)"/g)].map(match=>match[1]);
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
    for (const id of ids) expect(markup).toContain(`url(#${id})`);
  });
  it("supports contextual bear poses and renders prop layers when active", () => {
    const defaultHtml = renderToStaticMarkup(<AvatarRenderer config={{fur:"light",outfit:"casual",expression:"blank",accessory:"none"}} />);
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
        <AvatarRenderer config={{fur:"light",outfit:"casual",expression:"smile",accessory:"none"}} pose={pose as never} />
      );
      expect(html).toContain(`data-pose="${pose}"`);
      expect(html).toContain('data-layer="pose-props"');
      expect(html).toContain(marker);
    }
  });

});
