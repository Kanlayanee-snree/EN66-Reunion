import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { initialAvatar } from "../avatar/config";
import { deriveResult, initialDream, questions } from "./dream";
import { personas } from "./persona-catalog";
import { PersonalityCard } from "./personality-card";
import { exportCardText } from "./result-export";
import { PartyDesignerStudio } from "./party-designer-studio";
import { OracleBooth } from "./oracle-booth";

describe("M23 — Party Designer Studio, Oracle Booth & EN66 Oracle Cards (RED -> GREEN)", () => {
  it("renders PartyDesignerStudio with sticky live preview, free venue+theme combinations, and single confirmation", () => {
    const emptyHtml = renderToStaticMarkup(
      <PartyDesignerStudio
        venue=""
        theme=""
        dress=""
        venueOptions={questions.find((q) => q.id === "venue")!.options!}
        themePrompt={questions.find((q) => q.id === "theme")!.prompt}
        dressPrompt={questions.find((q) => q.id === "dress")!.prompt}
        onChangeVenue={() => {}}
        onChangeTheme={() => {}}
        onChangeDress={() => {}}
        error=""
        onSubmit={() => {}}
      />,
    );

    expect(emptyHtml).toContain('data-party-designer-studio="true"');
    expect(emptyHtml).toContain('data-studio-preview="true"');
    expect(emptyHtml).toContain("ยืนยันบรรยากาศงาน");
    expect(emptyHtml).toMatch(/<button[^>]*disabled=""[^>]*>ยืนยันบรรยากาศงาน/);

    const activeHtml = renderToStaticMarkup(
      <PartyDesignerStudio
        venue="พื้นที่จัดงานกลางแจ้ง"
        theme="ธีมลับของรุ่น 66"
        dress="สมาร์ตแคชชวล"
        venueOptions={questions.find((q) => q.id === "venue")!.options!}
        themePrompt={questions.find((q) => q.id === "theme")!.prompt}
        dressPrompt={questions.find((q) => q.id === "dress")!.prompt}
        onChangeVenue={() => {}}
        onChangeTheme={() => {}}
        onChangeDress={() => {}}
        error=""
        onSubmit={() => {}}
      />,
    );

    expect(activeHtml).toContain("พื้นที่จัดงานกลางแจ้ง");
    expect(activeHtml).toContain("ธีมลับของรุ่น 66");
    expect(activeHtml).toContain("สมาร์ตแคชชวล");
    expect(activeHtml).toContain("venue-outdoor-v1.webp");

    // Rejects retired dress code "เสื้อช็อป"
    const rejectedHtml = renderToStaticMarkup(
      <PartyDesignerStudio
        venue="ห้องจัดเลี้ยงโรงแรม"
        theme="คืนดาว"
        dress="เสื้อช็อป"
        venueOptions={questions.find((q) => q.id === "venue")!.options!}
        themePrompt={questions.find((q) => q.id === "theme")!.prompt}
        dressPrompt={questions.find((q) => q.id === "dress")!.prompt}
        onChangeVenue={() => {}}
        onChangeTheme={() => {}}
        onChangeDress={() => {}}
        error=""
        onSubmit={() => {}}
      />,
    );
    expect(rejectedHtml).toMatch(/<button[^>]*disabled=""[^>]*>ยืนยันบรรยากาศงาน/);
  });

  it("renders OracleBooth with the atmospheric prompt and a single large borderless tarot card", () => {
    const state = initialDream();
    state.planning = { energy: ["คาราโอเกะ"], table_challenge: ["รีบขึ้นเวทีเลย"] };
    const result = deriveResult(state, 66);

    const html = renderToStaticMarkup(
      <OracleBooth personaCard={result.personaCard} avatar={initialAvatar} onComplete={() => {}} />,
    );
    expect(html).toContain('data-oracle-booth="true"');
    expect(html).toContain("คืนนี้คุณอาจได้รู้บางอย่างเกี่ยวกับตัวเอง");
    expect(html).toContain("/images/phase3/oracle-card-back-v1.webp");
    expect(html).toContain('data-oracle-choice="0"');
    expect(html).not.toContain('data-oracle-choice="1"');
    expect(html).not.toContain('data-oracle-choice="2"');
    expect(html).toContain("oracle-depth-glaze");
    expect(html).toContain("oracle-foil-sheen");
  });

  it("includes deepTraits, coreIdentity, and Oracle metadata on all 12 personas, and keeps Character Card separate from Oracle Booth", () => {
    for (const p of personas) {
      expect(p.coreIdentity).toBeTruthy();
      expect(p.deepTraits.socialStyle).toBeTruthy();
      expect(p.deepTraits.hiddenStrength).toBeTruthy();
      expect(p.deepTraits.secretQuirk).toBeTruthy();
      expect(p.deepTraits.energySignature).toBeTruthy();
      expect(p.oracle.romanNumeral).toBeTruthy();
      expect(p.oracle.cardTitle).toBeTruthy();
      expect(p.oracle.fortune).toBeTruthy();
      expect(p.oracle.nightOmen).toBeTruthy();
      expect(p.oracle.luckyMission).toBeTruthy();
    }

    const state = initialDream();
    state.planning = { energy: ["คาราโอเกะ"], table_challenge: ["รีบขึ้นเวทีเลย"] };
    const result = deriveResult(state, 66);
    const html = renderToStaticMarkup(
      <PersonalityCard name="ตัวอย่าง" avatar={initialAvatar} card={result.personaCard} moments={["ร้องเพลงกับเพื่อน"]} />,
    ).replace(/<wbr\/>/g, "");

    expect(html).toContain('data-deep-analysis="true"');
    expect(html).toContain("ตัวตนของคุณเวลาอยู่กับผู้คน");
    expect(html).toContain("จุดแข็งลึก ๆ ที่คนรอบตัวไว้ใจ");
    expect(html).toContain("มุมอ่อนไหวและด้านที่ซ่อนไว้ข้างใน");
    expect(html).toContain("วิธีคิดและจังหวะชีวิตที่เป็นคุณ");
    expect(html).toContain("คู่หูที่เข้ากับคุณ");
    expect(html).toContain("ไม่ใช่แบบทดสอบทางจิตวิทยา");
    expect(html).not.toContain("ดูที่มาจากการเลือกของคุณ");
    expect(html).not.toContain("เหตุผลที่ได้ไพ่ใบนี้");
    expect(html).not.toContain("ช่วงเวลาที่จำได้");
    expect(html).not.toContain("คำทำนายประจำคืน");
    expect(html).not.toContain("วันเกิด");
    expect(html).not.toContain("ราศี");

    const exported = exportCardText("personality", result.personaCard.persona).join(" ");
    expect(exported).toContain("NIGHT PERSONA");
    expect(exported).toContain(result.personaCard.persona!);
  });
});
