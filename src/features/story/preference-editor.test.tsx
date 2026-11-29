import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PreferenceEditor } from "./preference-editor";
import { initialDream } from "./dream";

describe("preference editor", () => {
  it("offers optional and main planning answers for explicit editing", () => {
    const html=renderToStaticMarkup(<PreferenceEditor data={initialDream()} onSave={()=>{}} onClose={()=>{}} />);
    expect(html).toContain("แก้ไขความเห็นเกี่ยวกับงาน");
    expect(html).toContain("คุณต้องการอะไรเป็นพิเศษสำหรับการเดินทาง?");
    expect(html).toContain("คุณอยากใช้ตั๋วพลังงาน");
    expect(html).toContain("บันทึกคำตอบนี้");
    expect(html).toContain("หายเมื่อรีเฟรช");
  });
});
