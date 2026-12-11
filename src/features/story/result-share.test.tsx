import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ResultSharePreview } from "./result-share";
import { initialAvatar } from "../avatar/config";
import { deriveResult, initialDream } from "./dream";
import { exportCardText, exportDimensions, exportGuestPassText, personalityExportLayout } from "./result-export";

describe("local share preview", () => {
  it("builds allowlisted text for two distinct image exports and supports 4:5 feed and 9:16 story formats", () => {
    expect(exportCardText("personality", "นักร้องที่ไม่ได้รับเชิญ")).toContain("นักร้องที่ไม่ได้รับเชิญ");
    expect(exportCardText("poster", "นักร้องที่ไม่ได้รับเชิญ").join(" ")).toContain("Dream Party");
    expect(exportCardText("poster", null)).not.toContain("0012");
    expect(exportDimensions("4:5")).toEqual({ width: 1080, height: 1350 });
    expect(exportDimensions("9:16")).toEqual({ width: 1080, height: 1920 });
  });
  it("positions exported Personality Card companion bear cleanly outside the persona hero medallion in 4:5 and 9:16", () => {
    for (const format of ["4:5", "9:16"] as const) {
      const { width, height } = exportDimensions(format);
      const layout = personalityExportLayout(format);
      const medallionRight = layout.medallion.cx + layout.medallion.radius + layout.medallion.halo;
      expect(layout.companion.x).toBeGreaterThanOrEqual(medallionRight + 24);
      expect(layout.medallion.cx - layout.medallion.radius).toBeGreaterThanOrEqual(64);
      expect(layout.companion.x + layout.companion.width).toBeLessThanOrEqual(width - 64);
      expect(layout.companion.y + layout.companion.height).toBeLessThanOrEqual(height - 200);
    }
  });
  it("renders the avatar and fictional persona without accepting private fields", () => {
    const state = { ...initialDream(), planning: { theme: ["private-theme"], attendance: ["private-attendance"], studentId: ["0012"] } };
    const html = renderToStaticMarkup(<ResultSharePreview avatar={initialAvatar} persona={deriveResult(state).personaCard.persona} format="9:16" />);
    expect(html).toContain("ตัวอย่างสำหรับแชร์");
    expect(html).toContain("ตัวอย่างหมีแต่งตัว");
    expect(html).toContain('data-export-format="9:16"');
    for (const value of ["private-theme", "private-attendance", "0012"]) expect(html).not.toContain(value);
  });
  it("builds allowlisted Guest Pass export lines excluding student-ID digits and consent fields", () => {
    const lines = exportGuestPassText({ name: "แพรว", major: "วิศวกรรมคอมพิวเตอร์" });
    const joined = lines.join(" ");
    expect(joined).toContain("แพรว");
    expect(joined).toContain("วิศวกรรมคอมพิวเตอร์");
    expect(joined).toContain("บัตรจำลอง ไม่ใช่บัตรเข้าร่วมงานจริง");
    expect(joined).not.toContain("0012");
    expect(joined).not.toContain("Lucky Draw");
  });
});
