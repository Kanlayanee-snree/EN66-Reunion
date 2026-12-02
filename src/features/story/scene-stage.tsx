import type { ReactNode } from "react";
import { AvatarRenderer, type BearPose } from "../avatar/avatar-renderer";
import type { AvatarConfig } from "../avatar/config";
import { sceneClock } from "./dream";
import { NpcSprite, type NpcId, type NpcMood } from "./npc-sprites";
import { ThemeStageOverlay } from "./theme-stage";

export type SceneVisualState = {
  theme?: string;
  venue?: string;
  area?: string;
  transport?: string;
  food?: readonly string[];
  drinks?: readonly string[];
  genres?: readonly string[];
  performance?: string;
  energy?: readonly string[];
  visitedZones?: readonly string[];
  endingTitle?: string;
};

/** Composition describes the environment, not story state or a planning answer. */
const compositions = [
  { id: "bedroom", theme: "bedroom-desk", label: "ห้องนอน", actor: false },
  { id: "journey", theme: "shuttle-window", label: "การเดินทาง", actor: false },
  { id: "entrance", theme: "grand-entrance", label: "ทางเข้างาน", actor: true },
  { id: "dining", theme: "banquet-hall", label: "โต๊ะอาหาร", actor: true },
  { id: "exploration", theme: "festival-hall", label: "สำรวจงาน", actor: true },
  { id: "concert", theme: "concert-stage", label: "เวทีคอนเสิร์ต", actor: false },
  { id: "activities", theme: "craft-lounge", label: "ภารกิจร่วมกัน", actor: true },
  { id: "treasurer", theme: "treasurer-desk", label: "โต๊ะเหรัญญิก", actor: false },
  { id: "farewell", theme: "twilight-farewell", label: "ช่วงเวลาอำลา", actor: true },
  { id: "reveal", theme: "poster-epilogue", label: "กลับสู่ห้องนอน", actor: false },
] as const;

export function sceneTheme(scene: number) {
  return (compositions[scene] ?? compositions[0]).theme;
}

function ForegroundOcclusion({ compositionId }: { compositionId: (typeof compositions)[number]["id"] }) {
  if (compositionId === "entrance") {
    return (
      <svg className="scene-fg-svg" viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden="true">
        <circle cx="88" cy="36" r="14" fill="#f4ca83" opacity=".22" />
        <circle cx="1112" cy="40" r="16" fill="#f4ca83" opacity=".22" />
        <polygon points="154,28 158,36 167,37 160,42 162,51 154,46 146,51 148,42 141,37 150,36" fill="#f4ca83" opacity=".55" />
        <polygon points="1048,32 1052,40 1061,41 1054,46 1056,55 1048,50 1040,55 1042,46 1035,41 1044,40" fill="#f4ca83" opacity=".55" />
      </svg>
    );
  }
  if (compositionId === "dining") {
    return (
      <svg className="scene-fg-svg" viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden="true">
        <circle cx="1120" cy="340" r="22" fill="#f4ca83" opacity=".16" />
        <circle cx="1095" cy="365" r="10" fill="#fff0d9" opacity=".28" />
        <polygon points="1136,42 1140,50 1149,51 1142,56 1144,65 1136,60 1128,65 1130,56 1123,51 1132,50" fill="#f4ca83" opacity=".5" />
      </svg>
    );
  }
  if (compositionId === "exploration") {
    return (
      <svg className="scene-fg-svg" viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden="true">
        <polygon points="74,36 78,44 87,45 80,50 82,59 74,54 66,59 68,50 61,45 70,44" fill="#f4ca83" opacity=".52" />
        <polygon points="1124,40 1128,48 1137,49 1130,54 1132,63 1124,58 1116,63 1118,54 1111,49 1120,48" fill="#f4ca83" opacity=".52" />
      </svg>
    );
  }
  if (compositionId === "activities") {
    return (
      <svg className="scene-fg-svg" viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden="true">
        <polygon points="290,374 295,383 305,384 297,390 300,399 290,393 280,399 283,390 275,384 285,383" fill="#f4ca83" opacity=".6" />
        <polygon points="910,376 914,384 923,385 916,390 918,398 910,393 902,398 904,390 897,385 906,384" fill="#f4ca83" opacity=".5" />
      </svg>
    );
  }
  if (compositionId === "farewell") {
    return (
      <svg className="scene-fg-svg" viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden="true">
        <polygon points="180,374 185,384 196,385 187,391 190,401 180,395 170,401 173,391 164,385 175,384" fill="#f4ca83" opacity=".62" />
        <polygon points="945,368 950,377 960,378 952,384 954,394 945,388 936,394 938,384 930,378 940,377" fill="#f4ca83" opacity=".55" />
      </svg>
    );
  }
  if (compositionId === "concert") {
    return (
      <svg className="scene-fg-svg" viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden="true">
        <circle cx="190" cy="36" r="18" fill="#f4ca83" opacity=".2" />
        <circle cx="1010" cy="36" r="18" fill="#f4ca83" opacity=".2" />
        <circle cx="600" cy="24" r="22" fill="#fff0d9" opacity=".18" />
      </svg>
    );
  }
  return null;
}

