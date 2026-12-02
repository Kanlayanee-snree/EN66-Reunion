import Image from "next/image";

type VenuePlannerProps = {
  kind: "venue" | "area" | "transport";
  options: readonly string[];
  selected: readonly string[];
  onSelect: (value: string) => void;
};

const venueCaptions: Record<string, string> = {
  ห้องจัดเลี้ยงโรงแรม: "ห้องจัดเลี้ยงสมมติ มีพื้นที่โต๊ะและเวที",
  ร้านอาหารเหมาทั้งร้าน: "ร้านอาหารสมมติ มีโต๊ะให้นั่งคุยกัน",
  สถานที่แสดงดนตรี: "สถานที่ดนตรีสมมติ มีเวทีและพื้นที่ฟังเพลง",
  พื้นที่จัดงานกลางแจ้ง: "พื้นที่กลางแจ้งสมมติ มีสวนและแสงไฟ",
};
const venueImages: Record<string, string> = {
  ห้องจัดเลี้ยงโรงแรม: "/images/phase3/venue-hotel-v1.png",
  ร้านอาหารเหมาทั้งร้าน: "/images/phase3/venue-restaurant-v1.png",
  สถานที่แสดงดนตรี: "/images/phase3/venue-music-v1.png",
  พื้นที่จัดงานกลางแจ้ง: "/images/phase3/venue-outdoor-v1.png",
};
const travelIdeas: Record<string, string> = {
  รถสาธารณะ: "ลองนึกถึงจุดนัดพบใกล้ขนส่งสาธารณะ",
  รถส่วนตัว: "ลองนึกถึงการวางแผนที่จอดรถ",
  ไปกับเพื่อน: "ลองนึกถึงการนัดพบเพื่อนก่อนเดินทาง",
};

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

function VenuePreview({ choice }: { choice: string }) {
  const caption = venueCaptions[choice];
  if (!caption) return <p>คุณยังไม่ต้องตัดสินใจเรื่องสถานที่</p>;
  return (
    <figure className="venue-preview">
      <Image
        className="venue-preview-art"
        src={venueImages[choice]}
        alt={caption}
        width={1672}
        height={941}
        sizes="(max-width: 700px) 90vw, 500px"
      />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** Choices represent preferences, not real bookings or geographic routes. */
export function VenuePlanner({ kind, options, selected, onSelect }: VenuePlannerProps) {
  const isMap = kind === "area";
  return (
    <div className={`venue-planner venue-planner-${kind}`}>
      <p>
        {isMap
          ? "แผนที่สมมติ ไม่ใช่เส้นทางจริง คุณเลือกพื้นที่ที่สะดวกได้"
          : kind === "venue"
            ? "สถานที่ทั้งหมดเป็นเพียงตัวอย่างสมมติ คุณเลือกบรรยากาศที่ชอบได้"
            : "คุณเลือกวิธีเดินทางที่สะดวก โดยยังไม่มีเส้นทางหรือสถานที่จริง"}
      </p>
      {kind === "venue" && selected[0] && <VenuePreview choice={selected[0]} />}
      {kind === "transport" && selected[0] && (
        <div className="travel-preview" aria-label="ภาพการเดินทางสมมติ">
          <strong>ภาพการเดินทางสมมติ</strong>
          {travelIdeas[selected[0]] ? (
            <>
              <svg viewBox="0 0 360 52" aria-hidden="true">
                <path d="M26 28 H334" fill="none" stroke="#f4ca83" strokeWidth="3" strokeDasharray="7 8" />
                <circle cx="26" cy="28" r="9" fill="#fff0d9" stroke="#292543" strokeWidth="2" />
                <circle cx="180" cy="28" r="11" fill="#8272b3" stroke="#f4ca83" strokeWidth="2" />
                <circle cx="334" cy="28" r="9" fill="#f4ca83" stroke="#292543" strokeWidth="2" />
                <polygon points="180,19 182,25 188,26 183,30 185,36 180,32 175,36 177,30 172,26 178,25" fill="#fff0d9" />
              </svg>
              <p>{travelIdeas[selected[0]]}</p>
            </>
          ) : (
            <p>คุณยังไม่ต้องเลือกวิธีเดินทาง</p>
          )}
          <small>ภาพสมมติ ไม่ใช่เส้นทางหรือบริการจริง</small>
        </div>
      )}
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
            <span>{option}</span>
          </button>
        ))}
      </div>
      {selected[0] && (
        <p className="venue-feedback" role="status">
          คุณเลือก: {selected[0]}
        </p>
      )}
    </div>
  );
}
