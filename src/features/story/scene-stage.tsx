"use client";
import Image from "next/image";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { AvatarRenderer, type BearPose } from "../avatar/avatar-renderer";
import type { AvatarConfig } from "../avatar/config";
import { preparedNpcAssets } from "../character-playground/pose-assets";
import { PreparedNpcCharacter } from "../character-playground/prepared-character";
import { sceneClock } from "./dream";
import { NpcSprite, type NpcId, type NpcMood } from "./npc-sprites";
import { ThemeStageOverlay } from "./theme-stage";

function resolveIllustratedNpc(npcId: NpcId, mood: NpcMood): { src: string; name: string } | null {
  if (npcId === "friendA") return { src: "/images/npc/m22/friend-a.webp", name: "เพื่อน A" };
  if (npcId === "pim") {
    return { src: mood === "cheer" ? preparedNpcAssets.pim.capture : mood === "smile" ? preparedNpcAssets.pim.result : preparedNpcAssets.pim.cast, name: preparedNpcAssets.pim.name };
  }
  if (npcId === "note") {
    return { src: mood === "cheer" ? "/images/npc/m9b-v3/note/sing_cheer.webp" : mood === "talk" ? "/images/npc/m9b-v3/note/offer_mic.webp" : preparedNpcAssets.note.cast, name: preparedNpcAssets.note.name };
  }
  if (npcId === "prae") {
    return { src: mood === "cheer" ? "/images/npc/m9b-v3/prae/invite_dance.webp" : mood === "smile" ? "/images/npc/m9b-v3/prae/quiet_listen.webp" : preparedNpcAssets.prae.cast, name: preparedNpcAssets.prae.name };
  }
  if (npcId === "ton") {
    return { src: mood === "cheer" ? "/images/npc/m9b-v3/ton/cheer_build.webp" : mood === "talk" ? "/images/npc/m9b-v3/ton/paper_bridge.webp" : preparedNpcAssets.ton.cast, name: preparedNpcAssets.ton.name };
  }
  if (npcId === "khao") {
    return { src: mood === "cheer" || mood === "smile" ? "/images/npc/m9b-v3/khao/share_dessert.webp" : preparedNpcAssets.khao.cast, name: preparedNpcAssets.khao.name };
  }
  if (npcId === "mek") {
    return { src: preparedNpcAssets.mek.cast, name: preparedNpcAssets.mek.name };
  }
  return null;
}

