import { describe, expect, it } from "vitest";
import { advanceOpening, openingScenes } from "./opening";

describe("opening progression", () => {
  it("advances dialogue, then scenes, and stops at the registration boundary", () => {
    let state = { scene: 0, line: 0 };
    state = advanceOpening(state);
    expect(state).toEqual({ scene: 0, line: 1 });
    for (let i = 0; i < 30; i++) state = advanceOpening(state);
    expect(state.scene).toBe(openingScenes.length - 1);
    expect(state.line).toBe(openingScenes.at(-1)!.lines.length - 1);
  });
});
