import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PersonalityCard } from "./personality-card";
import { initialAvatar } from "../avatar/config";
import { chooseZoneAction, deriveResult, initialDream, visitZone } from "./dream";

describe("fictional personality card",()=>{
  it("shows the matching mascot, description, and only evidence-backed secondary personas",()=>{
    let state=chooseZoneAction(visitZone(initialDream(),"Food Zone"),"Food Zone","แบ่งขนมกับเพื่อน");
    state=chooseZoneAction(visitZone(state,"Karaoke"),"Karaoke","ร้องเพลงกับเพื่อน");
    const result=deriveResult(state, 1);
    const html=renderToStaticMarkup(<PersonalityCard name="ตัวอย่าง" avatar={initialAvatar} card={result.personaCard} moments={result.nightRecap.moments} />).replace(/<wbr\/>/g, "");
    expect(html).toMatch(/ภาพ (วิศวกรสายตัก|นักร้องเดซิเบลแตก)/);
    expect(html).toContain("วิศวกรสายตัก");expect(html).toContain("นักร้องเดซิเบลแตก");
    expect(html).toContain('data-persona-focus="hero"');
    expect(html).toContain('data-deep-analysis="true"');
    expect(html).not.toContain("ดูที่มาจากการเลือกของคุณ");
    expect(html).not.toContain("ร้องเพลงกับเพื่อน");expect(html).not.toContain("เซ็นเซอร์จับใจสั่น");
  });
  it("shows a neutral fallback and avoids private planning fields",()=>{
    const state={...initialDream(),planning:{budget_max:["701–1,000 บาท"],attendance:["ไม่น่ามา"]}};
    const result=deriveResult(state);
    const html=renderToStaticMarkup(<PersonalityCard name="ตัวอย่าง" avatar={initialAvatar} card={result.personaCard} moments={result.nightRecap.moments} />).replace(/<wbr\/>/g, "");
    expect(html).toContain("คืนในแบบของคุณ");
    expect(html).toContain("ไม่ใช่แบบทดสอบทางจิตวิทยา");
    expect(html).not.toContain("701–1,000 บาท");
    expect(html).not.toContain("ไม่น่ามา");
  });
});
