import { describe, expect, it } from "vitest";
import { createPlayerSession, initialRegistration, registrationValid } from "./registration";
import { isQaRoute, qaAccessEnabled } from "../../qa-access";

describe("release readiness", () => {
  const base = { ...initialRegistration, name: " ทดสอบ 😀 ", major: "วิศวกรรมคอมพิวเตอร์" };
  it("validates Unicode names by code point and rejects rendering controls", () => {
    expect(registrationValid(base)).toBe(true);
    expect(registrationValid({ ...base, name: "ก".repeat(80) })).toBe(true);
    expect(registrationValid({ ...base, name: "ก".repeat(81) })).toBe(false);
    expect(registrationValid({ ...base, name: "ชื่อ\u202Eabc" })).toBe(false);
    expect(registrationValid({ ...base, name: "ชื่อ\u0000" })).toBe(false);
    expect(registrationValid({ ...base, name: "\u200D".repeat(20) })).toBe(false);
  });
  it("retains consent and leading zeroes only in a validated in-memory session", () => {
    expect(createPlayerSession({ ...base, luckyDraw: true, digits: "0012" }).registration).toEqual({ ...base, name: "ทดสอบ 😀", luckyDraw: true, digits: "0012" });
    expect(createPlayerSession({ ...base, digits: "0012" }).registration.digits).toBe("");
    expect(() => createPlayerSession({ ...base, luckyDraw: true, digits: "123" })).toThrow();
  });
  it("requires explicit opt-in for every QA route", () => {
    expect(qaAccessEnabled(undefined)).toBe(false);
    expect(qaAccessEnabled("true")).toBe(false);
    expect(qaAccessEnabled("1")).toBe(true);
    for (const path of ["/zone-preview", "/character-playground", "/travel-preview"]) expect(isQaRoute(path)).toBe(true);
    expect(isQaRoute("/start")).toBe(false);
    expect(isQaRoute("/preview")).toBe(false);
  });
});

import { initialDream, planningSnapshot } from "../story/dream";
it("keeps uncertain, declined, none, no-preference, and skipped distinct", () => {
  const state = initialDream();
  state.planning = { budget_comfort: ["decline"], transport_needs: ["ไม่มีเพิ่มเติม"], theme: ["ไม่เจาะจง"], suggestions: [] };
  expect(planningSnapshot(state)).toMatchObject({ budget_comfort: {kind:"declined"}, transport_needs: {kind:"none"}, theme: {kind:"no-preference"}, suggestions: {kind:"skipped"} });
  expect(planningSnapshot(state).artists).toBeUndefined();
});
