import { describe, expect, it } from "vitest";
import { catalogVersion, validateAnswers } from "./catalog";

describe("versioned backend catalog", () => {
  it("rejects unknown options and duplicate artist rankings", () => {
    expect(catalogVersion).toBeTruthy();
    expect(validateAnswers({food:["อาหารจีน"]}, "draft").success).toBe(false);
    expect(validateAnswers({artists:["A", "a"]}, "draft").success).toBe(false);
  });
  it("rejects ineligible premium and inverted budget, permits incomplete drafts", () => {
    expect(validateAnswers({}, "draft").success).toBe(true);
    expect(validateAnswers({artist_premium:["ไม่จ่ายเพิ่ม"]}, "draft").success).toBe(false);
    expect(validateAnswers({budget_comfort:["1000"],budget_max:["500"]}, "draft").success).toBe(false);
  });
  it("enforces selection, exclusive, text and final completeness rules",()=>{
    expect(validateAnswers({energy:["ภาพหมู่","เต้น","มินิเกม","คาราโอเกะ"]},"draft").success).toBe(false);
    expect(validateAnswers({energy:["นั่งพัก","เต้น"]},"draft").success).toBe(false);
    expect(validateAnswers({artists:["หนึ่ง","สอง","สาม","สี่"]},"draft").success).toBe(false);
    expect(validateAnswers({theme:["x".repeat(121)]},"draft").success).toBe(false);
    expect(validateAnswers({dress:["เสื้อช็อป"]},"draft").success).toBe(false);
    expect(validateAnswers({artist_premium:["ไม่จ่ายเพิ่ม"],artists:["นักร้อง"]},"draft").success).toBe(true);
    expect(validateAnswers({},"final").success).toBe(false);
  });
});
