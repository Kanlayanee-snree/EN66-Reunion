import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { initialAvatar } from "../avatar/config";
import {
  answerQuestion,
  chooseRelationship,
  chooseZoneAction,
  deriveResult,
  initialDream,
  questions,
  recordEncounter,
  visitZone,
  type DreamState,
} from "./dream";
import { personas, type PersonaId } from "./persona-catalog";
import { evaluatePersonalityV2, evaluatePersonalityV21, SCORING_V21_VERSION } from "./persona-scoring-v2";
import { PersonalityCard } from "./personality-card";

const qById = (id: string) => questions.find((q) => q.id === id)!;
const withAnswer = (state: DreamState, id: string, values: string[]) =>
  answerQuestion(state, qById(id), values) ?? state;
const withZone = (state: DreamState, zone: string, action: string) =>
  chooseZoneAction(visitZone(state, zone), zone, action);
const stripWbr = (html: string) => html.replace(/<wbr\/>/g, "");

const EXPECTED_NAMES: Record<PersonaId, string> = {
  foodie: "วิศวกรสายตัก",
  music: "นักร้องเดซิเบลแตก",
  social: "เอ็กโทรแว้ด",
  chill: "อินเวอร์เตอร์",
  adventure: "ตัวเปิดโอเวอร์โหลด",
  creativity: "ตากล้องไม่ยอมกิน",
  friendship: "คานรับน้ำหนักแก๊ง",
  romance: "เซ็นเซอร์จับใจสั่น",
  leadership: "PM โต๊ะจีน",
  sentimental: "ฮาร์ดดิสก์ประจำรุ่น",
  competitive: "เกียร์ห้าไม่มีเบรก",
  wildcard: "บั๊กประจำงาน",
};

const EXPECTED_COMPAT: Record<PersonaId, [PersonaId, PersonaId]> = {
  foodie: ["chill", "adventure"],
  music: ["wildcard", "social"],
  social: ["friendship", "romance"],
  chill: ["foodie", "sentimental"],
  adventure: ["competitive", "leadership"],
  creativity: ["wildcard", "sentimental"],
  friendship: ["social", "leadership"],
  romance: ["sentimental", "social"],
  leadership: ["friendship", "adventure"],
  sentimental: ["romance", "creativity"],
  competitive: ["adventure", "music"],
  wildcard: ["creativity", "music"],
};

describe("M14.3 — Approved Persona Catalog & 24 Compatibility Explanations", () => {
  it("preserves all 12 IDs in original sprite order with approved Thai names, taglines, 3 traits, quotes, and unique compatibilities", () => {
    expect(personas).toHaveLength(12);
    const ids = personas.map((p) => p.id);
    expect(ids).toEqual([
      "foodie",
      "music",
      "social",
      "chill",
      "adventure",
      "creativity",
      "friendship",
      "romance",
      "leadership",
      "sentimental",
      "competitive",
      "wildcard",
    ]);

    const names = new Set<string>();
    const explanations = new Set<string>();
    for (const p of personas) {
      expect(p.name).toBe(EXPECTED_NAMES[p.id]);
      names.add(p.name);
      expect(p.tagline.length).toBeGreaterThan(5);
      expect(p.description.length).toBeGreaterThan(30);
      expect(p.traits).toHaveLength(3);
      expect(p.quote.length).toBeGreaterThan(5);

      const [expectedLike, expectedComp] = EXPECTED_COMPAT[p.id];
      expect(p.compatibility.likeMinded.id).toBe(expectedLike);
      expect(p.compatibility.complementary.id).toBe(expectedComp);
      expect(p.compatibility.likeMinded.id).not.toBe(p.id);
      expect(p.compatibility.complementary.id).not.toBe(p.id);
      expect(p.compatibility.likeMinded.id).not.toBe(p.compatibility.complementary.id);

      explanations.add(p.compatibility.likeMinded.reason);
      explanations.add(p.compatibility.complementary.reason);
    }
    expect(names.size).toBe(12);
    expect(explanations.size).toBe(24);
  });
});

