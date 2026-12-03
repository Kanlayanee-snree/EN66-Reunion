import { describe, expect, it } from "vitest";
import { clipCatalog, clipFor, rigCoordinates } from "./rig";

describe("character preview clip contract", () => {
  it("distinguishes supported preview clips from unavailable actions", () => {
    expect(clipFor("npc", "wave").available).toBe(true);
    expect(clipFor("npc", "blink").available).toBe(true);
    expect(clipFor("bear", "wave").available).toBe(true);
    expect(clipFor("bear", "sit").available).toBe(true);
    expect(clipFor("bear", "drink").available).toBe(false);
    expect(clipCatalog).toHaveLength(14);
  });
  it("records the source coordinate space and shoulder pivot", () => {
    expect(rigCoordinates.npc.viewBox).toEqual([280, 410]);
    expect(rigCoordinates.npc.rightShoulder).toEqual([188, 170]);
    expect(rigCoordinates.bear.viewBox).toEqual([1024, 1536]);
  });
});
