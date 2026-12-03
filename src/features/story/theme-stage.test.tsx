import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { resolveThemeVisual, ThemePreviewCard, ThemeStageOverlay } from "./theme-stage";

describe("live theme visualization", () => {
  it("maps predefined, custom, and non-specific themes truthfully", () => {
    expect(resolveThemeVisual("คืนดาว")).toBe("starry");
    expect(resolveThemeVisual("ย้อนวันเรียน")).toBe("campus");
    expect(resolveThemeVisual("เทศกาลสีสัน")).toBe("festival");
    expect(resolveThemeVisual("เรียบง่าย")).toBe("minimal");
    expect(resolveThemeVisual("ไม่เจาะจง")).toBe("none");
    expect(resolveThemeVisual("")).toBe("none");
    expect(resolveThemeVisual("คืนดาวของคุณ")).toBe("custom");
  });

  it("renders distinct stage decorations and live signage without faking generated art", () => {
    const starry = renderToStaticMarkup(<ThemeStageOverlay theme="คืนดาว" />);
    expect(starry).toContain('data-theme-visual="starry"');
    expect(starry).toContain('data-theme-atmosphere="starry"');
    expect(starry).toContain("<svg");

    const custom = renderToStaticMarkup(<ThemePreviewCard text="คืนดาวของคุณ" />);
    expect(custom).toContain('data-theme-visual="custom"');
    expect(custom).toContain("คืนดาวของคุณ");
    expect(custom).toContain("ป้ายธีมหน้างาน");
    expect(custom).toContain("แสดงชื่อธีมของคุณบนป้ายหน้างาน");
  });
});
