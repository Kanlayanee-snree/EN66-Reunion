
import { optionLabel } from "./option-labels";

type VenuePlannerProps = {
  kind: "venue" | "area" | "transport";
  options: readonly string[];
  selected: readonly string[];
  onSelect: (value: string) => void;
};

export const venueCaptions: Record<string, string> = {
  ห้องจัดเลี้ยงโรงแรม: "ห้องจัดเลี้ยงบรรยากาศอบอุ่น มีพื้นที่โต๊ะและเวที",
  ร้านอาหารเหมาทั้งร้าน: "ร้านอาหารเหมาทั้งร้าน มีโต๊ะให้นั่งคุยกันสบาย ๆ",
  สถานที่แสดงดนตรี: "สถานที่แสดงดนตรี พร้อมเวทีและพื้นที่ฟังเพลง",
  พื้นที่จัดงานกลางแจ้ง: "พื้นที่กลางแจ้งท่ามกลางสวนและแสงไฟ",
};
export const venueImages: Record<string, string> = {
  ห้องจัดเลี้ยงโรงแรม: "/images/phase3/venue-hotel-v1.webp",
  ร้านอาหารเหมาทั้งร้าน: "/images/phase3/venue-restaurant-v1.webp",
  สถานที่แสดงดนตรี: "/images/phase3/venue-music-v1.webp",
  พื้นที่จัดงานกลางแจ้ง: "/images/phase3/venue-outdoor-v1.webp",
};

const AREA_PINS: Record<string, { x: number; y: number; label: string; district: string }> = {
  "ปทุมธานี": { x: 145, y: 78, label: "ปทุมธานี", district: "ย่านมหาวิทยาลัย" },
  "กรุงเทพฯ ชั้นใน": { x: 295, y: 148, label: "กรุงเทพฯ ชั้นใน", district: "ใจกลางเมือง" },
  "พื้นที่ใกล้รถไฟฟ้า": { x: 445, y: 178, label: "ใกล้รถไฟฟ้า", district: "แนวรถไฟฟ้า" },
  "กรุงเทพฯ รอบนอก": { x: 472, y: 82, label: "กรุงเทพฯ รอบนอก", district: "โซนสวนชานเมือง" },
};

