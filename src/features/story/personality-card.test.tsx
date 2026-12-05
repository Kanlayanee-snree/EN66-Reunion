import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PersonalityCard } from "./personality-card";
import { initialAvatar } from "../avatar/config";
import { chooseZoneAction, deriveResult, initialDream, visitZone } from "./dream";

describe("fictional personality card",()=>{
  it("shows the matching mascot, description, and only evidence-backed secondary personas",()=>{
    let state=chooseZoneAction(visitZone(initialDream(),"Food Zone"),"Food Zone","ดูเมนูก่อน");
    state=chooseZoneAction(visitZone(state,"Karaoke"),"Karaoke","นั่งฟังเพลง");
    const result=deriveResult(state);
    const html=renderToStaticMarkup(<PersonalityCard name="ตัวอย่าง" avatar={initialAvatar} card={result.personaCard} moments={result.nightRecap.moments} />);
    expect(html).toContain("ภาพ หนูกินงบ");expect(html).toContain("แมวคอแตก");
    expect(html).toContain('data-persona-focus="hero"');
    expect(html).toContain("นั่งฟังเพลง");expect(html).not.toContain("ต่ายแอบใจเต้น");
  });
  it("shows a neutral fallback and avoids private planning fields",()=>{
    const state={...initialDream(),planning:{budget_max:["701–1,000 บาท"],attendance:["ไม่น่ามา"]}};
    const result=deriveResult(state);
    const html=renderToStaticMarkup(<PersonalityCard name="ตัวอย่าง" avatar={initialAvatar} card={result.personaCard} moments={result.nightRecap.moments} />);
    expect(html).toContain("คืนในแบบของคุณ");
    expect(html).toContain("ไม่ใช่แบบทดสอบทางจิตวิทยา");
    expect(html).not.toContain("701–1,000 บาท");
    expect(html).not.toContain("ไม่น่ามา");
  });
});