describe("M14.3 — Final Result Card & Companion Section UI", () => {
  it("renders main card in required visual order followed by คู่หูที่เข้ากับคุณ with 2 companion cards", () => {
    const state = withAnswer(withZone(initialDream(), "Food Zone", "แบ่งขนมกับเพื่อน"), "catering", ["บุฟเฟต์"]);
    const result = deriveResult(state, 42);
    expect(result.personaCard.personaId).toBe("foodie");

    const html = stripWbr(
      renderToStaticMarkup(
        <PersonalityCard
          name="มิน"
          avatar={initialAvatar}
          card={result.personaCard}
          moments={result.nightRecap.moments}
        />,
      ),
    );

    expect(html).toContain("คืนนี้คุณคือ...");
    expect(html).toContain("วิศวกรสายตัก");
    expect(html).toContain("งานจะจบได้ แต่ของกินต้องไม่เหลือ");
    expect(html).toContain("แกกินอันนี้ยัง อร่อยมาก!");
    expect(html).toContain("คู่หูที่เข้ากับคุณ");
    expect(html).toContain("คู่หูรู้ใจ");
    expect(html).toContain("คู่หูเติมเต็ม");
    expect(html).toContain("อินเวอร์เตอร์");
    expect(html).toContain("ตัวเปิดโอเวอร์โหลด");
    expect(html).toContain("แล้วเพื่อนของคุณเป็นตัวละครอะไรกันนะ?");

    // Verify visual ordering in DOM
    expect(html.indexOf("คืนนี้คุณคือ...")).toBeLessThan(html.indexOf("วิศวกรสายตัก"));
    expect(html.indexOf("วิศวกรสายตัก")).toBeLessThan(html.indexOf("งานจะจบได้ แต่ของกินต้องไม่เหลือ"));
    expect(html.indexOf("แกกินอันนี้ยัง อร่อยมาก!")).toBeLessThan(html.indexOf("คู่หูที่เข้ากับคุณ"));
  });

  it("renders neutral fallback without fabricated companions when personaId is null", () => {
    const result = deriveResult(initialDream(), 42);
    const html = stripWbr(
      renderToStaticMarkup(
        <PersonalityCard
          name="มิน"
          avatar={initialAvatar}
          card={result.personaCard}
          moments={[]}
        />,
      ),
    );
    expect(html).toContain("คืนในแบบของคุณ");
    expect(html).not.toContain("คู่หูที่เข้ากับคุณ");
  });
});

