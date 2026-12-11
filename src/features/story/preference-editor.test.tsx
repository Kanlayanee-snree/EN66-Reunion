import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PreferenceEditor, preparePreferenceEdit } from "./preference-editor";
import { initialDream } from "./dream";

describe("preference editor", () => {
  it("offers optional and main planning answers for explicit editing", () => {
    const html=renderToStaticMarkup(<PreferenceEditor data={initialDream()} onSave={()=>{}} onClose={()=>{}} />);
    expect(html).toContain("แก้ไขความเห็นเกี่ยวกับงาน");
    expect(html).toContain("มีเรื่องการเดินทางอะไรที่อยากให้เตรียมเผื่อไว้ไหม?");
    expect(html).toContain("คืนนี้อยากทำอะไรที่สุด?");
    expect(html).toContain("บันทึกคำตอบนี้");
    expect(html).toContain("หายเมื่อรีเฟรช");
  });
  it("requires the existing conditional artist-cost answer when nominations change", () => {
    const state=initialDream();
    expect(preparePreferenceEdit(state,"artists",["ศิลปินตัวอย่าง"],"")).toBeNull();
    expect(preparePreferenceEdit(state,"artists",["ศิลปินตัวอย่าง"],"ไม่จ่ายเพิ่ม")?.planning.artist_premium).toEqual(["ไม่จ่ายเพิ่ม"]);
  });
});
