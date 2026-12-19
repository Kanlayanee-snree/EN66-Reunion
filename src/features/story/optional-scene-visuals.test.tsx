import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { initialAvatar } from "../avatar/config";
import { initialDream } from "./dream";
import { TravelEnvironment } from "./travel-scene";
import { ThemeStageOverlay } from "./theme-stage";
import { ConcertEnvironment } from "./concert-environment";
import { BudgetDesk } from "./budget-desk";
import { FarewellGallery } from "./farewell-gallery";
import { ClosingStageVisual, FacilitiesStageVisual, PartnerStageVisual } from "./optional-scene-visuals";

describe("M13.5A optional story scene visuals", () => {
  it("illustrates selected transport needs in TravelEnvironment without claiming real routes", () => {
    const html = renderToStaticMarkup(
      <TravelEnvironment choice="รถสาธารณะ" needs={["ใกล้ขนส่งสาธารณะ", "ทางเข้าเข้าถึงได้"]} avatar={initialAvatar} />
    );
    expect(html).toContain('data-travel-kind="public"');
    expect(html).toContain('data-transport-need="ใกล้ขนส่งสาธารณะ"');
    expect(html).toContain('data-transport-need="ทางเข้าเข้าถึงได้"');
    expect(html).not.toContain("<button");
  });

  it("expresses Scene 3 atmosphere mood via environmental lighting attributes rather than answer buttons", () => {
    const lively = renderToStaticMarkup(<ThemeStageOverlay theme="คืนดาว" atmosphere="คึกคัก" />);
    const cozy = renderToStaticMarkup(<ThemeStageOverlay theme="เรียบง่าย" atmosphere="สบาย ๆ" />);
    const neutral = renderToStaticMarkup(<ThemeStageOverlay atmosphere="ยังไม่แน่ใจ" />);
    expect(lively).toContain('data-atmosphere-mood="lively"');
    expect(cozy).toContain('data-atmosphere-mood="cozy"');
    expect(neutral).toContain('data-atmosphere-mood="neutral"');
    expect(lively).not.toContain("<button");
  });

  it("renders Scene 5 facilities as non-interactive illustrated amenity props distinct from zone votes", () => {
    const html = renderToStaticMarkup(<FacilitiesStageVisual selected={["ที่นั่งพัก", "จุดชาร์จ"]} />);
    expect(html).toContain('data-facilities-stage="true"');
    expect(html).toContain('data-facility-item="ที่นั่งพัก"');
    expect(html).toContain('data-facility-item="จุดชาร์จ"');
    expect(html).not.toContain("<button");
  });

  it("renders Scene 6 ranked artist wishlist on the concert stage with fictional disclosure", () => {
    const html = renderToStaticMarkup(
      <ConcertEnvironment genres={["อินดี้"]} performance="วงคัฟเวอร์" artists={["ศิลปินตัวอย่าง A", "ศิลปินตัวอย่าง B"]} />
    );
    expect(html).toContain('data-artist-wishlist="true"');
    expect(html).toContain('data-artist-rank="1"');
    expect(html).toContain("ศิลปินตัวอย่าง A");
    expect(html).toContain("รายชื่อศิลปินในฝันคืนนี้");
  });

  it("renders Scene 7 partner visual warmly without assuming real relationships", () => {
    const html = renderToStaticMarkup(<PartnerStageVisual choice="ขอเชียร์อยู่ข้าง ๆ" />);
    expect(html).toContain('data-partner-vibe="cheer"');
    expect(html).not.toContain("<button");
  });

  it("renders Scene 7 painted BudgetDesk ledger with comfort, max, conditional artist premium, and single disclosure", () => {
    const html = renderToStaticMarkup(
      <BudgetDesk
        comfortable="500"
        maximum="1000"
        labels={{ "500": "301–500 บาท", "1000": "701–1,000 บาท" }}
        artistPremium="ไม่เกิน 300 บาท"
        artists={["ศิลปินตัวอย่าง A"]}
      />
    );
    expect(html).toContain('data-budget-ledger="true"');
    expect(html).toContain('data-ledger-tradeoffs="true"');
    expect(html).toContain("301–500 บาท");
    expect(html).toContain("701–1,000 บาท");
    expect(html).toContain("ไม่เกิน 300 บาท");
    expect(html).toContain("ราคาบัตรต่อคน ไม่บวกกัน และไม่ใช่คำขอชำระเงิน");
    expect(html).not.toContain("ของที่ระลึก");
    expect(html).not.toContain("ช่วงที่คุณเลือก:");
  });

  it("renders Scene 9 closing visual and separates current-run photos from historical photos in FarewellGallery", () => {
    const closingHtml = renderToStaticMarkup(<ClosingStageVisual selected={["ถ่ายภาพหมู่", "ร้องเพลงด้วยกัน"]} />);
    expect(closingHtml).toContain('data-closing-stage="true"');
    expect(closingHtml).toContain('data-closing-item="ถ่ายภาพหมู่"');

    const runOnly = renderToStaticMarkup(
      <FarewellGallery
        state={initialDream()}
        paused
        photos={[{ key: "hist", avatar: initialAvatar }]}
        runPhotos={[]}
        closing={["ถ่ายภาพหมู่"]}
      />
    );
    expect(runOnly).not.toContain('data-memory-kind="photo"');
    expect(runOnly).toContain('data-closing-badge="ถ่ายภาพหมู่"');
  });
});
