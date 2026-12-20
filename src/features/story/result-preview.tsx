"use client";

import { useState } from "react";
import { initialAvatar, type AvatarConfig } from "../avatar/config";
import { initialDream, type DreamState } from "./dream";
import { PostgameHub } from "./postgame-hub";
import { initialSession, collectRun, type AdventureSession } from "./session";
import "../shared/en66-theme.css";
import "./dream.css";

function createSampleDream(): DreamState {
  const base = initialDream();
  return {
    ...base,
    planning: {
      venue: ["ห้องจัดเลี้ยงโรงแรม"],
      theme: ["คืนดาว"],
      dress: ["สมาร์ตแคชชวล"],
      food: ["บุฟเฟต์"],
      drinks: ["ม็อกเทล"],
      energy: ["คาราโอเกะ", "เกมข้ามสาขา"],
      table_challenge: ["รับหน้าที่จัดทีมและแบ่งงาน"],
      solo_friend: ["เข้าไปชวนคุย"],
      stage_spotlight: ["ขึ้นไปเลย ไหน ๆ ก็ไหน ๆ"],
      last_15_min: ["รวมตัวเพื่อนถ่ายรูป"],
      attendance: ["ไปแน่นอน"],
    },
    story: {
      ...base.story,
      visitedZones: ["Photobooth", "Game Zone"],
      zoneActions: {
        Photobooth: "ถ่ายภาพกับเพื่อน",
        "Game Zone": "ช่วยต่อสะพาน",
      },
      moments: ["รับหน้าที่จัดทีมและแบ่งงาน", "รวมตัวเพื่อนถ่ายรูป"],
    },
  };
}

/**
 * Local dev preview route (`/result-preview`) for inspecting the final summary screen
 * and ENGR66 Oracle Booth directly without playing through every scene.
 */
export function ResultPreview() {
  const [data, setData] = useState<DreamState>(createSampleDream);
  const [roam, setRoam] = useState<DreamState>(initialDream);
  const [avatar, setAvatar] = useState<AvatarConfig>(initialAvatar);
  const [session, setSession] = useState<AdventureSession>(() =>
    collectRun(initialSession(), createSampleDream(), 66),
  );

  function handleReplay() {
    const fresh = createSampleDream();
    setData(fresh);
    setRoam(initialDream());
    setSession((prev) => collectRun(prev, fresh, prev.runs.length + 67));
  }

  return (
    <main className="dream-screen dream-scene-8">
      <header className="dream-header">
        <span>ENGR66 · RESULT PREVIEW (DEV)</span>
        <a
          href="#en66-oracle-section"
          style={{ color: "#f4ca83", textDecoration: "underline", fontSize: "0.88rem" }}
        >
          ข้ามไปดูซุ้มไพ่ ↓
        </a>
      </header>
      <section className="dream-card">
        <PostgameHub
          data={data}
          session={session}
          onSessionChange={setSession}
          name="นนท์ (ตัวอย่าง)"
          avatar={avatar}
          onSave={setData}
          onReplay={handleReplay}
          onAvatarChange={setAvatar}
          roam={roam}
          onRoamChange={setRoam}
        />
      </section>
    </main>
  );
}
