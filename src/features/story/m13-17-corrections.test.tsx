import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { EnergyStationControls, EnergyTickets } from "./party-interactions";
import { ConcertEnvironment } from "./concert-environment";
import { FarewellGallery } from "./farewell-gallery";
import { initialDream, questions, toggleSelection } from "./dream";

const activityOptions = [
  "ถ่ายรูปกับเพื่อน",
  "ร้องคาราโอเกะ",
  "เล่นเกมบอร์ด",
  "คุยอัปเดตชีวิต",
  "นั่งพัก",
] as const;

const stripWbr = (html: string) => html.replace(/<wbr\/>/g, "");

describe("M13.17 Energy Tickets — Art Deco keepsakes & simplified deselection", () => {
  it("renders 3 non-interactive Art Deco keepsake tickets with zero X buttons and updated instruction", () => {
    const html = renderToStaticMarkup(
      <EnergyTickets
        options={activityOptions}
        selected={["ร้องคาราโอเกะ", "ถ่ายรูปกับเพื่อน"]}
        onToggle={vi.fn()}
        hideStations
      />,
    );

    const plain = stripWbr(html);
    expect(plain).toContain("เลือกกิจกรรมได้สูงสุด 3 อย่าง · แตะตัวเลือกเดิมอีกครั้งเพื่อยกเลิก");
    expect(plain).not.toContain("แตะที่ตั๋วเพื่อนำออก");

    // Non-interactive visual summaries with zero buttons or X remove icons
    expect(html).not.toContain("<button");
    expect(html).not.toContain("golden-ticket-remove");

    // Art Deco keepsake structure: 3 slots, filigree SVG, star medallion, serials 01-03
    expect(html.match(/data-ticket-style="art-deco-keepsake"/g)?.length).toBe(3);
    expect(html.match(/golden-ticket-artdeco-frame/g)?.length).toBe(3);
    expect(html.match(/golden-ticket-medallion/g)?.length).toBe(3);
    expect(html).toContain(">01<");
    expect(html).toContain(">02<");
    expect(html).toContain(">03<");

    // Live accessible Thai activity text preserved
    expect(plain).toContain("ร้องคาราโอเกะ");
    expect(plain).toContain("ถ่ายรูปกับเพื่อน");
    expect(html.match(/golden-ticket-card empty/g)?.length).toBe(1);
  });

  it("keeps all 3 selected activity options enabled at full capacity and deselects via toggleSelection", () => {
    const fullSelection = ["ถ่ายรูปกับเพื่อน", "ร้องคาราโอเกะ", "เล่นเกมบอร์ด"];
    const html = renderToStaticMarkup(
      <EnergyStationControls
        options={activityOptions}
        selected={fullSelection}
        onToggle={vi.fn()}
      />,
    );

    // Selected option remains enabled & pressed; unselected non-rest option is disabled; rest remains enabled
    expect(html).toContain('data-station="ร้องคาราโอเกะ" aria-pressed="true"');
    expect(html).not.toContain('data-station="ร้องคาราโอเกะ" aria-pressed="true" disabled=""');
    expect(html).toContain('data-station="คุยอัปเดตชีวิต" aria-pressed="false" disabled=""');
    expect(html).toContain('data-station="นั่งพัก" aria-pressed="false"');
    expect(html).not.toContain('data-station="นั่งพัก" aria-pressed="false" disabled=""');

    // Tapping a selected option again deselects it and frees its ticket slot
    const energyQ = questions.find((q) => q.id === "energy")!;
    const afterDeselect = toggleSelection(energyQ, fullSelection, "ร้องคาราโอเกะ");
    expect(afterDeselect).toEqual(["ถ่ายรูปกับเพื่อน", "เล่นเกมบอร์ด"]);
  });
});

describe("M13.17 Scene 6 Concert performers & Scene 9 centered farewell selections", () => {
  it("renders grounded concert performers for live band, DJ, and karaoke modes", () => {
    const html = renderToStaticMarkup(
      <ConcertEnvironment genres={["ป๊อป"]} performance="วงดนตรีสด" artists={["วง EN66"]} />,
    );
    expect(html).toContain('data-concert-performers="band"');
    expect(html.match(/class="concert-performer /g)?.length).toBeGreaterThanOrEqual(2);
  });

  it("renders centered farewell closing selection chips with Thai word-break support", () => {
    const html = renderToStaticMarkup(
      <FarewellGallery
        state={initialDream()}
        paused={true}
        instant
        closing={["ถ่ายรูปหมู่รวมรุ่น", "ร้องเพลงปิดงานด้วยกัน", "แลกคอนแทกต์ก่อนกลับ"]}
      />,
    );
    expect(html).toContain('class="farewell-closing-strip" data-centered-strip="true"');
    expect(html.match(/class="farewell-closing-badge"/g)?.length).toBe(3);
  });
});
