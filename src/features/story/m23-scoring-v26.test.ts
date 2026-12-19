import { describe, expect, it } from "vitest";
import {
  activeStoryRelationship,
  behavioralScenarios,
  chooseZoneAction,
  deriveResult,
  initialDream,
  questions,
  recordEncounter,
  recordScenario,
  visitZone,
  zoneActions,
  type BehavioralScenarioId,
  type DreamState,
} from "./dream";
import {
  evaluatePersonalityV25,
  evaluatePersonalityV26,
  personas,
} from "./persona-catalog";
import { validateStory } from "../contracts/story";
import { encodeStory } from "../contracts/story-encoding";

function play(
  energy: string[],
  role: string,
  entrance: string,
  actions: Record<string, string> = {},
  closing: string[] = [],
  scenarios: Partial<Record<BehavioralScenarioId, string>> = {},
): DreamState {
  let s = initialDream();
  s.planning = { energy, table_challenge: role ? [role] : [], closing };
  s.story.zoneActions = actions;
  s.story.visitedZones = Object.keys(actions);
  if (entrance) s.story.encounterChoices[2] = entrance;
  for (const [id, choice] of Object.entries(scenarios) as Array<[BehavioralScenarioId, string]>) {
    s = recordScenario(s, id, choice);
  }
  return s;
}

const friends = "เดินเข้าไปหาแก๊งเพื่อนเก่า";
const stranger = "เข้าไปทำความรู้จักเพื่อนใหม่";
const special = "เดินไปหาคนพิเศษที่อยากเจอ";
const randomJoin = "เดินสุ่มไปแจมสักกลุ่ม";
const chillGreet = "ยิ้มทักทายแล้วขอเดินดูงานก่อน";

