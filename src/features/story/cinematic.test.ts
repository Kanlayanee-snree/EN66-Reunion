import { describe, expect, it } from "vitest";
import { initialState, transition, currentBeat, scenes } from "./cinematic";

describe("cinematic progression", () => {
  it("gates actions and choices, and converges after each branch", () => {
    for (const choice of [0, 1, 2]) {
      let state = initialState;
      for (let i = 0; i < 200 && currentBeat(state).kind !== "end"; i++) {
        const beat = currentBeat(state);
        if (beat.kind === "action" || beat.kind === "choice") {
          expect(transition(state, { type: "next" })).toEqual(state);
          state = transition(state, beat.kind === "choice" ? { type: "choose", choice } : { type: "activate" });
        } else state = transition(state, { type: "next" });
      }
      expect(currentBeat(state).kind).toBe("end");
      expect(state.scene).toBe(scenes.length - 1);
    }
  });
  it("skips to the next scene without carrying invalid beat indices", () => {
    expect(transition(initialState, { type: "skip" })).toMatchObject({ scene: 0, beat: 2 });
    expect(transition({ scene: 0, beat: 2, response: "" }, { type: "skip" })).toMatchObject({ scene: 0, beat: 2 });
  });
});