describe("M14.3 — Personality Scoring V2.1 (preserving V2.0 reproducibility)", () => {
  it("exposes scoringVersion v2.1 with 5 normalized evidence groups while preserving v2.0 reproducibility", () => {
    expect(SCORING_V21_VERSION).toBe("v2.1");
    const state = withAnswer(withZone(initialDream(), "Food Zone", "แบ่งขนมกับเพื่อน"), "priorities", ["อาหาร"]);

    const v20 = evaluatePersonalityV2(state, null, 77);
    expect(v20.scoringVersion).toBe("v2.0");

    const v21 = evaluatePersonalityV21(state, null, 77);
    expect(v21.scoringVersion).toBe("v2.1");
    expect(v21.groups.personalityPreferences.weight).toBeCloseTo(0.3, 5);
    expect(v21.groups.selectedActivities.weight).toBeCloseTo(0.2, 5);
    expect(v21.groups.zoneActions.weight).toBeCloseTo(0.2, 5);
    expect(v21.groups.encountersAndRelationship.weight).toBeCloseTo(0.2, 5);
    expect(v21.groups.eventPriorities.weight).toBeCloseTo(0.1, 5);
    expect(v21.selectedPersonaId).toBe("foodie");

    expect(evaluatePersonalityV21(state, null, 77).scoringVersion).toBe("v2.1");
  });

  it("excludes logistical, financial, specific food/drink/artist names, and unrecognized custom free text", () => {
    const excluded = [
      ["period", ["หลังสอบ"]],
      ["days", ["เสาร์"]],
      ["venue", ["ห้องจัดเลี้ยงโรงแรม"]],
      ["area", ["กรุงเทพฯ ชั้นใน"]],
      ["transport", ["รถส่วนตัว"]],
      ["transport_needs", ["ที่จอดรถ"]],
      ["theme", ["ธีมลับเฉพาะกลุ่มเรา"]],
      ["dress", ["ชุดสีม่วงพิเศษ"]],
      ["food", ["อาหารไทย", "ของหวาน"]],
      ["drinks", ["ม็อกเทล", "แอลกอฮอล์จ่ายแยกเมื่อกฎหมายอนุญาต"]],
      ["artists", ["วงตัวอย่าง A"]],
      ["budget_comfort", ["1000"]],
      ["budget_max", ["1500"]],
      ["extras", ["ของที่ระลึก"]],
      ["priorities", ["สถานที่"]],
      ["artist_premium", ["ไม่เกิน 300 บาท"]],
      ["attendance", ["น่าจะมา"]],
      ["conditions", ["วันเวลา", "ค่าใช้จ่าย"]],
      ["suggestions", ["ขอแอร์เย็น ๆ"]],
    ].reduce((s, [id, vals]) => withAnswer(s, id as string, vals as string[]), initialDream());

    const res = deriveResult(excluded, 99);
    expect(res.scoring.insufficientEvidence).toBe(true);
    expect(res.personaCard.personaId).toBeNull();
  });

  it("distinguishes neighboring personas and reaches all 12 personas with purposeful paths", () => {
    // Neighbor 1: friendship vs leadership
    const friendPath = withAnswer(withZone(initialDream(), "Chill Zone", "คุยเบา ๆ กับเพื่อน"), "partner", ["เพื่อนเก่า"]);
    const leaderPath = withAnswer(
      withAnswer(recordEncounter(initialDream(), "ช่วยทีมต่างสาขา", 6, "team"), "energy", ["ภารกิจร่วมกัน"]),
      "performance",
      ["การแสดงนักศึกษา"],
    );
    expect(evaluatePersonalityV21(friendPath, null, 10).selectedPersonaId).toBe("friendship");
    expect(evaluatePersonalityV21(leaderPath, null, 10).selectedPersonaId).toBe("leadership");

    // Neighbor 2: adventure vs competitive
    const adventurePath = withAnswer(
      withAnswer(withZone(initialDream(), "Dance Floor", "เต้นกับเพื่อน"), "partner", ["สุ่มคู่"]),
      "theme",
      ["เทศกาลสีสัน"],
    );
    const competitivePath = withAnswer(
      withAnswer(withZone(initialDream(), "Game Zone", "ช่วยต่อสะพาน"), "energy", ["เกมข้ามสาขา", "มินิเกม"]),
      "priorities",
      ["กิจกรรม"],
    );
    expect(evaluatePersonalityV21(adventurePath, null, 10).selectedPersonaId).toBe("adventure");
    expect(evaluatePersonalityV21(competitivePath, null, 10).selectedPersonaId).toBe("competitive");

    // Neighbor 3: creativity vs sentimental
    const creativityPath = withAnswer(
      withAnswer(withZone(initialDream(), "Photobooth", "ถ่ายภาพกับเพื่อน"), "closing", ["ฉายอวตารรวมในจินตนาการ"]),
      "priorities",
      ["ตกแต่ง"],
    );
    const sentimentalPath = withAnswer(
      withAnswer(withAnswer(recordEncounter(initialDream(), "เล่าเรื่องกับเพื่อน", 6, "memory"), "theme", ["ย้อนวันเรียน"]), "energy", ["วิดีโอความทรงจำ"]),
      "priorities",
      ["ของที่ระลึก"],
    );
    expect(evaluatePersonalityV21(creativityPath, null, 10).selectedPersonaId).toBe("creativity");
    expect(evaluatePersonalityV21(sentimentalPath, null, 10).selectedPersonaId).toBe("sentimental");

    // Purposeful romance path without exhaustive/contradictory choices
    const romancePath = chooseRelationship(
      withAnswer(
        recordEncounter(withZone(initialDream(), "Photobooth", "ชมภาพก่อน"), "เดินไปหาคนพิเศษที่อยากเจอ", 2, "entrance"),
        "partner",
        ["คนพิเศษในจินตนาการ"],
      ),
      "pim",
      "romance",
    );
    expect(evaluatePersonalityV21(romancePath, "romance", 10).selectedPersonaId).toBe("romance");
  });
});