describe("M23 — Behavioral Scenarios, Story Contracts, and Scoring V2.6 (RED -> GREEN)", () => {
  it("defines the 3 behavioral scenarios and records valid choices idempotently", () => {
    expect(behavioralScenarios.map((s) => s.id)).toEqual(["solo_friend", "stage_spotlight", "last_15_min"]);
    expect(behavioralScenarios.map((s) => s.scene)).toEqual([3, 5, 8]);
    for (const s of behavioralScenarios) {
      expect(s.choices).toHaveLength(4);
    }

    let state = initialDream();
    const invalid = recordScenario(state, "solo_friend", "ไม่เลือกอะไรเลย");
    expect(invalid).toBe(state);

    state = recordScenario(state, "solo_friend", "เข้าไปชวนคุย");
    expect(state.story.scenarioChoices?.solo_friend).toBe("เข้าไปชวนคุย");
    expect(state.story.moments).toContain("เข้าไปชวนคุย");

    const duplicate = recordScenario(state, "solo_friend", "ยิ้มทักทายแล้วเดินต่อ");
    expect(duplicate).toBe(state);
  });

  it("roundtrips scenario events through validateStory and encodeStory while keeping legacy stories compatible", () => {
    const legacy = initialDream();
    const legacyEncoded = encodeStory(legacy.story, 42);
    expect(validateStory(legacyEncoded, 42)).toEqual(legacy.story);

    let state = recordEncounter(initialDream(), friends, 2, "entrance");
    state = recordScenario(state, "solo_friend", "เข้าไปชวนคุย");
    state = chooseZoneAction(visitZone(state, "Food Zone"), "Food Zone", "แบ่งขนมกับเพื่อน");
    state = recordScenario(state, "stage_spotlight", "เปิดแฟลชมือถือแล้วร้องต่อให้ทั้งห้องร้องตาม");
    state = recordScenario(state, "last_15_min", "แวะไปนั่งแป๊บเดียวขอคุยกับเพื่อนให้หายคิดถึงก่อนกลับ");

    const encoded = encodeStory(state.story, 42);
    expect(validateStory(encoded, 42)).toEqual(state.story);

    expect(() =>
      validateStory({
        events: [
          { type: "scenario", id: "last_15_min", choice: "แวะไปนั่งแป๊บเดียวขอคุยกับเพื่อนให้หายคิดถึงก่อนกลับ" },
          { type: "scenario", id: "solo_friend", choice: "เข้าไปชวนคุย" },
        ],
      }),
    ).toThrow();
  });

  it("uses v2.6 in deriveResult, stays deterministic, ignores non-behavioral fields, and gates romance", () => {
    expect(evaluatePersonalityV26(initialDream(), null, 66).selectedPersonaId).toBeNull();

    const base = play(["คาราโอเกะ", "ชิมอาหาร"], "รีบขึ้นเวทีเลย", stranger, {
      Karaoke: "ร้องเพลงกับเพื่อน",
      "Food Zone": "แบ่งขนมกับเพื่อน",
    }, ["ร้องเพลงด้วยกัน"], {
      solo_friend: "เข้าไปชวนคุย",
      stage_spotlight: "เปิดแฟลชมือถือแล้วร้องต่อให้ทั้งห้องร้องตาม",
      last_15_min: "ไปต่อเลย! คืนแบบนี้ไม่ได้มีบ่อย ๆ พรุ่งนี้ค่อยว่ากัน",
    });

    const result = deriveResult(base, 66);
    expect(result.scoring.scoringVersion).toBe("v2.7");
    expect(evaluatePersonalityV26(base, null, 66)).toEqual(evaluatePersonalityV26(base, null, 66));

    const noisy: DreamState = {
      ...base,
      planning: {
        ...base.planning,
        period: ["หลังสอบ"],
        days: ["เสาร์"],
        venue: ["ห้องจัดเลี้ยงโรงแรม"],
        area: ["กรุงเทพฯ ชั้นใน"],
        transport: ["รถสาธารณะ"],
        transport_needs: ["ใกล้ขนส่งสาธารณะ"],
        theme: ["คืนดาว"],
        dress: ["กาลา"],
        budget_comfort: ["300"],
        budget_max: ["500"],
        attendance: ["น่าจะมา"],
        suggestions: ["ข้อความอิสระ"],
      },
    };
    expect(evaluatePersonalityV26(noisy, null, 66)).toEqual(evaluatePersonalityV26(base, null, 66));

    expect(evaluatePersonalityV26(base, null, 66).personaScores.find((p) => p.id === "romance")?.score).toBe(0);
    expect(evaluatePersonalityV26(play(["นั่งพัก"], "ขอนั่งดูชิล ๆ ดีกว่า", special), null, 66).selectedPersonaId).toBe("chill");

    const romanticBase = play(["นั่งพัก"], "ขอนั่งดูชิล ๆ ดีกว่า", special, {
      "Chill Zone": "นั่งพักเงียบ ๆ",
    });
    expect(evaluatePersonalityV26(romanticBase, "romance", 66).selectedPersonaId).toBe("romance");

    const nonRomantic = play(["นั่งพัก"], "ขอนั่งดูชิล ๆ ดีกว่า", friends);
    expect(evaluatePersonalityV26(nonRomantic, null, 66).personaScores.find((p) => p.id === "romance")?.score).toBe(0);
  });

  it("reaches all 12 personas with representative profiles and flips meaningfully on counterfactual scenarios", () => {
    const fixtures: Record<(typeof personas)[number]["id"], DreamState> = {
      foodie: play(["ชิมอาหาร"], "ขอนั่งดูชิล ๆ ดีกว่า", chillGreet, { "Food Zone": "แบ่งขนมกับเพื่อน" }, [], { solo_friend: "เอาขนมไปฝากแล้วค่อยว่ากัน", stage_spotlight: "อาศัยจังหวะนี้พักหูแล้วแวะเติมของว่างเงียบ ๆ" }),
      music: play(["คาราโอเกะ"], "รีบขึ้นเวทีเลย", randomJoin, { Karaoke: "ร้องเพลงกับเพื่อน" }, ["ร้องเพลงด้วยกัน"], { stage_spotlight: "เปิดแฟลชมือถือแล้วร้องต่อให้ทั้งห้องร้องตาม" }),
      social: play(["พบเพื่อนใหม่"], "ขอเป็นกองเชียร์ตัวตึง", stranger, { Karaoke: "ร้องเพลงกับเพื่อน" }, [], { solo_friend: "เข้าไปชวนคุย" }),
      chill: play(["นั่งพัก"], "ขอนั่งดูชิล ๆ ดีกว่า", chillGreet, { "Chill Zone": "นั่งพักเงียบ ๆ" }, ["พักคุยกัน"], { solo_friend: "ยิ้มทักทายแล้วเดินต่อ" }),
      adventure: play(["เต้น", "ลุ้นรางวัล"], "รีบขึ้นเวทีเลย", randomJoin, { "Dance Floor": "เต้นกับเพื่อน" }, ["เต้นเพลงสุดท้าย"], { last_15_min: "ไปต่อเลย! คืนแบบนี้ไม่ได้มีบ่อย ๆ พรุ่งนี้ค่อยว่ากัน" }),
      creativity: play(["ภาพหมู่"], "ช่วยคิดโชว์ให้ไม่เหมือนใคร", randomJoin, { Photobooth: "ถ่ายภาพกับเพื่อน" }, ["ฉายอวตารรวมในจินตนาการ"], { stage_spotlight: "หยิบมือถือเก็บภาพบรรยากาศไฟมืด ๆ ไว้เป็นตำนาน" }),
      friendship: play(["คุยกับเพื่อน"], "ขอเป็นกองเชียร์ตัวตึง", friends, { "Chill Zone": "คุยเบา ๆ กับเพื่อน" }, [], { last_15_min: "แวะไปนั่งแป๊บเดียวขอคุยกับเพื่อนให้หายคิดถึงก่อนกลับ" }),
      romance: play(["นั่งพัก"], "ขอนั่งดูชิล ๆ ดีกว่า", special, { "Chill Zone": "นั่งพักเงียบ ๆ" }),
      leadership: play(["ภารกิจร่วมกัน"], "รับหน้าที่จัดทีมและแบ่งงาน", friends, { "Game Zone": "ช่วยต่อสะพาน" }, [], { solo_friend: "ชวนเพื่อนในกลุ่มไปด้วยกัน", last_15_min: "ช่วยเช็กทางกลับบ้านให้เพื่อน แล้วค่อยแยกย้ายอย่างปลอดภัย" }),
      sentimental: play(["วิดีโอความทรงจำ"], "ขอนั่งดูชิล ๆ ดีกว่า", friends, { Photobooth: "ชมภาพก่อน" }, ["ถ่ายภาพหมู่"], { last_15_min: "ยิ้มปฏิเสธนุ่ม ๆ แล้วกลับไปพักเก็บความทรงจำดี ๆ ของคืนนี้" }),
      competitive: play(["เกมข้ามสาขา"], "ขอวางแผนเอาชนะก่อน", randomJoin, { "Game Zone": "ช่วยต่อสะพาน" }, [], { stage_spotlight: "ท้าโต๊ะข้าง ๆ แข่งเปิดแฟลชและร้องประสานเสียงดูว่าโต๊ะไหนดังกว่า" }),
      wildcard: play(["คาราโอเกะ", "เกมข้ามสาขา", "ภาพหมู่"], "ช่วยคิดโชว์ให้ไม่เหมือนใคร", stranger, {
        Photobooth: "ชมภาพก่อน",
        "Food Zone": "ดูเมนูก่อน",
        Karaoke: "นั่งฟังเพลง",
        "Chill Zone": "นั่งพักเงียบ ๆ",
      }, ["เต้นเพลงสุดท้าย"], {
        solo_friend: "ยิ้มทักทายแล้วเดินต่อ",
        stage_spotlight: "ท้าโต๊ะข้าง ๆ แข่งเปิดแฟลชและร้องประสานเสียงดูว่าโต๊ะไหนดังกว่า",
        last_15_min: "ช่วยเช็กทางกลับบ้านให้เพื่อน แล้วค่อยแยกย้ายอย่างปลอดภัย",
      }),
    };

    for (const { id } of personas) {
      const st = fixtures[id];
      const res = evaluatePersonalityV26(st, id === "romance" ? "romance" : null, 66);
      expect(res.selectedPersonaId, `fixture ${id}`).toBe(id);
    }

    const baseAdventure = play(["เต้น"], "ขอวางแผนเอาชนะก่อน", chillGreet, {}, [], {
      solo_friend: "เข้าไปชวนคุย",
      stage_spotlight: "เปิดแฟลชมือถือแล้วร้องต่อให้ทั้งห้องร้องตาม",
      last_15_min: "ไปต่อเลย! คืนแบบนี้ไม่ได้มีบ่อย ๆ พรุ่งนี้ค่อยว่ากัน",
    });
    const flippedSentimental = play(["เต้น"], "ขอวางแผนเอาชนะก่อน", chillGreet, {}, [], {
      solo_friend: "ยิ้มทักทายแล้วเดินต่อ",
      stage_spotlight: "หยิบมือถือเก็บภาพบรรยากาศไฟมืด ๆ ไว้เป็นตำนาน",
      last_15_min: "ยิ้มปฏิเสธนุ่ม ๆ แล้วกลับไปพักเก็บความทรงจำดี ๆ ของคืนนี้",
    });
    expect(evaluatePersonalityV26(baseAdventure, null, 66).selectedPersonaId).not.toBe(
      evaluatePersonalityV26(flippedSentimental, null, 66).selectedPersonaId,
    );
  });

  it("keeps all 12 personas reachable and avoids single-persona dominance across 12,000 synthetic playthroughs while leaving v2.5 untouched", () => {
    const counts = Object.fromEntries(personas.map((p) => [p.id, 0])) as Record<string, number>;
    const energyPool = questions.find((q) => q.id === "energy")!.options!;
    const rolePool = questions.find((q) => q.id === "table_challenge")!.options!;
    const closingPool = questions.find((q) => q.id === "closing")!.options!;
    const entrancePool = [friends, stranger, special, randomJoin, chillGreet];
    const zoneList = Object.keys(zoneActions);
    const s1 = behavioralScenarios[0].choices;
    const s2 = behavioralScenarios[1].choices;
    const s3 = behavioralScenarios[2].choices;

    let rng = 20260405;
    const nextInt = (max: number) => {
      rng = (1664525 * rng + 1013904223) >>> 0;
      return (rng >>> 16) % max;
    };

    const total = 12_000;
    for (let i = 0; i < total; i++) {
      const energyCount = 1 + nextInt(3);
      const energy: string[] = [];
      while (energy.length < energyCount) {
        const pick = energyPool[nextInt(energyPool.length)];
        if (pick === "นั่งพัก") {
          if (energy.length === 0) {
            energy.push(pick);
            break;
          }
          continue;
        }
        if (!energy.includes(pick)) energy.push(pick);
      }
      const role = rolePool[nextInt(rolePool.length)];
      const entrance = entrancePool[nextInt(entrancePool.length)];
      const visitedCount = nextInt(4);
      const actions: Record<string, string> = {};
      for (let z = 0; z < visitedCount; z++) {
        const zone = zoneList[nextInt(zoneList.length)];
        const opts = zoneActions[zone];
        actions[zone] = opts[nextInt(opts.length)];
      }
      const closing = [closingPool[nextInt(closingPool.length)]];
      const state = play(energy, role, entrance, actions, closing, {
        solo_friend: s1[nextInt(s1.length)],
        stage_spotlight: s2[nextInt(s2.length)],
        last_15_min: s3[nextInt(s3.length)],
      });
      if (visitedCount > 0 && nextInt(10) === 0) {
        const firstZone = Object.keys(actions)[0];
        const friendMap: Record<string, "pim" | "khao" | "note" | "ton" | "mek" | "prae"> = {
          Photobooth: "pim",
          "Food Zone": "khao",
          Karaoke: "note",
          "Game Zone": "ton",
          "Chill Zone": "mek",
          "Dance Floor": "prae",
        };
        state.story.relationship = { friendId: friendMap[firstZone], kind: "romance" };
      }

      const rel = activeStoryRelationship(state)?.kind ?? null;
      const r26 = evaluatePersonalityV26(state, rel, i);
      if (r26.selectedPersonaId) counts[r26.selectedPersonaId] += 1;
    }

    for (const { id } of personas) {
      expect(counts[id], `count for ${id}`).toBeGreaterThan(0);
      expect(counts[id] / total, `share for ${id}`).toBeLessThan(0.35);
    }

    const sample = play(["ชิมอาหาร"], "รีบขึ้นเวทีเลย", friends);
    expect(evaluatePersonalityV25(sample, null, 66).scoringVersion).toBe("v2.5");
  });
});
