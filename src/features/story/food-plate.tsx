import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { optionLabel } from "./option-labels";
import type { AvatarConfig } from "../avatar/config";
import { resolvePreparedPose } from "../character-playground/pose-assets";
import { PreparedCharacter } from "../character-playground/prepared-character";

type FoodPlateProps = {
  options: readonly string[];
  selected: readonly string[];
  onToggle: (option: string) => void;
  avatar?: AvatarConfig;
  hideMenu?: boolean;
};

/** Measured non-transparent content fill (from 1536x1024 RGBA bounds) so visual size stays balanced across all 5 dishes. */
export const foodArt: Record<string, { file: string; slot: string; contentFill: number }> = {
  อาหารไทย: { file: "food-thai.webp", slot: "thai", contentFill: 0.60 },
  อาหารนานาชาติ: { file: "food-international.webp", slot: "international", contentFill: 0.64 },
  อาหารมังสวิรัติ: { file: "food-vegetarian.webp", slot: "vegetarian", contentFill: 0.78 },
  ของหวาน: { file: "food-dessert.webp", slot: "dessert", contentFill: 0.74 },
  อาหารว่าง: { file: "food-snack.webp", slot: "snack", contentFill: 0.72 },
};

export type FoodPlateSlot = {
  option: string;
  file: string | null;
  slot: string;
  x: number;
  y: number;
  width: number;
  zIndex: number;
};

const POSITIONS_BY_COUNT: Record<number, readonly [number, number][]> = {
  1: [[50, 50]],
  2: [[32, 50], [68, 50]],
  3: [[50, 31], [31, 64], [69, 64]],
  4: [[33, 33], [67, 33], [33, 67], [67, 67]],
  5: [[33, 30], [67, 30], [26, 59], [50, 71], [74, 59]],
};

const TARGET_VISUAL_BY_COUNT: Record<number, number> = {
  1: 64,
  2: 42,
  3: 36,
  4: 32,
  5: 28,
};

/** Dynamically calculate inner-rim-safe position and padding-compensated scale for 0–5 selected dishes. */
export function computeFoodPlateLayout(selected: readonly string[]): FoodPlateSlot[] {
  const valid = selected.filter((option) => Boolean(foodArt[option]));
  const count = Math.min(valid.length, 5);
  if (count === 0) return [];
  const positions = POSITIONS_BY_COUNT[count] ?? POSITIONS_BY_COUNT[5];
  const targetVisual = TARGET_VISUAL_BY_COUNT[count] ?? 28;

  return valid.slice(0, 5).map((option, index) => {
    const art = foodArt[option];
    const [x, y] = positions[index] ?? [50, 50];
    // Compensate for transparent sprite padding while clamping safely inside the inner rim
    const compensated = Math.round((targetVisual / art.contentFill) * 10) / 10;
    const maxBox = count === 1 ? 94 : count === 2 ? 64 : count === 3 ? 55 : count === 4 ? 50 : 44;
    const width = Math.min(maxBox, compensated);
    return { option, file: art.file, slot: art.slot, x, y, width, zIndex: index + 1 };
  });
}

