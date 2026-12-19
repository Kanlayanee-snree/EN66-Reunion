import { describe, expect, it } from "vitest";
import { chooseEncounters, chooseRelationship, chooseZoneAction, deriveResult, initialDream, recordEncounter, shouldOfferEncounter, startReplay, visitZone, type DreamState } from "./dream";
import { evaluatePersonalityV23 } from "./persona-scoring-v2";
import { collectRun, initialSession } from "./session";

const action=(state:DreamState,zone:string,choice:string)=>chooseZoneAction(visitZone(state,zone),zone,choice);
const encounter=(choice:string,scene:number,id?:string)=>recordEncounter(initialDream(),choice,scene,id);
describe("twelve fictional personas",()=>{
  it("reaches each approved persona with playable actions and explicit opt-in",()=>{
    const cases:Record<string,DreamState>={
      foodie:encounter("อาหารก่อนเลย",2), music:action(initialDream(),"Karaoke","นั่งฟังเพลง"),
      social:encounter("ชวนเพื่อนนั่งด้วย",1), chill:action(initialDream(),"Chill Zone","นั่งพักเงียบ ๆ"),
      adventure:encounter("สำรวจต่อ",4), creativity:action(initialDream(),"Photobooth","ถ่ายภาพกับเพื่อน"),
      friendship:chooseRelationship(action(initialDream(),"Chill Zone","คุยเบา ๆ กับเพื่อน"),"mek","friendship"),
      romance:chooseRelationship(recordEncounter(action(initialDream(),"Photobooth","ชมภาพก่อน"),"คนที่เคยแอบชอบในจินตนาการ",2,"entrance"),"pim","romance"),
      leadership:encounter("ช่วยทีมต่างสาขา",6,"team"), sentimental:encounter("เล่าเรื่องกับเพื่อน",6,"memory"),
      competitive:action(initialDream(),"Game Zone","ช่วยต่อสะพาน"),
      wildcard: (
        [
          ["Karaoke", "ร้องเพลงกับเพื่อน"],
          ["Food Zone", "แบ่งขนมกับเพื่อน"],
          ["Photobooth", "ถ่ายภาพกับเพื่อน"],
          ["Chill Zone", "นั่งพักเงียบ ๆ"],
          ["Game Zone", "ช่วยต่อสะพาน"],
        ] as const
      ).reduce<DreamState>(
        (s, [zone, choice]) => action(s, zone, choice),
        {
          ...recordEncounter(recordEncounter(initialDream(), "อาหารก่อนเลย", 2, "entrance"), "ช่วยต่อสะพาน", 4, "game"),
          planning: {
            closing: ["ฉายอวตารรวมในจินตนาการ", "ร้องเพลงด้วยกัน", "พักคุยกัน"],
          },
        },
      ),
    };
    for(const [id,state] of Object.entries(cases)) {
      // Keep the original spread fixture pinned to its historical scoring rules.
      const saved = evaluatePersonalityV23(state,state.story.relationship?.kind??null,123);
      expect(deriveResult(state,123,saved).personaCard.personaId,id).toBe(id);
    }
  });
  it("does not infer romance, wildcard, or unsupported results without evidence",()=>{
    const empty=deriveResult(initialDream()).personaCard;
    expect(empty.personaId).toBeNull();expect(empty.secondaryPersonas).toEqual([]);
    const quiet=action(initialDream(),"Chill Zone","นั่งพักเงียบ ๆ");
    expect(deriveResult(quiet).personaCard.personaId).toBe("chill");
    expect(deriveResult(quiet).personaCard.personaScores.find(item=>item.id==="romance")?.score).toBe(0);
    expect(deriveResult(quiet).personaCard.personaScores.find(item=>item.id==="wildcard")?.score).toBe(0);
  });
  it("is deterministic, independent of logistical/financial planning, and collects completed personas only once",()=>{
    const state=action(initialDream(),"Karaoke","นั่งฟังเพลง");
    const privateState={...state,planning:{studentId:["0012"],major:["private"],budget:["999"],diet:["private"],transport:["private"],attendance:["private"]}};
    expect(deriveResult(privateState).personaCard).toEqual(deriveResult(state).personaCard);
    const session=collectRun(initialSession(),state,1);
    expect(session.personas).toEqual(["music"]);
    expect(collectRun(session,state,2).personas).toEqual(["music"]);
    expect(collectRun(session,startReplay(state),2).personas).toEqual(["music"]);
  });
  it("breaks ties deterministically with seed and only shows secondary personas supported by choices",()=>{
    let state=action(initialDream(),"Karaoke","ร้องเพลงกับเพื่อน");
    state=action(state,"Food Zone","แบ่งขนมกับเพื่อน");
    const result=deriveResult(state, 42).personaCard;
    expect(["foodie","music"]).toContain(result.personaId);
    expect(result.secondaryPersonas.length).toBeGreaterThanOrEqual(1);
    expect(result.secondaryPersonas.every(item=>item.evidence.length>0)).toBe(true);
    state=action(state,"Photobooth","ถ่ายภาพกับเพื่อน");
    expect(deriveResult(state, 42).personaCard.personaId).not.toBe("wildcard");
    expect(deriveResult(state, 42).personaCard.secondaryPersonas).toHaveLength(2);
  });
  it("clears opt-in romance when its source interaction is edited",()=>{
    const state=chooseRelationship(action(initialDream(),"Food Zone","ดูเมนูก่อน"),"khao","romance");
    expect(deriveResult(state).personaCard.personaId).toBe("romance");
    const revised=chooseZoneAction(state,"Food Zone","แบ่งขนมกับเพื่อน");
    expect(deriveResult(revised).personaCard.personaScores.find(item=>item.id === "romance")?.score).toBe(0);
    expect(deriveResult(startReplay(state)).personaCard.personaId).toBeNull();
  });
  it("can offer the encounter-based persona examples on a normal seeded path",()=>{
    for(const id of ["shuttle","quiet","team","memory"]) {
      expect(Array.from({length:512},(_,seed)=>seed).some(seed=>chooseEncounters(seed,initialDream()).some(item=>item.id===id && shouldOfferEncounter(seed,item.scene))),id).toBe(true);
    }
  });
});
