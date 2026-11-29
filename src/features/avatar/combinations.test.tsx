import { describe, expect, it } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AvatarRenderer } from "./avatar-renderer";
import { accessoryOptions, expressionOptions, furOptions, outfitOptions } from "./config";

describe("avatar layer combinations", () => {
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
});