export type SceneVisualState = {
  period?: string;
  days?: readonly string[];
  theme?: string;
  atmosphere?: string;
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

const zoneThumbMap: Record<string, string> = {
  Photobooth: "/images/phase3/zone-photo.webp",
  Karaoke: "/images/phase3/zone-karaoke.webp",
  "Game Zone": "/images/phase3/zone-game.webp",
  "Chill Zone": "/images/phase3/zone-chill.webp",
  "Food Zone": "/images/phase3/zone-food.webp",
  "Dance Floor": "/images/phase3/zone-dance.webp",
};

function resolveVehicleKind(transport?: string) {
  if (transport === "รถสาธารณะ") return "shuttle";
  if (transport === "รถส่วนตัว") return "car";
  if (transport === "ไปกับเพื่อน") return "friends";
  return "route";
}

function resolveVenueKind(venue?: string) {
  if (venue === "ห้องจัดเลี้ยงโรงแรม") return "hotel";
  if (venue === "ร้านอาหารเหมาทั้งร้าน") return "restaurant";
  if (venue === "สถานที่แสดงดนตรี") return "music";
  if (venue === "พื้นที่จัดงานกลางแจ้ง") return "outdoor";
  return "dream";
}

function resolveDrinkKind(drink: string) {
  if (drink.includes("น้ำเปล่า")) return "water";
  if (drink.includes("ชา")) return "tea";
  if (drink.includes("ม็อกเทล")) return "mocktail";
  if (drink.includes("แอลกอฮอล์")) return "toast";
  return "other";
}

function resolveGenreBeam(genre?: string) {
  if (genre === "ร็อก") return "rock";
  if (genre === "ป๊อป") return "pop";
  if (genre === "อินดี้") return "indie";
  if (genre === "ฮิปฮอป") return "hiphop";
  if (genre === "ลูกทุ่ง") return "lukthung";
  if (genre === "อิเล็กทรอนิกส์") return "edm";
  return "stage";
}

export type SceneCompositionMeta = {
  id: "bedroom" | "journey" | "entrance" | "dining" | "exploration" | "concert" | "activities" | "treasurer" | "farewell" | "reveal";
  theme: string;
  label: string;
  actor: boolean;
  backgroundImage: string;
  imgWidth: number;
  imgHeight: number;
  focalPosition: string;
  focalY: number;
  floorY: number;
  floorAnchorVh: number;
  castCentered: boolean;
};

/** Coordinated per-scene artwork geometry, focal crop, and floor-plane anchor metadata (M13.13). */
export const sceneCompositionConfig: readonly SceneCompositionMeta[] = [
  { id: "bedroom", theme: "bedroom-desk", label: "ห้องนอน", actor: false, backgroundImage: "/images/opening/room.webp", imgWidth: 1672, imgHeight: 941, focalPosition: "68% center", focalY: 0.5, floorY: 0.70, floorAnchorVh: 56, castCentered: false },
  { id: "journey", theme: "shuttle-window", label: "การเดินทาง", actor: false, backgroundImage: "/images/phase3/travel.webp", imgWidth: 1672, imgHeight: 941, focalPosition: "center center", focalY: 0.5, floorY: 0.70, floorAnchorVh: 58, castCentered: false },
  { id: "entrance", theme: "grand-entrance", label: "ทางเข้างาน", actor: true, backgroundImage: "/images/phase3/entrance-v2.webp", imgWidth: 1672, imgHeight: 941, focalPosition: "center 62%", focalY: 0.62, floorY: 0.72, floorAnchorVh: 72, castCentered: true },
  { id: "dining", theme: "banquet-hall", label: "โต๊ะอาหาร", actor: true, backgroundImage: "/images/phase3/scene-food-floor-v1.webp", imgWidth: 1672, imgHeight: 941, focalPosition: "center 66%", focalY: 0.66, floorY: 0.72, floorAnchorVh: 72, castCentered: true },
  { id: "exploration", theme: "festival-hall", label: "สำรวจงาน", actor: true, backgroundImage: "/images/phase3/scene-exploration-floor-v1.webp", imgWidth: 1672, imgHeight: 941, focalPosition: "center 64%", focalY: 0.64, floorY: 0.73, floorAnchorVh: 73, castCentered: true },
  { id: "concert", theme: "concert-stage", label: "เวทีคอนเสิร์ต", actor: false, backgroundImage: "/images/phase3/scene-stage-floor-v1.webp", imgWidth: 1672, imgHeight: 941, focalPosition: "center 42%", focalY: 0.42, floorY: 0.70, floorAnchorVh: 58, castCentered: false },
  { id: "activities", theme: "craft-lounge", label: "ภารกิจร่วมกัน", actor: true, backgroundImage: "/images/phase3/scene-activity-floor-v1.webp", imgWidth: 1672, imgHeight: 941, focalPosition: "center 64%", focalY: 0.64, floorY: 0.86, floorAnchorVh: 86, castCentered: true },
  { id: "treasurer", theme: "treasurer-desk", label: "โต๊ะเหรัญญิก", actor: false, backgroundImage: "/images/phase3/treasurer-v2.webp", imgWidth: 1672, imgHeight: 941, focalPosition: "center 42%", focalY: 0.42, floorY: 0.70, floorAnchorVh: 56, castCentered: false },
  { id: "farewell", theme: "twilight-farewell", label: "ช่วงเวลาอำลา", actor: true, backgroundImage: "/images/phase3/farewell-v1.webp", imgWidth: 1672, imgHeight: 941, focalPosition: "center 62%", focalY: 0.62, floorY: 0.74, floorAnchorVh: 74, castCentered: true },
  { id: "reveal", theme: "poster-epilogue", label: "กลับสู่ห้องนอน", actor: false, backgroundImage: "/images/opening/room.webp", imgWidth: 1672, imgHeight: 941, focalPosition: "34% center", focalY: 0.5, floorY: 0.70, floorAnchorVh: 56, castCentered: false },
] as const;

/** Maps normalized artwork floorY (0..1) into viewport percentage after applying cover scale & focal crop. */
export function computeArtworkFloorYPercent({
  imgWidth,
  imgHeight,
  floorY,
  focalY,
  viewportWidth,
  viewportHeight,
}: {
  imgWidth: number;
  imgHeight: number;
  floorY: number;
  focalY: number;
  viewportWidth: number;
  viewportHeight: number;
}): number {
  if (imgWidth <= 0 || imgHeight <= 0 || viewportWidth <= 0 || viewportHeight <= 0) {
    return Math.round(floorY * 1000) / 10;
  }
  const scale = Math.max(viewportWidth / imgWidth, viewportHeight / imgHeight);
  const renderedHeight = imgHeight * scale;
  const cropTop = (renderedHeight - viewportHeight) * focalY;
  const screenY = floorY * renderedHeight - cropTop;
  return Math.max(20, Math.min(95, (screenY / viewportHeight) * 100));
}

const compositions = sceneCompositionConfig;

export function sceneTheme(scene: number) {
  return (compositions[scene] ?? compositions[0]).theme;
}

function ForegroundOcclusion({ compositionId }: { compositionId: (typeof compositions)[number]["id"] }) {
  if (compositionId === "entrance") {
    return (
      <svg className="scene-fg-svg" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <circle cx="88" cy="36" r="14" fill="#f4ca83" opacity=".22" />
        <circle cx="1112" cy="40" r="16" fill="#f4ca83" opacity=".22" />
        <polygon points="154,28 158,36 167,37 160,42 162,51 154,46 146,51 148,42 141,37 150,36" fill="#f4ca83" opacity=".55" />
        <polygon points="1048,32 1052,40 1061,41 1054,46 1056,55 1048,50 1040,55 1042,46 1035,41 1044,40" fill="#f4ca83" opacity=".55" />
      </svg>
    );
  }
  if (compositionId === "dining") {
    return (
      <svg className="scene-fg-svg" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <circle cx="1120" cy="340" r="18" fill="#f4ca83" opacity=".18" />
        <circle cx="1095" cy="365" r="9" fill="#fff0d9" opacity=".26" />
        <polygon points="1136,42 1140,50 1149,51 1142,56 1144,65 1136,60 1128,65 1130,56 1123,51 1132,50" fill="#f4ca83" opacity=".5" />
      </svg>
    );
  }
  if (compositionId === "exploration") {
    return (
      <svg className="scene-fg-svg" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <polygon points="74,36 78,44 87,45 80,50 82,59 74,54 66,59 68,50 61,45 70,44" fill="#f4ca83" opacity=".52" />
        <polygon points="1124,40 1128,48 1137,49 1130,54 1132,63 1124,58 1116,63 1118,54 1111,49 1120,48" fill="#f4ca83" opacity=".52" />
      </svg>
    );
  }
  if (compositionId === "activities") {
    return (
      <svg className="scene-fg-svg" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <polygon points="290,374 295,383 305,384 297,390 300,399 290,393 280,399 283,390 275,384 285,383" fill="#f4ca83" opacity=".6" />
        <polygon points="910,376 914,384 923,385 916,390 918,398 910,393 902,398 904,390 897,385 906,384" fill="#f4ca83" opacity=".5" />
      </svg>
    );
  }
  if (compositionId === "farewell") {
    return (
      <svg className="scene-fg-svg" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <polygon points="180,374 185,384 196,385 187,391 190,401 180,395 170,401 173,391 164,385 175,384" fill="#f4ca83" opacity=".62" />
        <polygon points="945,368 950,377 960,378 952,384 954,394 945,388 936,394 938,384 930,378 940,377" fill="#f4ca83" opacity=".55" />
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
  if (compositionId === "bedroom" && (visualState.period || (visualState.days && visualState.days.length > 0))) {
    return (
      <div className="world-prop world-prop-bedroom" data-world-prop="bedroom" aria-hidden="true">
        <svg viewBox="0 0 42 42" width="32" height="32">
          <rect x="4" y="8" width="34" height="30" rx="5" fill="#fff4e4" stroke="#f4ca83" strokeWidth="2.5" />
          <rect x="4" y="8" width="34" height="9" rx="4" fill="#8272b3" />
          <circle cx="14" cy="25" r="3" fill="#f4ca83" />
          <circle cx="22" cy="25" r="3" fill="#8272b3" />
          <circle cx="30" cy="25" r="3" fill="#f4ca83" />
        </svg>
        <div className="world-prop-stack">
          <strong>{visualState.period || "ปักหมุดวันว่าง"}</strong>
          {visualState.days && visualState.days.length > 0 && (
            <small>{visualState.days.slice(0, 3).join(" · ")}</small>
          )}
        </div>
      </div>
    );
  }
  if (compositionId === "journey" && (visualState.transport || visualState.venue || visualState.area)) {
    const vehicleKind = resolveVehicleKind(visualState.transport);
    const venueKind = resolveVenueKind(visualState.venue);
    return (
      <div
        className="world-prop world-prop-journey"
        data-world-prop="journey"
        data-journey-vehicle={vehicleKind}
        data-journey-venue={venueKind}
        aria-hidden="true"
      >
        <svg className="world-journey-svg" viewBox="0 0 260 54">
          <path d="M18 42 H242" stroke="#f4ca83" strokeWidth="2.5" strokeDasharray="6 6" opacity=".75" />
          <g className="journey-vehicle-glide">
            {vehicleKind === "shuttle" ? (
              <g>
                <rect x="12" y="16" width="36" height="20" rx="5" fill="#8272b3" stroke="#f4ca83" strokeWidth="2" />
                <rect x="17" y="20" width="10" height="7" rx="1" fill="#fff0d9" />
                <rect x="31" y="20" width="12" height="7" rx="1" fill="#fff0d9" />
                <circle cx="20" cy="38" r="4" fill="#231e30" stroke="#f4ca83" strokeWidth="1.8" />
                <circle cx="40" cy="38" r="4" fill="#231e30" stroke="#f4ca83" strokeWidth="1.8" />
              </g>
            ) : (
              <g>
                <path d="M12 34 L18 20 H38 L46 34 Z" fill="#bca9db" stroke="#f4ca83" strokeWidth="2" />
                <circle cx="20" cy="37" r="4" fill="#231e30" stroke="#f4ca83" strokeWidth="1.8" />
                <circle cx="38" cy="37" r="4" fill="#231e30" stroke="#f4ca83" strokeWidth="1.8" />
              </g>
            )}
          </g>
          {/* Destination Venue Silhouette */}
          <g transform="translate(204, 8)">
            {venueKind === "outdoor" ? (
              <g>
                <circle cx="18" cy="22" r="12" fill="#7ca47e" stroke="#f4ca83" strokeWidth="1.8" />
                <rect x="16" y="30" width="4" height="8" fill="#f4ca83" />
              </g>
            ) : venueKind === "music" ? (
              <g>
                <rect x="4" y="12" width="30" height="26" rx="3" fill="#49436d" stroke="#f4ca83" strokeWidth="1.8" />
                <circle cx="19" cy="24" r="6" fill="#f4ca83" />
              </g>
            ) : (
              <g>
                <rect x="4" y="12" width="30" height="26" rx="2" fill="#49436d" stroke="#f4ca83" strokeWidth="1.8" />
                <path d="M2 12 L19 4 L36 12" fill="none" stroke="#f4ca83" strokeWidth="2" />
                <rect x="15" y="25" width="8" height="13" fill="#f4ca83" />
              </g>
            )}
          </g>
        </svg>
        <div className="world-prop-meta">
          <span className="world-prop-pill">{visualState.transport || "ออกเดินทาง"}</span>
          <span className="world-prop-pill">{visualState.venue || visualState.area || "สถานที่ในฝัน"}</span>
        </div>
      </div>
    );
  }
  if (compositionId === "dining" && ((visualState.drinks && visualState.drinks.length > 0) || (visualState.food && visualState.food.length > 0))) {
    return (
      <div className="world-prop world-prop-drinks" data-world-prop="drinks" aria-hidden="true">
        {visualState.food?.slice(0, 3).map((dish) => (
          <span className="world-dish-badge" data-dining-dish={dish} key={dish}>
            <svg viewBox="0 0 24 20" width="18" height="15">
              <path d="M3 15 H21 Q20 7 12 7 Q4 7 3 15 Z" fill="#f4ca83" stroke="#231e30" strokeWidth="1.4" />
              <circle cx="12" cy="5.5" r="2" fill="#fff0d9" />
              <line x1="2" y1="16.5" x2="22" y2="16.5" stroke="#fff0d9" strokeWidth="2" strokeLinecap="round" />
            </svg>
            {dish}
          </span>
        ))}
        {visualState.drinks?.slice(0, 4).map((drink) => {
          const glassKind = resolveDrinkKind(drink);
          return (
            <span className="world-glass-badge" data-drink-glass={glassKind} key={drink}>
              <svg viewBox="0 0 22 24" width="16" height="18">
                <path d="M5 6 H17 L15 20 H7 Z" fill="#fff0d9" stroke="#f4ca83" strokeWidth="1.6" />
                <path
                  d="M6.5 12 H15.5 L14.5 19 H7.5 Z"
                  fill={glassKind === "mocktail" ? "#bca9db" : glassKind === "tea" ? "#d8a85b" : glassKind === "toast" ? "#f4ca83" : "#a9d6e5"}
                />
                <path d="M11 6 L14 2 H17" fill="none" stroke="#f4ca83" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              {drink}
            </span>
          );
        })}
      </div>
    );
  }
  if (compositionId === "concert" && ((visualState.genres && visualState.genres.length > 0) || visualState.performance)) {
    const beamKind = resolveGenreBeam(visualState.genres?.[0]);
    return (
      <div
        className="world-prop world-prop-concert"
        data-world-prop="concert-lights"
        data-concert-beam={beamKind}
        aria-hidden="true"
      >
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
          <span className="world-ticket-stub" data-ticket-stub={item} key={item}>✦ {item}</span>
        ))}
      </div>
    );
  }
  if (compositionId === "farewell" && ((visualState.visitedZones && visualState.visitedZones.length > 0) || visualState.endingTitle)) {
    return (
      <div className="world-prop world-prop-memories" data-world-prop="farewell-memories" aria-hidden="true">
        {visualState.endingTitle && <span className="world-prop-pill">★ ความทรงจำคืนนี้</span>}
        {visualState.visitedZones?.slice(0, 3).map((zone) => (
          <figure className="world-memory-polaroid" data-memory-polaroid={zone} key={zone}>
            {zoneThumbMap[zone] && <Image src={zoneThumbMap[zone]} alt="" width={64} height={38} />}
            <figcaption>{zone}</figcaption>
          </figure>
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
  world,
  narrative,
  hideActors = false,
  hideWorldProp = false,
  children,
}: {
  scene: number;
  name: string;
  avatar: AvatarConfig;
  pose?: BearPose;
  npcId?: NpcId | null;
  npcMood?: NpcMood;
  visualState?: SceneVisualState;
  world?: ReactNode;
  narrative?: ReactNode;
  hideActors?: boolean;
  hideWorldProp?: boolean;
  children?: ReactNode;
}) {
  const composition = compositions[scene] ?? compositions[0];
  const showingActors = !hideActors && Boolean(composition.actor || npcId);
  const [viewport, setViewport] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  useEffect(() => {
    const sync = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);
  const computedFloorY = computeArtworkFloorYPercent({
    imgWidth: composition.imgWidth,
    imgHeight: composition.imgHeight,
    floorY: composition.floorY,
    focalY: composition.focalY,
    viewportWidth: viewport.w,
    viewportHeight: viewport.h,
  });
  return (
    <aside
      className="dream-character scene-stage"
      data-composition={composition.id}
      data-scene-theme={composition.theme}
      data-layer="scene-elements"
      data-has-actors={showingActors ? "true" : "false"}
      data-cast-centered={composition.castCentered ? "true" : "false"}
      data-floor-anchor-vh={composition.floorAnchorVh}
      data-computed-floor-y={computedFloorY.toFixed(1)}
      style={{ "--scene-floor-vh": composition.floorAnchorVh, "--computed-floor-y": `${computedFloorY.toFixed(2)}%` } as CSSProperties}
      aria-label={`ฉาก ${composition.label}`}
    >
      <div className="scene-atmosphere" data-layer="atmosphere" aria-hidden="true" />
      {composition.id === "entrance" && <ThemeStageOverlay theme={visualState?.theme} atmosphere={visualState?.atmosphere} />}
      {!world && !hideWorldProp && !(composition.id === "bedroom" && narrative) && <WorldReactiveProps compositionId={composition.id} visualState={visualState} />}
      {world && <div className="scene-world-objects" data-layer="world-objects">{world}</div>}
      {!hideActors && (composition.actor || npcId) && (
        <div className="scene-cast">
          {composition.actor && (
            <div className="scene-actor">
              <span className="scene-ground" aria-hidden="true" />
              <span className="scene-floor-glow" aria-hidden="true" />
              <AvatarRenderer config={avatar} pose={pose} />
            </div>
          )}
          {npcId && (() => {
            const illustrated = resolveIllustratedNpc(npcId, npcMood);
            return (
              <div
                className={illustrated ? "scene-npc scene-npc-illustrated" : "scene-npc"}
                data-npc-id={npcId}
                data-npc-mood={npcMood}
                data-npc-renderer={illustrated ? "prepared-illustrated" : "legacy-vector"}
              >
                {illustrated ? (
                  <PreparedNpcCharacter src={illustrated.src} alt={`${illustrated.name} ในฉาก ${composition.label}`} className="scene-npc-art" />
                ) : (
                  <NpcSprite id={npcId} mood={npcMood} />
                )}
              </div>
            );
          })()}
        </div>
      )}
      <div className="scene-foreground" data-layer="foreground" aria-hidden="true">
        <ForegroundOcclusion compositionId={composition.id} />
      </div>
      <div className="dream-character-meta">
        <p>{name}</p>
        <small>{sceneClock(scene)}</small>
      </div>
      {narrative && (
        <div className="scene-narrative-layer" data-layer="narrative">
          {narrative}
        </div>
      )}
      {children && (
        <div className="scene-caption" data-scene-theme={composition.theme} data-layer="narrative">
          {children}
        </div>
      )}
    </aside>
  );
}
