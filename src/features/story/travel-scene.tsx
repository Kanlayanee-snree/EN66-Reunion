import Image from "next/image";
import type { AvatarConfig } from "../avatar/config";
import { resolvePreparedPose } from "../character-playground/pose-assets";
import { PreparedCharacter } from "../character-playground/prepared-character";
import { venueCaptions, venueImages } from "./venue-planner";

export function resolveVenueEnvironment(value?: string): string | null {
  return value ? venueImages[value] ?? null : null;
}

export type TravelVisualSpec = {
  kind: "public" | "private" | "friends" | "undecided";
  backgroundImage: string;
  previewImage: string | null;
  focalPosition: string;
  label: string;
};

/** Authoritative single mapping synchronizing travel preview and full-viewport scene backdrop. */
export function resolveTravelVisual(value?: string): TravelVisualSpec {
  if (value === "รถสาธารณะ") {
    return {
      kind: "public",
      backgroundImage: "/images/phase3/travel.webp",
      previewImage: "/images/phase3/travel.webp",
      focalPosition: "center center",
      label: "ภาพภายในรถขนส่งสาธารณะ",
    };
  }
  if (value === "รถส่วนตัว") {
    return {
      kind: "private",
      backgroundImage: "/images/m12/travel-private-car-ev-m14-1.webp",
      previewImage: "/images/m12/travel-private-car-ev-m14-1.webp",
      focalPosition: "center center",
      label: "ภาพภายในรถส่วนตัวช่วงเย็น",
    };
  }
  if (value === "ไปกับเพื่อน") {
    return {
      kind: "friends",
      backgroundImage: "/images/phase3/friends-carpool-arrival-m9a.webp",
      previewImage: "/images/phase3/friends-carpool-arrival-m9a.webp",
      focalPosition: "72% center",
      label: "เดินทางถึงงานพร้อมเพื่อน",
    };
  }
  return {
    kind: "undecided",
    backgroundImage: "/images/phase3/travel.webp",
    previewImage: null,
    focalPosition: "center center",
    label: "ภาพบรรยากาศการเดินทาง",
  };
}

export function resolveTravelEnvironment(value?: string): "public" | "private" | "friends" | "undecided" {
  return resolveTravelVisual(value).kind;
}

/** A single full-scene image is replaced synchronously with the current draft. */
export function VenueEnvironment({ choice, arrival = false }: { choice?: string; arrival?: boolean }) {
  const src = resolveVenueEnvironment(choice);
  return (
    <div
      key={src ?? "none"}
      className={`venue-environment${src ? " venue-environment-selected" : ""}${arrival ? " venue-environment-arrival" : ""}`}
      data-arrival={arrival}
      data-venue-image={src ?? "none"}
      role="img"
      aria-label={choice && venueCaptions[choice] ? venueCaptions[choice] : "ยังไม่มีสถานที่ที่เลือก"}
      style={src ? { backgroundImage: `linear-gradient(#1f1b3830,#1f1b3888),url("${src}")` } : undefined}
    />
  );
}

/** Clearly visible selected venue illustration displayed above the Question Card so mobile players can inspect the venue. */
export function VenuePreviewShowcase({ choice }: { choice?: string }) {
  const src = resolveVenueEnvironment(choice);
  const caption = choice && venueCaptions[choice] ? venueCaptions[choice] : null;
  if (!src || !choice) {
    return (
      <figure className="venue-preview-showcase is-neutral" data-venue-preview-card="neutral" aria-label="ตัวอย่างสถานที่ในฝัน">
        <div className="venue-preview-placeholder" aria-hidden="true">✦</div>
        <figcaption>
          <strong>เลือกประเภทสถานที่ด้านล่าง</strong>
          <span>ภาพบรรยากาศสถานที่จะปรากฏให้ดูตรงนี้</span>
        </figcaption>
      </figure>
    );
  }
  return (
    <figure className="venue-preview-showcase" data-venue-preview-card="true" aria-label={caption ?? choice}>
      <div className="venue-preview-frame">
        <Image src={src} alt={caption ?? choice} width={1200} height={675} unoptimized priority />
      </div>
      <figcaption>
        <strong>{choice}</strong>
        {caption && <span>{caption}</span>}
      </figcaption>
    </figure>
  );
}

