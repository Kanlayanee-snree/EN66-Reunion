import { describe, expect, it } from "vitest";
import { initialAvatar, randomizeAvatar, outfitOptions } from "./config";
import { initialRegistration, registrationValid, setLuckyDraw, guestPassData, provisionalMajors } from "../registration/registration";

describe("local registration", () => {
  it("uses the approved ordered major catalog without Other", () => {
    expect(provisionalMajors).toEqual(["วิศวกรรมคอมพิวเตอร์","วิศวกรรมเคมี","วิศวกรรมเครื่องกล","วิศวกรรมไฟฟ้า","วิศวกรรมโยธา","วิศวกรรมอุตสาหการ","Soft-En","iPEN","EBM","Automotive","TEP-TEPE"]);
  });
  it("requires name and major, and exactly four string digits only for lucky draw", () => {
    expect(registrationValid(initialRegistration)).toBe(false);
    const base = { ...initialRegistration, name: "ทดสอบ", major: "วิศวกรรมคอมพิวเตอร์" };
    expect(registrationValid(base)).toBe(true);
    expect(registrationValid({ ...base, luckyDraw: true, digits: "0012" })).toBe(true);
    expect(registrationValid({ ...base, luckyDraw: true, digits: "123" })).toBe(false);
    expect(setLuckyDraw({ ...base, luckyDraw: true, digits: "0012" }, false).digits).toBe("");
    expect(guestPassData({ ...base, luckyDraw: true, digits: "0012" })).toEqual({ name: "ทดสอบ", major: "วิศวกรรมคอมพิวเตอร์" });
  });
});
describe("avatar configuration", () => {
  it("has approved defaults, five outfits, and randomizes valid independent options", () => {
    expect(initialAvatar).toEqual({ fur: "light", outfit: "casual", expression: "blank", accessory: "none" });
    expect(outfitOptions).toHaveLength(5);
    expect(randomizeAvatar(() => 0)).toEqual(initialAvatar);
    expect(outfitOptions.map(item => item.id)).toContain(randomizeAvatar(() => 0.99).outfit);
  });
});
