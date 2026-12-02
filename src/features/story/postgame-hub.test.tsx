import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PostgameHub } from "./postgame-hub";
import { initialDream } from "./dream";
import { initialSession } from "./session";
import { initialAvatar } from "../avatar/config";

describe("post-game hub",()=>{
  it("offers in-session memories, exploration, preferences and replay",()=>{
    const html=renderToStaticMarkup(<PostgameHub data={initialDream()} session={initialSession()} onSessionChange={()=>{}} avatar={initialAvatar} name="ตัวอย่าง" onSave={()=>{}} onReplay={()=>{}} onAvatarChange={()=>{}} roam={initialDream()} onRoamChange={()=>{}} />);
    expect(html).toContain("จบเรื่องราวฉบับทดลอง");
    expect(html).not.toContain("PHASE 3 COMPLETE");
    expect(html).toContain("ดูโปสเตอร์ของคุณ");
    expect(html).toContain("Memory Book");
    expect(html).toContain("ย้อนดูช่วงเวลาที่พบกัน");
    expect(html).toContain("hub-menu-card");
    expect(html).toContain("ปรับอวตาร");
    expect(html).toContain("สำรวจงานอย่างอิสระ");
    expect(html).toContain("แก้ไขความเห็นเกี่ยวกับงาน");
    expect(html).toContain("เล่นเรื่องนี้ใหม่");
    expect(html).toContain("หายเมื่อรีเฟรช");
  });
});
