import { describe, expect, it } from "vitest";
import {
  answerQuestion,
  chooseRelationship,
  chooseZoneAction,
  deriveResult,
  initialDream,
  questions,
  recordEncounter,
  startReplay,
  updatePlanningAnswer,
  visitZone,
  type DreamState,
} from "./dream";
import { evaluatePersonalityV23, evaluatePersonalityV21, personas, type PersonaId } from "./persona-catalog";

const qById = (id: string) => questions.find((q) => q.id === id)!;
const withAnswer = (state: DreamState, id: string, values: string[]) =>
  answerQuestion(state, qById(id), values) ?? state;
const withZone = (state: DreamState, zone: string, action: string) =>
  chooseZoneAction(visitZone(state, zone), zone, action);

describe("M14.2 — Personality Scoring V2 contract & core invariants", () => {
  it("exposes a versioned v2.1 scoring contract with 5 evidence groups and zero NaN on empty/skipped sessions", () => {
    const empty = evaluatePersonalityV21(initialDream(), null, 101);
    expect(empty.scoringVersion).toBe("v2.1");
    expect(empty.seed).toBe(101);
    expect(empty.selectedPersonaId).toBeNull();
    expect(empty.insufficientEvidence).toBe(true);
    expect(empty.activeGroupCount).toBe(0);
    expect(empty.groups.personalityPreferences.weight).toBeCloseTo(0.3, 5);
    expect(empty.groups.selectedActivities.weight).toBeCloseTo(0.2, 5);
    expect(empty.groups.zoneActions.weight).toBeCloseTo(0.2, 5);
    expect(empty.groups.encountersAndRelationship.weight).toBeCloseTo(0.2, 5);
    expect(empty.groups.eventPriorities.weight).toBeCloseTo(0.1, 5);
    for (const entry of empty.personaScores) {
      expect(Number.isNaN(entry.score)).toBe(false);
      expect(entry.score).toBe(0);
    }
  });

  it("maps the three previously unmapped zone actions: เต้นกับเพื่อน, ฟังเพลงอยู่ข้าง ๆ, and เชียร์ทีม", () => {
    const dance = deriveResult(withZone(initialDream(), "Dance Floor", "เต้นกับเพื่อน"), 101);
    expect(dance.personaCard.personaId).not.toBeNull();

    const listen = deriveResult(withZone(initialDream(), "Dance Floor", "ฟังเพลงอยู่ข้าง ๆ"), 101);
    expect(listen.personaCard.personaId).toBe("music");

    const cheer = deriveResult(withZone(initialDream(), "Game Zone", "เชียร์ทีม"), 101);
    expect(cheer.personaCard.personaId).not.toBeNull();
  });

  it("scores personality-relevant answers (partner, closing, energy) while keeping logistical/financial planning independent", () => {
    const logistical = [
      ["period", ["หลังสอบ"]],
      ["days", ["เสาร์"]],
      ["venue", ["ห้องจัดเลี้ยงโรงแรม"]],
      ["area", ["กรุงเทพฯ ชั้นใน"]],
      ["transport", ["รถส่วนตัว"]],
      ["budget_comfort", ["1000"]],
      ["budget_max", ["1500"]],
      ["artists", ["วง A", "วง B"]],
      ["attendance", ["น่าจะมา"]],
    ].reduce((s, [id, vals]) => withAnswer(s, id as string, vals as string[]), initialDream());

    expect(deriveResult(logistical, 42).personaCard.personaId).toBeNull();

    // Behavioral answers (energy, partner, closing) DO contribute
    const behavioral = withAnswer(
      withAnswer(
        withAnswer(logistical, "energy", ["คาราโอเกะ", "เต้น"]),
        "closing",
        ["ร้องเพลงด้วยกัน"],
      ),
      "partner",
      ["เพื่อนใหม่"],
    );
    const res = deriveResult(behavioral, 42);
    expect(res.personaCard.personaId).toBe("music");
    expect(res.scoring.groups.personalityPreferences.active).toBe(true);
    expect(res.scoring.groups.selectedActivities.active).toBe(true);
  });

  it("removes dominant +3 relationship override so a single relationship click cannot override strong multi-group evidence", () => {
    // Player acts strongly like a music lover across 3 groups, then picks friendship in Scene 7
    let state = withAnswer(initialDream(), "energy", ["คาราโอเกะ", "เต้น"]);
    state = withAnswer(state, "closing", ["ร้องเพลงด้วยกัน", "เต้นเพลงสุดท้าย"]);
    state = withZone(state, "Karaoke", "ร้องเพลงกับเพื่อน");
    state = chooseRelationship(state, "note", "friendship");

    const res = deriveResult(state, 77);
    expect(res.personaCard.personaId).toBe("music");
  });

  it("replaces wildcard max+1 override so a focused multi-zone explorer keeps their dominant persona", () => {
    // Player visits 4 zones but overwhelmingly favors music across answers + energy + zone + encounter
    let state = withZone(initialDream(), "Karaoke", "ร้องเพลงกับเพื่อน");
    state = withZone(state, "Food Zone", "ดูเมนูก่อน");
    state = withZone(state, "Photobooth", "ถ่ายภาพกับเพื่อน");
    state = withZone(state, "Chill Zone", "นั่งพักเงียบ ๆ");
    state = withAnswer(state, "energy", ["คาราโอเกะ", "เต้น"]);
    state = withAnswer(state, "closing", ["ร้องเพลงด้วยกัน"]);
    state = recordEncounter(state, "ไปฟังกับเพื่อน", 5, "song");

    const res = deriveResult(state, 99);
    expect(res.personaCard.personaId).toBe("music");
  });

  it("eliminates static index-0 foodie tie-break bias using independent evidence groups and deterministic seeded tie-break", () => {
    // Exact 2-way tie between foodie (index 0) and music (index 1): same score, groupCount=1, evidence=1
    let state = withZone(initialDream(), "Karaoke", "ร้องเพลงกับเพื่อน");
    state = withZone(state, "Food Zone", "แบ่งขนมกับเพื่อน");

    const winners = new Set<PersonaId | null>();
    for (let seed = 1; seed <= 40; seed++) {
      const r = deriveResult(state, seed);
      winners.add(r.personaCard.personaId);
      // Same seed is always 100% deterministic
      expect(deriveResult(state, seed).personaCard.personaId).toBe(r.personaCard.personaId);
    }
    // Must not always pick index-0 foodie across all 40 seeds!
    expect(winners.has("foodie")).toBe(true);
    expect(winners.has("music")).toBe(true);
  });

  it("recalculates cleanly after answer edits without accumulating duplicate points and resets story on replay", () => {
    let state = withAnswer(initialDream(), "energy", ["คาราโอเกะ"]);
    const before = deriveResult(state, 55).personaCard.personaId;
    expect(before).toBe("music");

    // Edit energy answer from คาราโอเกะ -> นั่งพัก
    const edited = updatePlanningAnswer(state, "energy", ["นั่งพัก"])!;
    expect(deriveResult(edited, 55).personaCard.personaId).toBe("chill");
    // Repeated derivation is pure & idempotent
    expect(deriveResult(edited, 55)).toEqual(deriveResult(edited, 55));

    // Replay resets fictional story actions without mutating planning
    const withStory = withZone(edited, "Game Zone", "ช่วยต่อสะพาน");
    const replayed = startReplay(withStory);
    expect(replayed.story.zoneActions).toEqual({});
    expect(replayed.planning.energy).toEqual(["นั่งพัก"]);
  });

  it("reaches all 12 personas with semantically valid paths", () => {
    const paths: Record<PersonaId, DreamState> = {
      foodie: withZone(recordEncounter(initialDream(), "อาหารก่อนเลย", 2, "entrance"), "Food Zone", "แบ่งขนมกับเพื่อน"),
      music: withAnswer(withZone(initialDream(), "Karaoke", "ร้องเพลงกับเพื่อน"), "energy", ["คาราโอเกะ"]),
      social: withAnswer(recordEncounter(initialDream(), "เพื่อนใหม่", 2, "entrance"), "partner", ["เพื่อนใหม่"]),
      chill: withAnswer(withZone(initialDream(), "Chill Zone", "นั่งพักเงียบ ๆ"), "energy", ["นั่งพัก"]),
      adventure: withAnswer(recordEncounter(initialDream(), "ช่วยดูเส้นทางใหม่", 1, "map"), "partner", ["สุ่มคู่"]),
      creativity: withAnswer(withZone(initialDream(), "Photobooth", "ถ่ายภาพกับเพื่อน"), "closing", ["ถ่ายภาพหมู่"]),
      friendship: withAnswer(withZone(initialDream(), "Chill Zone", "คุยเบา ๆ กับเพื่อน"), "partner", ["เพื่อนเก่า"]),
      romance: chooseRelationship(withAnswer(withZone(initialDream(), "Photobooth", "ชมภาพก่อน"), "partner", ["คนพิเศษในจินตนาการ"]), "pim", "romance"),
      leadership: withAnswer(recordEncounter(initialDream(), "ช่วยทีมต่างสาขา", 6, "team"), "energy", ["ภารกิจร่วมกัน"]),
      sentimental: withAnswer(recordEncounter(initialDream(), "เล่าเรื่องกับเพื่อน", 6, "memory"), "energy", ["วิดีโอความทรงจำ"]),
      competitive: withAnswer(withZone(initialDream(), "Game Zone", "ช่วยต่อสะพาน"), "energy", ["เกมข้ามสาขา", "มินิเกม"]),
      wildcard: [
        ["Karaoke", "ร้องเพลงกับเพื่อน"],
        ["Food Zone", "แบ่งขนมกับเพื่อน"],
        ["Photobooth", "ถ่ายภาพกับเพื่อน"],
        ["Chill Zone", "นั่งพักเงียบ ๆ"],
        ["Game Zone", "ช่วยต่อสะพาน"],
      ].reduce(
        (s, [z, a]) => withZone(s, z, a),
        withAnswer(
          withAnswer(
            recordEncounter(recordEncounter(initialDream(), "อาหารก่อนเลย", 2, "entrance"), "ช่วยต่อสะพาน", 4, "game"),
            "energy",
            ["เกมข้ามสาขา", "คาราโอเกะ", "นั่งพัก"],
          ),
          "closing",
          ["ฉายอวตารรวมในจินตนาการ", "ร้องเพลงด้วยกัน", "พักคุยกัน"],
        ),
      ),
    };

    for (const p of personas) {
      const state=paths[p.id];
      const historical=evaluatePersonalityV23(state,state.story.relationship?.kind??null,123);
      expect(deriveResult(state,123,historical).personaCard.personaId, p.id).toBe(p.id);
    }
  });
});