/** Food-selection controls designed to live exclusively inside the main Question Card. */
export function FoodMenuControls({
  options,
  selected,
  onToggle,
}: {
  options: readonly string[];
  selected: readonly string[];
  onToggle: (option: string) => void;
}) {
  const serial = useRef(0);
  const [flight, setFlight] = useState<{ key: number; option: string; left: number; top: number; dx: number; dy: number } | null>(null);
  useEffect(() => {
    if (!flight) return;
    const key = flight.key;
    const timeout = setTimeout(() => setFlight((prev) => (prev?.key === key ? null : prev)), 650);
    return () => clearTimeout(timeout);
  }, [flight]);

  function handleSelect(option: string, event: MouseEvent<HTMLButtonElement>) {
    const removing = selected.includes(option);
    const plate = document.querySelector<HTMLElement>('[data-food-plate-stage="true"]');
    if (!removing && plate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const start = event.currentTarget.getBoundingClientRect();
      const end = plate.getBoundingClientRect();
      setFlight({
        key: ++serial.current,
        option,
        left: start.left + start.width / 2,
        top: start.top + start.height / 2,
        dx: end.left + end.width / 2 - (start.left + start.width / 2),
        dy: end.top + end.height / 2 - (start.top + start.height / 2),
      });
    } else {
      setFlight(null);
    }
    onToggle(option);
  }

  return (
    <>
      <div className="dream-options food-menu" aria-label="เมนูอาหารสมมติ">
        {options.map((option) => (
          <button
            type="button"
            key={option}
            data-food-option={option}
            aria-pressed={selected.includes(option)}
            onClick={(event) => handleSelect(option, event)}
          >
            {foodArt[option]?.file && <Image src={`/images/phase3/${foodArt[option].file}`} alt="" width={1536} height={1024} sizes="80px" />}
            <span>{optionLabel(option)}</span>
          </button>
        ))}
      </div>
      {flight && foodArt[flight.option]?.file && (
        <div
          key={flight.key}
          className="food-transfer"
          data-food-transfer={flight.option}
          style={{ left: flight.left, top: flight.top, "--food-dx": `${flight.dx}px`, "--food-dy": `${flight.dy}px` } as CSSProperties}
          onAnimationEnd={() => setFlight((prev) => (prev?.key === flight.key ? null : prev))}
          aria-hidden="true"
        >
          <Image src={`/images/phase3/${foodArt[flight.option].file}`} alt="" width={90} height={60} />
        </div>
      )}
    </>
  );
}

/** The plate is a live dynamic visual output of the draft answer; in gameplay, menu controls live inside the Question Card. */
export function FoodPlate({ options, selected, onToggle, avatar, hideMenu = false }: FoodPlateProps) {
  const plateRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const serial = useRef(0);
  const [flight, setFlight] = useState<{ key: number; option: string; left: number; top: number; dx: number; dy: number; remove: boolean } | null>(null);
  useEffect(() => {
    if (!flight) return;
    const key = flight.key;
    const timeout = setTimeout(() => setFlight((previous) => (previous?.key === key ? null : previous)), 1200);
    return () => clearTimeout(timeout);
  }, [flight]);

  function toggle(option: string, event: MouseEvent<HTMLButtonElement>, remove: boolean) {
    const start = event.currentTarget.getBoundingClientRect();
    const target = remove
      ? [...(menuRef.current?.querySelectorAll<HTMLButtonElement>("button[data-food-option]") ?? [])].find((button) => button.dataset.foodOption === option)
      : plateRef.current;
    const end = target?.getBoundingClientRect();
    if (end && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFlight({
        key: ++serial.current,
        option,
        left: start.left + start.width / 2,
        top: start.top + start.height / 2,
        dx: end.left + end.width / 2 - start.left - start.width / 2,
        dy: end.top + end.height / 2 - start.top - start.height / 2,
        remove,
      });
    } else {
      setFlight(null);
    }
    onToggle(option);
  }

  const diningPose = selected.includes("ของหวาน") ? "eat" : "stand";
  const resolvedBear = avatar ? resolvePreparedPose(avatar, diningPose) : null;
  const fallbackBear = avatar && !resolvedBear?.asset && diningPose === "eat" ? resolvePreparedPose(avatar, "stand") : null;
  const activeBear = resolvedBear?.asset ?? fallbackBear?.asset ?? null;
  const activePose = resolvedBear?.asset ? diningPose : "stand";
  const layout = computeFoodPlateLayout(selected);

  return (
    <div className={`food-builder${hideMenu ? " food-builder-stage-only" : ""}`}>
      {!hideMenu && <p>คุณเลือกจากเมนูเพื่อจัดจาน และแตะรายการบนจานเพื่อนำออกได้</p>}
      <div className="food-table">
        {!hideMenu && avatar && activeBear && (
          <div className="dining-character" data-scene-character="dining">
            <PreparedCharacter asset={activeBear} config={avatar} poseName={activePose} className="scene-prepared-bear" />
          </div>
        )}
        <div
          className="food-plate food-plate-adaptive"
          ref={plateRef}
          data-food-plate-stage="true"
          data-food-count={layout.length}
          aria-label="จานอาหารที่คุณเลือก"
        >
          {layout.length ? (
            layout.map((item) => (
              <button
                type="button"
                className={`food-sprite-on-plate food-slot-${item.slot}`}
                data-food-item={item.option}
                data-in-flight={flight?.option === item.option && !flight.remove}
                key={item.option}
                style={{
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  width: `${item.width}%`,
                  zIndex: item.zIndex,
                }}
                aria-label={`นำ ${item.option} ออกจากจาน`}
                onClick={(event) => toggle(item.option, event, true)}
              >
                {item.file ? <Image src={`/images/phase3/${item.file}`} alt="" width={1536} height={1024} sizes="(max-width:700px) 220px, 340px" /> : <span>{item.option}</span>}
              </button>
            ))
          ) : selected.length === 0 ? (
            <span className="food-empty">คุณยังไม่ได้เลือกอาหาร</span>
          ) : null}
        </div>
      </div>
      {!hideMenu && (
        <div className="dream-options food-menu" ref={menuRef} aria-label="เมนูอาหารสมมติ">
          {options.map((option) => (
            <button type="button" key={option} data-food-option={option} aria-pressed={selected.includes(option)} onClick={(event) => toggle(option, event, false)}>
              {foodArt[option]?.file && <Image src={`/images/phase3/${foodArt[option].file}`} alt="" width={1536} height={1024} sizes="80px" />}
              <span>{optionLabel(option)}</span>
            </button>
          ))}
        </div>
      )}
      {flight && foodArt[flight.option]?.file && (
        <div
          key={flight.key}
          className="food-transfer"
          data-food-transfer={flight.option}
          style={{ left: flight.left, top: flight.top, "--food-dx": `${flight.dx}px`, "--food-dy": `${flight.dy}px` } as CSSProperties}
          onAnimationEnd={() => setFlight((previous) => (previous?.key === flight.key ? null : previous))}
          aria-hidden="true"
        >
          <Image src={`/images/phase3/${foodArt[flight.option].file}`} alt="" width={90} height={60} />
        </div>
      )}
    </div>
  );
}