/** Modern right-hand-drive EV cabin illustration matching ENGR66 purple-and-gold visual direction. */
function PrivateCarCabinIllustration() {
  return (
    <Image
      className="travel-cabin-scene"
      data-travel-illustration="private-cabin"
      src="/images/m12/travel-private-car-ev-m14-1.webp"
      alt=""
      width={1024}
      height={576}
      unoptimized
      priority
      aria-hidden="true"
    />
  );
}

/** Approved going-with-friends arrival illustration synchronized with full-viewport backdrop. */
function FriendsArrivalIllustration() {
  return (
    <Image
      className="travel-cabin-scene"
      data-travel-illustration="friends-arrival"
      src="/images/phase3/friends-carpool-arrival-m9a.webp"
      alt=""
      width={1376}
      height={768}
      unoptimized
      priority
      aria-hidden="true"
    />
  );
}

/** Soft twilight horizon illustration when no transport mode is selected yet. */
function TwilightTravelHorizon() {
  return (
    <svg
      className="travel-cabin-scene"
      data-travel-illustration="twilight-horizon"
      viewBox="0 0 800 450"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="en66-horizon-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#231d3d" />
          <stop offset="55%" stopColor="#46386e" />
          <stop offset="100%" stopColor="#94749c" />
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#en66-horizon-sky)" />
      <circle cx="620" cy="112" r="32" fill="#f4ca83" opacity="0.88" />
      <circle cx="634" cy="100" r="28" fill="#2e2650" />
      <path d="M0 320 Q200 265 420 305 T800 285 L800 450 L0 450 Z" fill="#241e3d" />
      <path d="M0 365 Q260 325 520 355 T800 340 L800 450 L0 450 Z" fill="#1b1630" />
      <g fill="#f4ca83" opacity="0.72">
        <circle cx="140" cy="95" r="3" />
        <circle cx="280" cy="70" r="2.5" />
        <circle cx="445" cy="115" r="3" />
        <circle cx="180" cy="350" r="3.5" />
        <circle cx="315" cy="342" r="3" />
        <circle cx="490" cy="360" r="3.5" />
        <circle cx="660" cy="348" r="3" />
      </g>
    </svg>
  );
}

/** Consistent illustrated transport frame across public, private, friends, and undecided states. */
export function TravelEnvironment({
  choice,
  needs = [],
  avatar,
}: {
  choice?: string;
  needs?: readonly string[];
  avatar?: AvatarConfig;
}) {
  const visual = resolveTravelVisual(choice);
  const kind = visual.kind;
  const travelPose = kind === "public" ? "sit_chairfree" : kind === "friends" ? "walk" : null;
  const resolved = avatar && travelPose ? resolvePreparedPose(avatar, travelPose) : null;
  const activeNeeds = needs.filter((item) => item !== "ไม่มีเพิ่มเติม");

  return (
    <div
      key={kind}
      className={`travel-environment travel-environment-${kind}`}
      data-travel-kind={kind}
      data-travel-asset={visual.previewImage ?? visual.backgroundImage}
      data-arrival-view={kind === "friends" ? "friends" : undefined}
      role="img"
      aria-label={visual.label}
    >
      {kind === "public" && <div className="travel-window-light" aria-hidden="true" />}
      {kind === "private" && <PrivateCarCabinIllustration />}
      {kind === "friends" && <FriendsArrivalIllustration />}
      {kind === "undecided" && <TwilightTravelHorizon />}
      {avatar &&
        resolved?.asset &&
        travelPose &&
        (kind === "public" ? (
          <svg
            className="travel-registered-stage"
            data-registered-stage="shuttle"
            viewBox="0 0 1672 941"
            preserveAspectRatio="xMidYMid slice"
            aria-label="คุณนั่งในรถสาธารณะ"
          >
            <foreignObject x="225" y="414" width="300" height="489">
              <div className="zone-registered-bear">
                <PreparedCharacter asset={resolved.asset} config={avatar} poseName={travelPose} />
              </div>
            </foreignObject>
            <image href="/images/phase3/m9b-v3-1/shuttle_seat_fg.webp" width="1672" height="941" aria-hidden="true" />
          </svg>
        ) : (
          <div className={`travel-character travel-character-${kind}`} data-scene-character="travel">
            <PreparedCharacter asset={resolved.asset} config={avatar} poseName={travelPose} className="scene-prepared-bear" />
          </div>
        ))}
      {activeNeeds.length > 0 && (
        <ul className="travel-needs-strip" aria-label="ความต้องการด้านการเดินทางที่เลือก">
          {activeNeeds.map((need) => (
            <li key={need} className="travel-need-prop" data-transport-need={need}>
              ✦ {need}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
