import { describe, expect, it } from "vitest";
import { questions, encounters } from "./dream";
import { questionDialogue, responseDialogue, encounterReply, zoneActionReply, sceneIntroductions } from "./story-dialogue";

describe("scene conversation", () => {
  it("keeps all ten scene introductions in the story model with the fixed schedule and dream reveal", () => {
    expect(sceneIntroductions).toHaveLength(10);
    expect(sceneIntroductions[0]).toContain("ปฏิทิน");
    expect(sceneIntroductions[1]).toContain("18:00");
    expect(sceneIntroductions[1]).toContain("22:00");
    expect(sceneIntroductions[5]).toContain("ไฟดับ");
    expect(sceneIntroductions[7]).toContain("เหรัญญิก");
    expect(sceneIntroductions[9]).toContain("จำลอง");
  });
  it("has a conversational lead-in for every planning question", () => {
    for (const question of questions) expect(questionDialogue[question.id], question.id).toBeTruthy();
  });
  it("reacts to fictional choices without echoing financial or dietary details", () => {
    expect(responseDialogue("food",["ของหวาน"])).toContain("ของหวาน");
    expect(responseDialogue("budget_max",["300"])).not.toContain("300");
    expect(responseDialogue("diet",["ฮาลาล"])).not.toContain("ฮาลาล");
    expect(responseDialogue("period",["หลังสอบ"])).not.toEqual(responseDialogue("venue",["ร้านอาหารเหมาทั้งร้าน"]));
  });
  it("responds respectfully to quiet and social encounter choices", () => {
    expect(encounterReply("ขอพักเงียบ ๆ ก่อน")).toContain("พัก");
    expect(encounterReply("ชวนมานั่งด้วยกัน")).not.toEqual(encounterReply("ขอพักเงียบ ๆ ก่อน"));
  });
  it("keeps encounter replies relevant to the fictional situation", () => {
    expect(encounterReply("ช่วยดูเส้นทางใหม่","map")).toContain("หมุด");
    expect(encounterReply("เลือกที่นั่งเงียบ ๆ","shuttle")).toContain("ที่นั่ง");
    expect(encounterReply("ช่วยทีมต่างสาขา","team")).toContain("แบบร่าง");
    expect(encounterReply("นั่งดูเงียบ ๆ","memory")).toContain("ภาพ");
  });
  it("keeps quiet alternatives relevant to the visited zone", () => {
    expect(zoneActionReply("Photobooth","ชมภาพก่อน")).toContain("ภาพ");
    expect(zoneActionReply("Photobooth","ชมภาพก่อน")).not.toContain("มุมพัก");
    expect(zoneActionReply("Karaoke","นั่งฟังเพลง")).toContain("เพลง");
  });
});

it("responds distinctly to each relationship mission choice",()=>{
  expect(encounterReply("ช่วยจัดดาวด้วยกัน","romance_mission")).not.toEqual(encounterReply("คุยกันระหว่างช่วยทีม","romance_mission"));
  expect(encounterReply("ช่วยประกอบด้วยกัน","friend_mission")).not.toEqual(encounterReply("ช่วยอ่านแบบให้เพื่อน","friend_mission"));
});

it("provides a specific distinct reaction to every catalog choice",()=>{
  for (const encounter of encounters) {
    const replies=encounter.choices.map(choice=>encounterReply(choice,encounter.id));
    expect(new Set(replies).size,encounter.id).toBe(encounter.choices.length);
  }
});

it("responds distinctly to each fictional entrance greeting",()=>{
  const greetings=["โบกมือทักทาย","เดินเข้าไปคุย","ยิ้มให้จากตรงนี้"];
  expect(new Set(greetings.map(choice=>encounterReply(choice,"entrance"))).size).toBe(3);
});
