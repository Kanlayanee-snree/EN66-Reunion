export type ThemeVisualKind = "starry" | "campus" | "festival" | "minimal" | "custom" | "none";

export function resolveThemeVisual(theme?: string): ThemeVisualKind {
  const trimmed = theme?.trim() ?? "";
  if (!trimmed || trimmed === "ไม่เจาะจง") return "none";
  if (trimmed === "คืนดาว") return "starry";
  if (trimmed === "ย้อนวันเรียน") return "campus";
  if (trimmed === "เทศกาลสีสัน") return "festival";
  if (trimmed === "เรียบง่าย") return "minimal";
  return "custom";
}

function ThemeDecorSvg({ kind }: { kind: ThemeVisualKind }) {
  if (kind === "starry") {
    return (
      <svg className="theme-decor-svg" viewBox="0 0 600 110" aria-hidden="true">
        <path d="M20 14 Q160 72 300 18 Q440 72 580 14" fill="none" stroke="#f4ca83" strokeWidth="2.5" strokeDasharray="6 6" opacity=".72" />
        <circle cx="300" cy="44" r="20" fill="#f4ca83" opacity=".88" />
        <circle cx="308" cy="40" r="16" fill="#292543" />
        <polygon points="110,32 114,42 125,43 117,49 119,60 110,54 101,60 103,49 95,43 106,42" fill="#f4ca83" />
        <polygon points="490,32 494,42 505,43 497,49 499,60 490,54 481,60 483,49 475,43 486,42" fill="#f4ca83" />
        <circle cx="215" cy="64" r="4" fill="#fff0d9" />
        <circle cx="385" cy="64" r="4" fill="#fff0d9" />
      </svg>
    );
  }
  if (kind === "campus") {
    return (
      <svg className="theme-decor-svg" viewBox="0 0 600 110" aria-hidden="true">
        <path d="M10 18 Q300 68 590 18" fill="none" stroke="#f4ca83" strokeWidth="2.5" />
        <polygon points="65,28 95,33 78,60" fill="#8272b3" stroke="#f4ca83" strokeWidth="1.5" />
        <polygon points="145,40 175,43 158,72" fill="#f4ca83" />
        <polygon points="235,48 265,50 249,78" fill="#a99bd5" stroke="#fff0d9" strokeWidth="1.5" />
        <polygon points="335,50 365,48 351,78" fill="#8272b3" stroke="#f4ca83" strokeWidth="1.5" />
        <polygon points="425,43 455,40 442,72" fill="#f4ca83" />
        <polygon points="505,33 535,28 522,60" fill="#a99bd5" stroke="#fff0d9" strokeWidth="1.5" />
        <circle cx="300" cy="40" r="14" fill="none" stroke="#f4ca83" strokeWidth="3" strokeDasharray="5 3" />
      </svg>
    );
  }
  if (kind === "festival") {
    return (
      <svg className="theme-decor-svg" viewBox="0 0 600 110" aria-hidden="true">
        <path d="M15 20 Q155 68 300 22 Q445 68 585 20" fill="none" stroke="#fff0d9" strokeWidth="2.5" />
        {[85, 165, 245, 355, 435, 515].map((cx, i) => (
          <circle key={cx} cx={cx} cy={i % 2 === 0 ? 48 : 38} r="12" fill={["#f4ca83", "#bca9db", "#f09a9b", "#8ea99a", "#f4ca83", "#bca9db"][i]} stroke="#231e30" strokeWidth="2" />
        ))}
      </svg>
    );
  }
  if (kind === "minimal") {
    return (
      <svg className="theme-decor-svg" viewBox="0 0 600 110" aria-hidden="true">
        <path d="M80 28 H520" stroke="#f4ca83" strokeWidth="2" opacity=".7" />
        <circle cx="300" cy="28" r="7" fill="#fff0d9" stroke="#f4ca83" strokeWidth="2" />
        <path d="M120 44 H480" stroke="#a99bd5" strokeWidth="1.5" opacity=".5" />
      </svg>
    );
  }
  if (kind === "custom") {
    return (
      <svg className="theme-decor-svg" viewBox="0 0 600 110" aria-hidden="true">
        <rect x="48" y="18" width="504" height="68" rx="14" fill="none" stroke="#f4ca83" strokeWidth="2" strokeDasharray="8 5" opacity=".75" />
        <polygon points="78,24 81,31 89,32 83,37 85,45 78,40 71,45 73,37 67,32 75,31" fill="#f4ca83" opacity=".8" />
        <polygon points="522,24 525,31 533,32 527,37 529,45 522,40 515,45 517,37 511,32 519,31" fill="#f4ca83" opacity=".8" />
      </svg>
    );
  }
  return (
    <svg className="theme-decor-svg" viewBox="0 0 600 110" aria-hidden="true">
      <circle cx="150" cy="30" r="5" fill="#f4ca83" opacity=".55" />
      <circle cx="300" cy="24" r="6" fill="#fff0d9" opacity=".55" />
      <circle cx="450" cy="30" r="5" fill="#f4ca83" opacity=".55" />
    </svg>
  );
}

/** Composable entrance-stage decoration overlay responding to the chosen theme. */
export function ThemeStageOverlay({ theme }: { theme?: string }) {
  const kind = resolveThemeVisual(theme);
  const label = theme?.trim();
  return (
    <div
      className="theme-stage-overlay"
      data-theme-visual={kind}
      data-theme-atmosphere={kind}
      aria-hidden="true"
    >
      <div className={`theme-stage-wash theme-wash-${kind}`} />
      <ThemeDecorSvg kind={kind} />
      {label && label !== "ไม่เจาะจง" && (
        <div className="theme-stage-marquee">
          <span>✦ {label} ✦</span>
        </div>
      )}
    </div>
  );
}

/** Live visual entrance marquee previewing theme decorations and truthful signage. */
export function ThemePreviewCard({ text }: { text: string }) {
  const kind = resolveThemeVisual(text);
  const trimmed = text.trim();
  return (
    <div className={`theme-preview theme-preview-${kind}`} data-theme-visual={kind} aria-label="ตัวอย่างป้ายธีมสมมติ">
      <small>ป้ายธีมหน้างาน</small>
      <strong>{trimmed || "ไอเดียของคุณจะปรากฏตรงนี้"}</strong>
      <span className="theme-preview-note">
        {kind === "custom"
          ? "แสดงชื่อธีมของคุณบนป้ายหน้างาน พร้อมแสงไฟต้อนรับมาตรฐาน"
          : kind === "none"
            ? "เปิดประตูต้อนรับด้วยแสงไฟอบอุ่นแบบมาตรฐาน"
            : "เปลี่ยนการตกแต่งซุ้มประตูตามบรรยากาศที่เลือก"}
      </span>
    </div>
  );
}
