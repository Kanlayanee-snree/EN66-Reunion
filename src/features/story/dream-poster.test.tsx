import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DreamPoster } from "./dream-poster";
import { initialAvatar } from "../avatar/config";

describe("fictional poster", () => {
  it("shows the chosen avatar and theme without private planning information", () => {
    const html=renderToStaticMarkup(<DreamPoster name="ตัวอย่าง" avatar={initialAvatar} theme="คืนดาว" />);
    expect(html).toContain("ตัวอย่าง");
    expect(html).toContain("คืนดาว");
    expect(html).toContain("Dream Party");
    expect(html).not.toContain("0012");
    expect(html).not.toContain("budget");
  });
});
