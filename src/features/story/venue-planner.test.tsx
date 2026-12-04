import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { VenuePlanner } from "./venue-planner";
import { VenueEnvironment, TravelEnvironment } from "./travel-scene";

describe("venue planner", () => {
  it("marks the selected fictional area and makes the map's limitations clear", () => {
    const html=renderToStaticMarkup(<VenuePlanner kind="area" options={["กรุงเทพฯ ชั้นใน","ปทุมธานี"]} selected={["ปทุมธานี"]} onSelect={vi.fn()} />);
    expect(html).toContain("แผนที่สมมติ ไม่ใช่เส้นทางจริง");
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("ปทุมธานี");
    expect(html).toContain("fictional-map-art");
  });
  it("shows selectable venue styles without asserting actual locations or prices", () => {
    const html=renderToStaticMarkup(<VenuePlanner kind="venue" options={["ห้องจัดเลี้ยงโรงแรม","ยังไม่แน่ใจ"]} selected={["ห้องจัดเลี้ยงโรงแรม"]} onSelect={vi.fn()} />);
    expect(html).toContain("สถานที่ทั้งหมดเป็นเพียงตัวอย่างสมมติ");
    expect(html).toContain('aria-pressed="false"');
    expect(html).not.toContain("venue-preview-art");
    expect(renderToStaticMarkup(<VenueEnvironment choice="ห้องจัดเลี้ยงโรงแรม"/>)).toContain("ห้องจัดเลี้ยงสมมติ");
  });
  it.each([
    ["ห้องจัดเลี้ยงโรงแรม", "venue-hotel-v1.png"],
    ["ร้านอาหารเหมาทั้งร้าน", "venue-restaurant-v1.png"],
    ["สถานที่แสดงดนตรี", "venue-music-v1.png"],
    ["พื้นที่จัดงานกลางแจ้ง", "venue-outdoor-v1.png"],
  ])("uses the local illustration for %s", (choice, asset) => {
    const html=renderToStaticMarkup(<VenueEnvironment choice={choice}/>);
    expect(html).toContain(asset);
  });
  it("gives selected travel preferences a fictional, non-route preview", () => {
    const html=renderToStaticMarkup(<VenuePlanner kind="transport" options={["รถสาธารณะ","รถส่วนตัว"]} selected={["รถสาธารณะ"]} onSelect={vi.fn()} />);
    expect(html).toContain("ยังไม่มีเส้นทางหรือสถานที่จริง");
    expect(renderToStaticMarkup(<TravelEnvironment choice="รถสาธารณะ"/>)).toContain('data-travel-kind="public"');
  });
});
