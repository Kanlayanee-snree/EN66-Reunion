/** Non-interactive illustrated world visuals for M13.5A optional story questions (Scene 5 facilities, Scene 7 partner, Scene 9 closing). */

function FacilityIcon({ kind }: { kind: string }) {
  if (kind === "ที่นั่งพัก") {
    return (
      <svg viewBox="0 0 40 40" className="optional-visual-svg" aria-hidden="true">
        <rect x="7" y="16" width="26" height="12" rx="4" fill="#6f5fa0" stroke="#f4ca83" strokeWidth="2" />
        <path d="M10 16 V11 Q10 8 14 8 H26 Q30 8 30 11 V16" fill="#4e4278" stroke="#f4ca83" strokeWidth="2" />
        <path d="M11 28 V34 M29 28 V34" stroke="#f4ca83" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "พื้นที่เงียบ") {
    return (
      <svg viewBox="0 0 40 40" className="optional-visual-svg" aria-hidden="true">
        <circle cx="20" cy="20" r="13" fill="#322a54" stroke="#f4ca83" strokeWidth="2" />
        <path d="M23 11 A9 9 0 1 0 29 25 A7 7 0 1 1 23 11 Z" fill="#f4ca83" />
        <circle cx="27" cy="14" r="1.8" fill="#fff0d9" />
      </svg>
    );
  }
  if (kind === "จุดชาร์จ") {
    return (
      <svg viewBox="0 0 40 40" className="optional-visual-svg" aria-hidden="true">
        <rect x="10" y="7" width="20" height="26" rx="4" fill="#322a54" stroke="#f4ca83" strokeWidth="2" />
        <path d="M22 11 L15 21 H20 L18 29 L25 19 H20 Z" fill="#f4ca83" />
      </svg>
    );
  }
  if (kind === "ห้องน้ำเข้าถึงได้") {
    return (
      <svg viewBox="0 0 40 40" className="optional-visual-svg" aria-hidden="true">
        <rect x="7" y="7" width="26" height="26" rx="6" fill="#322a54" stroke="#f4ca83" strokeWidth="2" />
        <circle cx="20" cy="13.5" r="3" fill="#fff0d9" />
        <path d="M14 20 H26 M20 18 V27 M16 27 H24" stroke="#f4ca83" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" className="optional-visual-svg" aria-hidden="true">
      <circle cx="20" cy="20" r="11" fill="#322a54" stroke="#bca9db" strokeWidth="2" strokeDasharray="4 3" />
      <circle cx="20" cy="20" r="3" fill="#f4ca83" />
    </svg>
  );
}

/** Scene 5 — Facilities: non-interactive illustrated amenity showcase distinct from zone exploration. */
export function FacilitiesStageVisual({ selected }: { selected: readonly string[] }) {
  const items = selected.filter((item) => item !== "ไม่มีเพิ่มเติม");
  const isNone = selected.includes("ไม่มีเพิ่มเติม");
  return (
    <section className="optional-stage-card facilities-stage-visual" data-facilities-stage="true" aria-label="สิ่งอำนวยความสะดวกในงานสมมติ">
      <header className="optional-stage-header">
        <strong>มุมอำนวยความสะดวกในงาน</strong>
        <small>แยกจากการแวะสำรวจโซน · แสดงสิ่งที่คุณให้ความสำคัญ</small>
      </header>
      {items.length > 0 ? (
        <ul className="facilities-prop-grid">
          {items.map((item) => (
            <li key={item} className="facilities-prop-item" data-facility-item={item}>
              <FacilityIcon kind={item} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="optional-stage-empty">
          {isNone ? "ใช้สิ่งอำนวยความสะดวกมาตรฐานของงาน" : "เลือกสิ่งอำนวยความสะดวกด้านล่างเพื่อจัดวางในบรรยากาศงาน"}
        </p>
      )}
    </section>
  );
}

type PartnerVibe = "old" | "new" | "imagined" | "random" | "cheer" | "neutral";

function resolvePartnerVibe(choice?: string): { vibe: PartnerVibe; title: string; subtitle: string } {
  if (choice === "เพื่อนเก่า") return { vibe: "old", title: "ร่วมทีมกับเพื่อนเก่า", subtitle: "มุมโต๊ะคุ้นเคย เล่าเรื่องสมัยเรียนไปทำภารกิจไป" };
  if (choice === "เพื่อนใหม่") return { vibe: "new", title: "ทำความรู้จักเพื่อนใหม่ข้ามสาขา", subtitle: "เปิดวงคุยใหม่ในบรรยากาศสบาย ๆ" };
  if (choice === "คนพิเศษในจินตนาการ") return { vibe: "imagined", title: "ช่วงเวลาหวานในจินตนาการ", subtitle: "เรื่องสมมติเบา ๆ ใต้แสงไฟงานคืนดาว" };
  if (choice === "สุ่มคู่") return { vibe: "random", title: "สุ่มคู่ทำภารกิจร่วมกัน", subtitle: "ลุ้นเพื่อนร่วมทีมแบบไม่คาดเดา" };
  if (choice === "ขอเชียร์อยู่ข้าง ๆ") return { vibe: "cheer", title: "ส่งกำลังใจจากมุมสบาย ๆ", subtitle: "สนุกได้เต็มที่โดยไม่ต้องลงสนามเอง" };
  return { vibe: "neutral", title: "จังหวะการร่วมกิจกรรมของคุณ", subtitle: "เลือกแบบที่สบายใจ หรือข้ามได้ทุกเมื่อ" };
}

/** Scene 7 — Partner: warm, lightweight illustrated companion vignette without assuming real relationships. */
export function PartnerStageVisual({ choice }: { choice?: string }) {
  const { vibe, title, subtitle } = resolvePartnerVibe(choice);
  return (
    <figure className={`optional-stage-card partner-stage-visual partner-vibe-${vibe}`} data-partner-vibe={vibe} aria-label={title}>
      <svg className="partner-vibe-art" viewBox="0 0 280 96" aria-hidden="true">
        <defs>
          <radialGradient id="en66-partner-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f4ca83" stopOpacity=".42" />
            <stop offset="100%" stopColor="#f4ca83" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="140" cy="54" rx="110" ry="38" fill="url(#en66-partner-glow)" />
        {vibe === "cheer" ? (
          <>
            <circle cx="140" cy="36" r="14" fill="#bca9db" stroke="#f4ca83" strokeWidth="2" />
            <path d="M118 76 Q140 54 162 76" fill="#4b4275" stroke="#f4ca83" strokeWidth="2" />
            <polygon points="184,24 187,31 195,32 189,37 191,44 184,40 177,44 179,37 173,32 181,31" fill="#f4ca83" />
          </>
        ) : (
          <>
            <circle cx="108" cy="38" r="13" fill="#bca9db" stroke="#f4ca83" strokeWidth="2" />
            <path d="M88 76 Q108 56 128 76" fill="#4b4275" stroke="#f4ca83" strokeWidth="2" />
            <circle cx="172" cy="38" r="13" fill="#e8d8f6" stroke="#f4ca83" strokeWidth="2" />
            <path d="M152 76 Q172 56 192 76" fill="#5e4f8c" stroke="#f4ca83" strokeWidth="2" />
            <path d="M126 48 Q140 34 154 48" fill="none" stroke="#f4ca83" strokeWidth="2.2" strokeDasharray={vibe === "random" ? "4 4" : undefined} />
          </>
        )}
      </svg>
      <figcaption>
        <strong>{title}</strong>
        <span>{subtitle}</span>
      </figcaption>
    </figure>
  );
}

/** Scene 9 — Closing: reflects selected closing finale preferences warmly in the farewell twilight environment. */
export function ClosingStageVisual({ selected }: { selected: readonly string[] }) {
  return (
    <section className="optional-stage-card closing-stage-visual" data-closing-stage="true" aria-label="บรรยากาศช่วงปิดท้ายที่เลือก">
      <header className="optional-stage-header">
        <strong>ภาพส่งท้ายคืนรวมรุ่นในฝัน</strong>
        <small>แสงไฟช่วงสุดท้ายก่อนแยกย้าย · 21:55</small>
      </header>
      {selected.length > 0 ? (
        <ul className="closing-finale-list">
          {selected.map((item) => (
            <li key={item} className="closing-finale-chip" data-closing-item={item}>
              <span aria-hidden="true">✦</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="optional-stage-empty">เลือกช่วงเวลาส่งท้ายที่อยากให้เกิดขึ้นก่อนจบคืนนี้</p>
      )}
    </section>
  );
}
