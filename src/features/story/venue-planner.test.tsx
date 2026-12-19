import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { AreaHighlightMap, VenuePlanner } from "./venue-planner";
import { VenueEnvironment, TravelEnvironment } from "./travel-scene";

describe("venue planner", () => {
  it("marks the selected fictional area and makes the map's limitations clear", () => {
    const html=renderToStaticMarkup(<VenuePlanner kind="area" options={["กรุงเทพฯ ชั้นใน","ปทุมธานี"]} selected={["ปทุมธานี"]} onSelect={vi.fn()} />);
    expect(html).toContain("เลือกพื้นที่ที่เดินทางสะดวกสำหรับคุณ");
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("ปทุมธานี");
    expect(html).toContain("fictional-map-art");
  });
  it("shows selectable venue styles without asserting actual locations or prices", () => {
    const html=renderToStaticMarkup(<VenuePlanner kind="venue" options={["ห้องจัดเลี้ยงโรงแรม","ยังไม่แน่ใจ"]} selected={["ห้องจัดเลี้ยงโรงแรม"]} onSelect={vi.fn()} />);
    expect(html).toContain("เลือกบรรยากาศสถานที่ที่อยากให้เป็นจุดนัดพบคืนนี้");
    expect(html).toContain('aria-pressed="false"');
    expect(html).not.toContain("venue-preview-art");
    expect(renderToStaticMarkup(<VenueEnvironment choice="ห้องจัดเลี้ยงโรงแรม"/>)).toContain("ห้องจัดเลี้ยงบรรยากาศอบอุ่น");
  });
  it.each([
    ["ห้องจัดเลี้ยงโรงแรม", "venue-hotel-v1.webp"],
    ["ร้านอาหารเหมาทั้งร้าน", "venue-restaurant-v1.webp"],
    ["สถานที่แสดงดนตรี", "venue-music-v1.webp"],
    ["พื้นที่จัดงานกลางแจ้ง", "venue-outdoor-v1.webp"],
  ])("uses the local illustration for %s", (choice, asset) => {
    const html=renderToStaticMarkup(<VenueEnvironment choice={choice}/>);
    expect(html).toContain(asset);
  });
  it("gives selected travel preferences a fictional, non-route preview", () => {
    const html=renderToStaticMarkup(<VenuePlanner kind="transport" options={["รถสาธารณะ","รถส่วนตัว"]} selected={["รถสาธารณะ"]} onSelect={vi.fn()} />);
    expect(html).toContain("เลือกวิธีเดินทางที่คุณสะดวกที่สุด");
    expect(renderToStaticMarkup(<TravelEnvironment choice="รถสาธารณะ"/>)).toContain('data-travel-kind="public"');
  });
  it("renders a polished non-interactive AreaHighlightMap matching actual dream.ts area options without duplicate answer buttons", () => {
    for (const option of ["กรุงเทพฯ ชั้นใน", "กรุงเทพฯ รอบนอก", "ปทุมธานี", "พื้นที่ใกล้รถไฟฟ้า"]) {
      const html = renderToStaticMarkup(<AreaHighlightMap selected={[option]} />);
      expect(html).toContain(`data-area-highlight="${option}"`);
      expect(html).toContain(`data-map-pin="${option}" data-selected="true"`);
      expect(html).toContain("เลือกโซนเดินทางที่สะดวกสำหรับคุณ");
      expect(html).not.toContain("<button");
    }
  });
});
