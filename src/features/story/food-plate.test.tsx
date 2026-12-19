import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { CateringFormatPreview, computeFoodPlateLayout, FoodPlate } from "./food-plate";

describe("food plate", () => {
  it("shows selected categories as removable plate items and retains accessible menu controls", () => {
    const html = renderToStaticMarkup(<FoodPlate options={["อาหารไทย", "ของหวาน"]} selected={["อาหารไทย"]} onToggle={vi.fn()} />);
    expect(html).toContain("นำ อาหารไทย ออกจากจาน");
    expect(html).toContain("food-sprite-on-plate");
    expect(html).toContain("food-thai.webp");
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
  it("dynamically scales and repositions items from 0 to 5 while compensating for sprite transparent padding", () => {
    expect(computeFoodPlateLayout([])).toEqual([]);
    const oneThai = computeFoodPlateLayout(["อาหารไทย"]);
    const oneVeg = computeFoodPlateLayout(["อาหารมังสวิรัติ"]);
    expect(oneThai).toHaveLength(1);
    expect(oneThai[0].x).toBe(50);
    expect(oneThai[0].y).toBe(50);
    // Thai sprite has more transparent padding (0.60) than vegetarian (0.78), so its box width compensates
    expect(oneThai[0].width).toBeGreaterThan(oneVeg[0].width);
    expect(oneVeg[0].width).toBeGreaterThanOrEqual(80);

    const two = computeFoodPlateLayout(["อาหารไทย", "ของหวาน"]);
    expect(two[0].x).toBeLessThan(50);
    expect(two[1].x).toBeGreaterThan(50);
    expect(two[0].y).toBe(two[1].y);

    const three = computeFoodPlateLayout(["อาหารไทย", "ของหวาน", "อาหารว่าง"]);
    expect(three[0].x).toBe(50);
    expect(three[0].y).toBeLessThan(three[1].y);
    expect(three[1].x).toBeLessThan(50);
    expect(three[2].x).toBeGreaterThan(50);

    const four = computeFoodPlateLayout(["อาหารไทย", "ของหวาน", "อาหารว่าง", "อาหารนานาชาติ"]);
    expect(four.filter((i) => i.y < 50)).toHaveLength(2);
    expect(four.filter((i) => i.y > 50)).toHaveLength(2);

    const five = computeFoodPlateLayout(["อาหารไทย", "ของหวาน", "อาหารว่าง", "อาหารนานาชาติ", "อาหารมังสวิรัติ"]);
    expect(five).toHaveLength(5);
    expect(oneThai[0].width).toBeGreaterThan(two[0].width);
    expect(two[0].width).toBeGreaterThan(three[0].width);
    expect(three[0].width).toBeGreaterThan(five[0].width);
    // Every item stays strictly inside the usable inner plate area
    for (const item of five) {
      expect(item.x).toBeGreaterThanOrEqual(24);
      expect(item.x).toBeLessThanOrEqual(76);
      expect(item.y).toBeGreaterThanOrEqual(24);
      expect(item.y).toBeLessThanOrEqual(76);
    }

    // hideMenu mode keeps only the plate visual outside the question card without an unrelated miniature avatar beside the plate
    const displayOnlyHtml = renderToStaticMarkup(<FoodPlate options={["อาหารไทย", "ของหวาน"]} selected={["อาหารไทย"]} onToggle={vi.fn()} hideMenu />);
    expect(displayOnlyHtml).toContain('data-food-plate-stage="true"');
    expect(displayOnlyHtml).not.toContain('aria-label="เมนูอาหารสมมติ"');
    expect(displayOnlyHtml).not.toContain('data-scene-character="dining"');
  });
  it("renders distinct illustrated previews for food service formats and stays neutral for unsure", () => {
    expect(renderToStaticMarkup(<CateringFormatPreview choice="บุฟเฟต์" />)).toContain('data-catering-format="buffet"');
    expect(renderToStaticMarkup(<CateringFormatPreview choice="โต๊ะจีน" />)).toContain('data-catering-format="banquet"');
    expect(renderToStaticMarkup(<CateringFormatPreview choice="ค็อกเทล" />)).toContain('data-catering-format="cocktail"');
    expect(renderToStaticMarkup(<CateringFormatPreview choice="ซุ้มอาหาร" />)).toContain('data-catering-format="stalls"');
    expect(renderToStaticMarkup(<CateringFormatPreview choice="ยังไม่แน่ใจ" />)).toContain('data-catering-format="unsure"');
  });
});

it('does not include Chinese cuisine as a food plate item while keeping โต๊ะจีน as a banquet catering format',()=>{
 expect(computeFoodPlateLayout(['อาหารจีน'])).toEqual([]);
 const banquetHtml=renderToStaticMarkup(<CateringFormatPreview choice='โต๊ะจีน' />);
 expect(banquetHtml).toContain('data-catering-format="banquet"');
 expect(banquetHtml).toContain('catering-banquet.webp');
});