function WorldReactiveProps({
  compositionId,
  visualState,
}: {
  compositionId: (typeof compositions)[number]["id"];
  visualState?: SceneVisualState;
}) {
  if (!visualState) return null;
  if (compositionId === "journey" && (visualState.transport || visualState.venue || visualState.area)) {
    return (
      <div className="world-prop world-prop-journey" data-world-prop="journey" aria-hidden="true">
        <span className="world-prop-pill">{visualState.transport || "ออกเดินทาง"}</span>
        <span className="world-prop-track"><span className="world-prop-dot" /></span>
        <span className="world-prop-pill">{visualState.venue || visualState.area || "สถานที่ในฝัน"}</span>
      </div>
    );
  }
  if (compositionId === "dining" && visualState.drinks && visualState.drinks.length > 0) {
    return (
      <div className="world-prop world-prop-drinks" data-world-prop="drinks" aria-hidden="true">
        {visualState.drinks.slice(0, 4).map((drink) => (
          <span className="world-glass-badge" key={drink}>
            <svg viewBox="0 0 20 20" width="14" height="14">
              <path d="M5 4 H15 L13.5 17 H6.5 Z" fill="#fff0d9" stroke="#f4ca83" strokeWidth="1.5" />
              <path d="M10 4 L12 1 H14" fill="none" stroke="#f4ca83" strokeWidth="1.5" />
            </svg>
            {drink}
          </span>
        ))}
      </div>
    );
  }
  if (compositionId === "concert" && ((visualState.genres && visualState.genres.length > 0) || visualState.performance)) {
    return (
      <div className="world-prop world-prop-concert" data-world-prop="concert-lights" aria-hidden="true">
        <div className="world-eq">
          <span /><span /><span /><span /><span />
        </div>
        <span>{[...(visualState.genres ?? []), visualState.performance].filter(Boolean).slice(0, 2).join(" · ")}</span>
      </div>
    );
  }
  if (compositionId === "activities" && visualState.energy && visualState.energy.length > 0) {
    return (
      <div className="world-prop world-prop-energy" data-world-prop="energy-booths" aria-hidden="true">
        {visualState.energy.slice(0, 3).map((item) => (
          <span className="world-prop-pill" key={item}>✦ {item}</span>
        ))}
      </div>
    );
  }
  if (compositionId === "farewell" && ((visualState.visitedZones && visualState.visitedZones.length > 0) || visualState.endingTitle)) {
    return (
      <div className="world-prop world-prop-memories" data-world-prop="farewell-memories" aria-hidden="true">
        {visualState.endingTitle && <span className="world-prop-pill">★ ความทรงจำคืนนี้</span>}
        {visualState.visitedZones?.slice(0, 3).map((zone) => (
          <span className="world-prop-pill" key={zone}>{zone}</span>
        ))}
      </div>
    );
  }
  return null;
}

/** The actor belongs to the environment; the interaction surface is a separate sibling. */
export function SceneStage({
  scene,
  name,
  avatar,
  pose = "stand",
  npcId = null,
  npcMood = "idle",
  visualState,
  children,
}: {
  scene: number;
  name: string;
  avatar: AvatarConfig;
  pose?: BearPose;
  npcId?: NpcId | null;
  npcMood?: NpcMood;
  visualState?: SceneVisualState;
  children?: ReactNode;
}) {
  const composition = compositions[scene] ?? compositions[0];
  return (
    <aside
      className="dream-character scene-stage"
      data-composition={composition.id}
      data-scene-theme={composition.theme}
      aria-label={`ฉาก ${composition.label}`}
    >
      <div className="scene-atmosphere" data-layer="atmosphere" aria-hidden="true" />
      {composition.id === "entrance" && <ThemeStageOverlay theme={visualState?.theme} />}
      <WorldReactiveProps compositionId={composition.id} visualState={visualState} />
      {composition.actor && (
        <div className="scene-actor">
          <span className="scene-ground" aria-hidden="true" />
          <span className="scene-floor-glow" aria-hidden="true" />
          <AvatarRenderer config={avatar} pose={pose} />
        </div>
      )}
      {npcId && (
        <div className="scene-npc">
          <NpcSprite id={npcId} mood={npcMood} />
        </div>
      )}
      <div className="scene-foreground" data-layer="foreground" aria-hidden="true">
        <ForegroundOcclusion compositionId={composition.id} />
      </div>
      <div className="dream-character-meta">
        <p>{name}</p>
        <small>{sceneClock(scene)}</small>
      </div>
      {children && (
        <div className="scene-caption" data-scene-theme={composition.theme}>
          {children}
        </div>
      )}
    </aside>
  );
}
