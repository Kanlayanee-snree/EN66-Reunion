import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { FoodPlate } from "./food-plate";

describe("food plate", () => {
  it("shows selected categories as removable plate items and retains accessible menu controls", () => {
    const html = renderToStaticMarkup(<FoodPlate options={["อาหารไทย", "ของหวาน"]} selected={["อาหารไทย"]} onToggle={vi.fn()} />);
    expect(html).toContain("นำ อาหารไทย ออกจากจาน");
    expect(html).toContain("food-sprite-on-plate");
    expect(html).toContain("food-thai.png");
    expect(html).not.toContain("🍛");
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain("ของหวาน");
  });
  it("explains an empty plate without suggesting a dietary preference", () => {
    const html = renderToStaticMarkup(<FoodPlate options={["อาหารไทย"]} selected={[]} onToggle={vi.fn()} />);
    expect(html).toContain("คุณยังไม่ได้เลือกอาหาร");
    expect(html).not.toContain("นำ อาหารไทย ออกจากจาน");
  });
});
