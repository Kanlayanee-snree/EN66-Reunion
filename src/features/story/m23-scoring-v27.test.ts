import { describe, expect, it } from "vitest";
import {
  activeStoryRelationship,
  behavioralScenarios,
  deriveResult,
  initialDream,
  questions,
  recordScenario,
  zoneActions,
  type BehavioralScenarioId,
  type DreamState,
} from "./dream";
import {
  evaluatePersonalityV26,
  evaluatePersonalityV27,
  personas,
} from "./persona-catalog";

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

describe("M23.4 — Updated 12 Personas & Scoring V2.7 Alignment", () => {
  it("uses v2.7 in deriveResult, aligns อินเวอร์เตอร์/เอ็กโทรแว้ด/ตากล้องไม่ยอมกิน, gates romance, and stays deterministic", () => {
    expect(evaluatePersonalityV27(initialDream(), null, 66).selectedPersonaId).toBeNull();

    const inverter = play(["นั่งพัก"], "ขอนั่งดูชิล ๆ ดีกว่า", chillGreet, {
      "Chill Zone": "คุยเบา ๆ กับเพื่อน",
    }, ["พักคุยกัน"], {
      solo_friend: "ยิ้มทักทายแล้วเดินต่อ",
    });
    const inverterResult = deriveResult(inverter, 66);
    expect(inverterResult.scoring.scoringVersion).toBe("v2.7");
    expect(inverterResult.personaCard.personaId).toBe("chill");
    expect(inverterResult.personaCard.persona).toBe("อินเวอร์เตอร์");

    const extrovert = play(["พบเพื่อนใหม่"], "ขอเป็นกองเชียร์ตัวตึง", randomJoin, {
      "Game Zone": "เชียร์ทีม",
    }, [], {
      solo_friend: "เข้าไปชวนคุย",
    });
    expect(deriveResult(extrovert, 66).personaCard.personaId).toBe("social");
    expect(deriveResult(extrovert, 66).personaCard.persona).toBe("เอ็กโทรแว้ด");

    const photographer = play(["ภาพหมู่"], "ช่วยคิดโชว์ให้ไม่เหมือนใคร", chillGreet, {
      Photobooth: "ถ่ายภาพกับเพื่อน",
    }, ["ฉายอวตารรวมในจินตนาการ"], {
      stage_spotlight: "หยิบมือถือเก็บภาพบรรยากาศไฟมืด ๆ ไว้เป็นตำนาน",
    });
    expect(deriveResult(photographer, 66).personaCard.personaId).toBe("creativity");
    expect(deriveResult(photographer, 66).personaCard.persona).toBe("ตากล้องไม่ยอมกิน");

    // Non-scoring fields must not alter V2.7 results
    const noisy: DreamState = {
      ...inverter,
      planning: {
        ...inverter.planning,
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
        attendance: ["ไปแน่นอน"],
        suggestions: ["ข้อความอิสระ"],
      },
    };
    expect(evaluatePersonalityV27(noisy, null, 66)).toEqual(evaluatePersonalityV27(inverter, null, 66));

    // Romance stays gated behind explicit romance consent
    expect(evaluatePersonalityV27(play(["นั่งพัก"], "ขอนั่งดูชิล ๆ ดีกว่า", special), null, 66).selectedPersonaId).toBe("chill");
    const romanticBase = play(["นั่งพัก"], "ขอนั่งดูชิล ๆ ดีกว่า", special, {
      "Chill Zone": "นั่งพักเงียบ ๆ",
    });
    expect(evaluatePersonalityV27(romanticBase, "romance", 66).selectedPersonaId).toBe("romance");
    expect(deriveResult(romanticBase, 66).personaCard.persona).not.toBe("เซ็นเซอร์จับใจสั่น");
  });

  it("reaches all 12 personas with representative fixtures under V2.7", () => {
    const fixtures: Record<(typeof personas)[number]["id"], DreamState> = {
      foodie: play(["ชิมอาหาร"], "ขอนั่งดูชิล ๆ ดีกว่า", chillGreet, { "Food Zone": "แบ่งขนมกับเพื่อน" }, [], { solo_friend: "เอาขนมไปฝากแล้วค่อยว่ากัน", stage_spotlight: "อาศัยจังหวะนี้พักหูแล้วแวะเติมของว่างเงียบ ๆ" }),
      music: play(["คาราโอเกะ"], "รีบขึ้นเวทีเลย", stranger, { Karaoke: "ร้องเพลงกับเพื่อน" }, ["ร้องเพลงด้วยกัน"], { stage_spotlight: "เปิดแฟลชมือถือแล้วร้องต่อให้ทั้งห้องร้องตาม" }),
      social: play(["พบเพื่อนใหม่"], "ขอเป็นกองเชียร์ตัวตึง", stranger, { "Game Zone": "เชียร์ทีม" }, [], { solo_friend: "เข้าไปชวนคุย" }),
      chill: play(["นั่งพัก"], "ขอนั่งดูชิล ๆ ดีกว่า", chillGreet, { "Chill Zone": "คุยเบา ๆ กับเพื่อน" }, ["พักคุยกัน"], { solo_friend: "ยิ้มทักทายแล้วเดินต่อ" }),
      adventure: play(["เต้น", "ลุ้นรางวัล"], "รีบขึ้นเวทีเลย", randomJoin, { "Dance Floor": "เต้นกับเพื่อน" }, ["เต้นเพลงสุดท้าย"], { last_15_min: "ไปต่อเลย! คืนแบบนี้ไม่ได้มีบ่อย ๆ พรุ่งนี้ค่อยว่ากัน" }),
      creativity: play(["ภาพหมู่"], "ช่วยคิดโชว์ให้ไม่เหมือนใคร", chillGreet, { Photobooth: "ถ่ายภาพกับเพื่อน" }, ["ฉายอวตารรวมในจินตนาการ"], { stage_spotlight: "หยิบมือถือเก็บภาพบรรยากาศไฟมืด ๆ ไว้เป็นตำนาน" }),
      friendship: play(["คุยกับเพื่อน"], "ขอเป็นกองเชียร์ตัวตึง", friends, {}, [], { solo_friend: "ชวนเพื่อนในกลุ่มไปด้วยกัน", last_15_min: "แวะไปนั่งแป๊บเดียวขอคุยกับเพื่อนให้หายคิดถึงก่อนกลับ" }),
      romance: play(["นั่งพัก"], "ขอนั่งดูชิล ๆ ดีกว่า", special, { "Chill Zone": "นั่งพักเงียบ ๆ" }),
      leadership: play(["ภารกิจร่วมกัน"], "รับหน้าที่จัดทีมและแบ่งงาน", friends, { "Game Zone": "ช่วยต่อสะพาน" }, [], { last_15_min: "ช่วยเช็กทางกลับบ้านให้เพื่อน แล้วค่อยแยกย้ายอย่างปลอดภัย" }),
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
      const res = evaluatePersonalityV27(st, id === "romance" ? "romance" : null, 66);
      expect(res.selectedPersonaId, `fixture ${id}`).toBe(id);
    }
  });

  it("keeps all 12 personas reachable and balanced across 12,000 synthetic playthroughs while leaving v2.6 untouched", () => {
    const counts = Object.fromEntries(personas.map((p) => [p.id, 0])) as Record<string, number>;
    const energyPool = questions.find((q) => q.id === "energy")!.options!;
    const rolePool = questions.find((q) => q.id === "table_challenge")!.options!;
    const closingPool = questions.find((q) => q.id === "closing")!.options!;
    const entrancePool = [friends, stranger, special, randomJoin, chillGreet];
    const zoneList = Object.keys(zoneActions);
    const s1 = behavioralScenarios[0].choices;
    const s2 = behavioralScenarios[1].choices;
    const s3 = behavioralScenarios[2].choices;

    let rng = 20260406;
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
      const r27 = evaluatePersonalityV27(state, rel, i);
      if (r27.selectedPersonaId) counts[r27.selectedPersonaId] += 1;
    }

    for (const { id } of personas) {
      expect(counts[id], `count for ${id}`).toBeGreaterThan(0);
      expect(counts[id] / total, `share for ${id}`).toBeLessThan(0.35);
    }

    const sample = play(["ชิมอาหาร"], "รีบขึ้นเวทีเลย", friends);
    expect(evaluatePersonalityV26(sample, null, 66).scoringVersion).toBe("v2.6");
  });
});
