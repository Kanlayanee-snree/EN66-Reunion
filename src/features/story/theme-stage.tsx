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

function RoomDecor({kind}:{kind:ThemeVisualKind}) {
  return <svg className="theme-room-decor" viewBox="0 0 900 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    {kind === "starry" && <><g data-decoration="hanging-stars" fill="#f4ca83" stroke="#fff0d9" strokeWidth="2">{[100,230,650,790].map((x,i)=><g key={x} transform={`translate(${x} ${65+i%2*48})`}><path d="M0 -36 V-12" fill="none"/><path d="M0 -10 L5 1 L17 2 L8 10 L11 23 L0 16 L-11 23 L-8 10 L-17 2 L-5 1 Z"/></g>)}</g><g data-decoration="moon"><circle cx="450" cy="90" r="38" fill="#f4ca83"/><circle cx="465" cy="76" r="34" fill="#51466d"/></g></>}
    {kind === "campus" && <><g data-decoration="memory-photos" fill="#fff0d9" stroke="#f4ca83" strokeWidth="4"><rect x="45" y="170" width="95" height="85" transform="rotate(-7 90 210)"/><rect x="760" y="170" width="95" height="85" transform="rotate(7 810 210)"/><path d="M58 230 l25 -25 18 14 18 -22 12 33 M775 229 l20 -25 18 18 20 -28 13 35" fill="none" stroke="#8272b3"/></g><g data-decoration="engineering" transform="translate(425 48)" fill="none" stroke="#f4ca83" strokeWidth="7"><circle cx="25" cy="25" r="22" strokeDasharray="9 5"/><path d="M25 3 v44 M3 25 h44"/></g></>}
    {kind === "festival" && <><g data-decoration="ribbons" fill="none" strokeWidth="8"><path d="M0 45 Q220 165 450 50 T900 45" stroke="#f4ca83"/><path d="M0 70 Q220 190 450 75 T900 70" stroke="#e6a1bb"/></g><g data-decoration="balloons" stroke="#fff0d9" strokeWidth="2">{[55,100,800,845].map((x,i)=><g key={x}><ellipse cx={x} cy={155+i%2*35} rx="22" ry="29" fill={["#bca9db","#f4ca83","#e6a1bb","#8ea99a"][i]}/><path d={`M${x} ${184+i%2*35} q-15 40 0 70`} fill="none"/></g>)}</g></>}
    {kind === "minimal" && <><g data-decoration="flowers" fill="#fff0d9" stroke="#f4ca83" strokeWidth="2">{[80,820].map(x=><g key={x} transform={`translate(${x} 300)`}><path d="M0 35 V-8" stroke="#8ea99a"/><circle cx="0" cy="0" r="12"/><circle cx="-12" cy="0" r="9"/><circle cx="12" cy="0" r="9"/><circle cx="0" cy="-12" r="9"/><circle cx="0" cy="12" r="9"/></g>)}</g><g data-decoration="warm-lights" fill="#f4ca83">{[230,340,560,670].map(x=><circle key={x} cx={x} cy="45" r="5"/>)}</g></>}
  </svg>;
}

export type AtmosphereMood = "lively" | "cozy" | "balanced" | "neutral";

export function resolveAtmosphereMood(atmosphere?: string): AtmosphereMood {
  if (atmosphere === "คึกคัก") return "lively";
  if (atmosphere === "สบาย ๆ") return "cozy";
  if (atmosphere === "ผสมกัน") return "balanced";
  return "neutral";
}

/** Composable entrance-stage decoration overlay responding to the chosen theme and atmosphere mood. */
export function ThemeStageOverlay({ theme, atmosphere }: { theme?: string; atmosphere?: string }) {
  const kind = resolveThemeVisual(theme);
  const mood = resolveAtmosphereMood(atmosphere);
  const label = theme?.trim();
  return (
    <div
      className={`theme-stage-overlay theme-mood-${mood}`}
      data-theme-visual={kind}
      data-theme-atmosphere={kind}
      data-atmosphere-mood={mood}
      aria-hidden="true"
    >
      <div className={`theme-stage-wash theme-wash-${kind} theme-mood-wash-${mood}`} />
      <ThemeDecorSvg kind={kind} />
      <RoomDecor key={kind} kind={kind} />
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