type CateringKind = "buffet" | "banquet" | "cocktail" | "stalls" | "unsure";

function resolveCateringKind(choice?: string): CateringKind {
  if (choice === "บุฟเฟต์") return "buffet";
  if (choice === "โต๊ะจีน") return "banquet";
  if (choice === "ค็อกเทล") return "cocktail";
  if (choice === "ซุ้มอาหาร") return "stalls";
  return "unsure";
}

const CATERING_ART: Record<Exclude<CateringKind, "unsure">, string> = {
  buffet: "/images/m12/catering-buffet.webp",
  banquet: "/images/m12/catering-banquet.webp",
  cocktail: "/images/m12/catering-cocktail.webp",
  stalls: "/images/m12/catering-stalls.webp",
};

/** Recognizable painted illustrated previews for Scene 4 food service formats; keeps unsure neutral. */
export function CateringFormatPreview({ choice }: { choice?: string }) {
  const kind = resolveCateringKind(choice);
  const captions: Record<CateringKind, { title: string; subtitle: string }> = {
    buffet: { title: "ไลน์บุฟเฟต์", subtitle: "เดินตักได้หลากหลาย คุยกันระหว่างเลือกอาหาร" },
    banquet: { title: "โต๊ะจีนล้อมวง", subtitle: "นั่งร่วมโต๊ะ หมุนจานแบ่งกันได้ทั้งกลุ่ม" },
    cocktail: { title: "ค็อกเทลยืนคุย", subtitle: "โต๊ะทรงสูง เดินทักทายเพื่อนหลายกลุ่มได้สะดวก" },
    stalls: { title: "ซุ้มอาหารรอบงาน", subtitle: "บรรยากาศเทศกาล แวะชิมหลายมุมกับเพื่อน" },
    unsure: { title: "รูปแบบการจัดอาหาร", subtitle: "เลือกแนวที่ชอบเพื่อดูภาพบรรยากาศ" },
  };

  return (
    <figure className="catering-format-preview" data-catering-format={kind} aria-label={captions[kind].title}>
      {kind !== "unsure" ? (
        <div className="catering-photo-wrap">
          <Image src={CATERING_ART[kind]} alt={captions[kind].title} width={488} height={488} unoptimized />
        </div>
      ) : (
        <div className="catering-neutral-stage" aria-hidden="true">✦</div>
      )}
      <figcaption>
        <strong>{captions[kind].title}</strong>
        <span>{captions[kind].subtitle}</span>
      </figcaption>
    </figure>
  );
}