/** Non-interactive supporting map illustration highlighting the selected area; answer buttons live in the Question Card. */
export function AreaHighlightMap({ selected }: { selected: readonly string[] }) {
  const selectedSet = new Set(selected);
  const activeSummary = selected.length > 0 ? selected.join(" · ") : "";
  return (
    <figure className="area-highlight-map" data-area-highlight={selected.length > 0 ? selected.join(",") : "none"} aria-label="แผนที่ภาพประกอบสมมติสำหรับพื้นที่จัดงาน">
      <svg viewBox="0 0 600 260" role="img" aria-label={activeSummary ? `เน้นพื้นที่ ${activeSummary} บนแผนที่สมมติ` : "แผนที่สมมติแสดงย่านจัดงาน"}>
        <defs>
          <linearGradient id="en66-map-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#352d5c" />
            <stop offset="55%" stopColor="#29234b" />
            <stop offset="100%" stopColor="#1e1938" />
          </linearGradient>
          <radialGradient id="en66-map-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f4ca83" stopOpacity="0.62" />
            <stop offset="60%" stopColor="#f4ca83" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#f4ca83" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="600" height="260" rx="18" fill="url(#en66-map-bg)" />
        {/* Stylized twilight river, greenery, and elevated rail lines (illustrative only, not a real route) */}
        <path d="M210 -10 C235 72 160 150 225 270" fill="none" stroke="#4f4987" strokeWidth="28" opacity="0.72" />
        <path d="M210 -10 C235 72 160 150 225 270" fill="none" stroke="#8980c4" strokeWidth="3" opacity="0.35" />
        <ellipse cx="472" cy="82" rx="56" ry="34" fill="#52756d" opacity="0.38" />
        <ellipse cx="145" cy="78" rx="52" ry="32" fill="#5e5394" opacity="0.35" />
        <path d="M20 206 C155 186 210 135 295 148 S430 198 585 112" fill="none" stroke="#a99bd5" strokeWidth="10" opacity="0.28" strokeLinecap="round" />
        <path d="M20 206 C155 186 210 135 295 148 S430 198 585 112" fill="none" stroke="#f4ca83" strokeWidth="2.4" strokeDasharray="8 7" opacity="0.65" />
        <path d="M145 78 Q220 112 295 148 T472 82" fill="none" stroke="#d8cce8" strokeWidth="1.8" strokeDasharray="4 6" opacity="0.38" />
        {Object.entries(AREA_PINS).map(([key, pin]) => {
          const isSelected = selectedSet.has(key);
          return (
            <g key={key} data-map-pin={key} data-selected={isSelected}>
              {isSelected && <circle cx={pin.x} cy={pin.y} r="48" fill="url(#en66-map-glow)" />}
              <circle cx={pin.x} cy={pin.y} r={isSelected ? 15 : 9} fill={isSelected ? "#f4ca83" : "#6c5f9b"} stroke="#fff0d9" strokeWidth={isSelected ? 3 : 2} />
              <circle cx={pin.x} cy={pin.y} r={isSelected ? 5 : 3} fill="#292543" />
              <text x={pin.x} y={pin.y + (isSelected ? 33 : 25)} textAnchor="middle" fill={isSelected ? "#fff0d9" : "#e3d8f2"} fontSize={isSelected ? "14" : "12"} fontWeight={isSelected ? "700" : "600"}>
                {pin.label}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption>เลือกโซนเดินทางที่สะดวกสำหรับคุณ (เลือกได้มากกว่า 1 ข้อ)</figcaption>
    </figure>
  );
}
function OptionIcon({ option }: { option: string }) {
  if (option === "ห้องจัดเลี้ยงโรงแรม") {
    return (
      <svg className="venue-icon-svg" viewBox="0 0 40 40" aria-hidden="true">
        <rect x="7" y="10" width="26" height="24" rx="2" fill="#49436d" stroke="#f4ca83" strokeWidth="2" />
        <path d="M4 10 L20 4 L36 10" fill="none" stroke="#f4ca83" strokeWidth="2" />
        <rect x="13" y="15" width="4" height="4" fill="#fff0d9" />
        <rect x="23" y="15" width="4" height="4" fill="#fff0d9" />
        <rect x="17" y="24" width="6" height="10" fill="#f4ca83" />
      </svg>
    );
  }
  if (option === "ร้านอาหารเหมาทั้งร้าน") {
    return (
      <svg className="venue-icon-svg" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="21" r="11" fill="#fff0d9" stroke="#f4ca83" strokeWidth="2" />
        <circle cx="20" cy="21" r="7" fill="none" stroke="#8272b3" strokeWidth="1.5" />
        <path d="M7 10 V30 M5 10 V17 M9 10 V17 M33 10 V30" stroke="#f4ca83" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (option === "สถานที่แสดงดนตรี") {
    return (
      <svg className="venue-icon-svg" viewBox="0 0 40 40" aria-hidden="true">
        <path d="M14 29 V11 L30 8 V26" fill="none" stroke="#f4ca83" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="11" cy="30" r="4" fill="#fff0d9" stroke="#f4ca83" strokeWidth="1.5" />
        <circle cx="27" cy="27" r="4" fill="#fff0d9" stroke="#f4ca83" strokeWidth="1.5" />
      </svg>
    );
  }
  if (option === "พื้นที่จัดงานกลางแจ้ง") {
    return (
      <svg className="venue-icon-svg" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="17" r="10" fill="#7ca47e" stroke="#f4ca83" strokeWidth="2" />
        <rect x="18" y="25" width="4" height="10" fill="#f4ca83" />
        <circle cx="15" cy="14" r="1.5" fill="#fff0d9" />
        <circle cx="24" cy="16" r="1.5" fill="#fff0d9" />
      </svg>
    );
  }
  if (option === "รถสาธารณะ") {
    return (
      <svg className="venue-icon-svg" viewBox="0 0 40 40" aria-hidden="true">
        <rect x="9" y="8" width="22" height="22" rx="5" fill="#49436d" stroke="#f4ca83" strokeWidth="2" />
        <rect x="13" y="13" width="14" height="8" rx="1.5" fill="#fff0d9" />
        <circle cx="14" cy="25" r="2" fill="#f4ca83" />
        <circle cx="26" cy="25" r="2" fill="#f4ca83" />
        <path d="M12 31 L9 35 M28 31 L31 35" stroke="#f4ca83" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (option === "รถส่วนตัว" || option === "ไปกับเพื่อน") {
    return (
      <svg className="venue-icon-svg" viewBox="0 0 40 40" aria-hidden="true">
        <path d="M8 22 L12 13 H28 L32 22 V29 H8 Z" fill="#8272b3" stroke="#f4ca83" strokeWidth="2" strokeLinejoin="round" />
        <path d="M13 15 H27 L29 21 H11 Z" fill="#fff0d9" />
        <circle cx="13" cy="29" r="3.5" fill="#292543" stroke="#f4ca83" strokeWidth="2" />
        <circle cx="27" cy="29" r="3.5" fill="#292543" stroke="#f4ca83" strokeWidth="2" />
      </svg>
    );
  }
  return (
    <svg className="venue-icon-svg" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="12" fill="#49436d" stroke="#f4ca83" strokeWidth="2" strokeDasharray="4 3" />
      <path d="M17 16 Q20 12 23 15 Q25 18 20 21 V23" fill="none" stroke="#fff0d9" strokeWidth="2" strokeLinecap="round" />
      <circle cx="20" cy="27" r="1.5" fill="#f4ca83" />
    </svg>
  );
}

/** Choices represent preferences, not real bookings or geographic routes. */
export function VenuePlanner({ kind, options, selected, onSelect }: VenuePlannerProps) {
  const isMap = kind === "area";
  return (
    <div className={`venue-planner venue-planner-${kind}`}>
      <p>
        {isMap
          ? "เลือกพื้นที่ที่เดินทางสะดวกสำหรับคุณ"
          : kind === "venue"
            ? "เลือกบรรยากาศสถานที่ที่อยากให้เป็นจุดนัดพบคืนนี้"
            : "เลือกวิธีเดินทางที่คุณสะดวกที่สุด"}
      </p>
      <div
        className={`dream-options ${isMap ? "fictional-map" : "venue-choices"}`}
        aria-label={
          isMap ? "พื้นที่สมมติ" : kind === "venue" ? "ประเภทสถานที่สมมติ" : "วิธีเดินทาง"
        }
      >
        {isMap && (
          <svg
            className="fictional-map-art"
            viewBox="0 0 600 300"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <rect width="600" height="300" fill="#7c6ca6" />
            <path d="M-20 230 C130 215 130 70 330 105 S500 235 630 45" fill="none" stroke="#e4d2e5" strokeWidth="36" />
            <path d="M-20 230 C130 215 130 70 330 105 S500 235 630 45" fill="none" stroke="#b99ec5" strokeWidth="5" strokeDasharray="13 11" />
            <path d="M150 -20 C180 85 85 170 150 320" fill="none" stroke="#5f538f" strokeWidth="24" />
            <circle cx="505" cy="65" r="44" fill="#8ea99a" />
            <circle cx="65" cy="72" r="35" fill="#8ea99a" />
            <path d="M275 30h62v45h-62z M400 215h70v44h-70z" fill="#f4ca83" opacity=".68" />
          </svg>
        )}
        {options.map((option, index) => (
          <button
            type="button"
            className={isMap ? `map-point map-point-${index}` : "venue-choice"}
            key={option}
            aria-pressed={selected.includes(option)}
            onClick={() => onSelect(option)}
          >
            {isMap ? (
              <svg className="map-pin-svg" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M12 2 C8.1 2 5 5.1 5 9 C5 14.2 12 22 12 22 C12 22 19 14.2 19 9 C19 5.1 15.9 2 12 2 Z"
                  fill="#f4ca83"
                  stroke="#292543"
                  strokeWidth="1.8"
                />
                <circle cx="12" cy="9" r="2.6" fill="#292543" />
              </svg>
            ) : (
              <OptionIcon option={option} />
            )}
            <span>{optionLabel(option)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
