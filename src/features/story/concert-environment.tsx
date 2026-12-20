import Image from "next/image";
import type { CSSProperties } from "react";

const colors: Record<string, string> = {
  ป๊อป: "#f3a6bd",
  ร็อก: "#e5a36a",
  อินดี้: "#a99bd5",
  ฮิปฮอป: "#c99ad4",
  ลูกทุ่ง: "#f4ca83",
  อิเล็กทรอนิกส์: "#90b9ca",
  ไม่เจาะจง: "#f4ca83",
};

type ConcertMode = "band" | "dj" | "karaoke" | "quiet";

function resolveConcertMode(performance?: string): ConcertMode {
  if (performance === "ดีเจ") return "dj";
  if (performance === "คาราโอเกะ") return "karaoke";
  if (performance === "ไม่มีคอนเสิร์ต") return "quiet";
  return "band";
}

const MODE_LABELS: Record<ConcertMode, string> = {
  band: "วงดนตรีสด",
  dj: "DJ SET · บูธเปิดแผ่น",
  karaoke: "คาราโอเกะกับเพื่อน",
  quiet: "บรรยากาศคุยสบาย · ไม่มีคอนเสิร์ต",
};

/** Unified concert stage scene with grounded performers, mode-specific equipment, and aligned spotlights. */
export function ConcertEnvironment({
  genres = [],
  performance,
  artists = [],
}: {
  genres?: readonly string[];
  performance?: string;
  artists?: readonly string[];
}) {
  const genre = genres[genres.length - 1] ?? "";
  const mode = resolveConcertMode(performance);
  const beamColor = mode === "quiet" ? "#a99bd5" : (colors[genre] ?? "#f4ca83");
  const isLive = mode !== "quiet";
  const badgeText = performance === "การแสดงนักศึกษา" ? "การแสดงนักศึกษา" : MODE_LABELS[mode];

  return (
    <div
      className={`concert-environment concert-environment-ambient concert-stage-viewport concert-fullbleed concert-mode-${mode}`}
      role="region"
      aria-label="เวทีคอนเสิร์ต"
      data-concert-fullbleed="true"
      data-genre={genre}
      data-performance={performance ?? ""}
      data-concert-mode={mode}
      style={{ "--concert-light": beamColor } as CSSProperties}
    >
      <div className="concert-beams" aria-hidden="true" />
      <div className="concert-screen concert-header-compact">
        <div className="concert-header-row">
          <strong>✦ เวทีคอนเสิร์ต{genre ? ` · ${genre}` : ""}</strong>
          <span className="concert-mode-badge">{badgeText}</span>
        </div>
        {artists.length > 0 && (
          <ol className="concert-artist-wishlist" data-artist-wishlist="true" aria-label="รายชื่อศิลปินในฝัน">
            {artists.map((artistName, index) => (
              <li data-artist-rank={index + 1} key={`${index}-${artistName}`}>
                <span className="artist-rank-pill">#{index + 1}</span>
                <span>{artistName}</span>
              </li>
            ))}
          </ol>
        )}
        <small>{artists.length > 0 ? "รายชื่อศิลปินในฝันคืนนี้" : "เวทีคอนเสิร์ตคืนนี้"}</small>
      </div>
      {isLive && (
        <div className="concert-performers concert-stage-deck" data-concert-performers={mode} aria-hidden="true">
          {(mode === "band" || mode === "karaoke") && (
            <div className="concert-performer concert-performer-lead">
              <Image
                src={mode === "karaoke" ? "/images/npc/m9b-v3/note/offer_mic.webp" : "/images/npc/m9b-v3/note/sing_cheer.webp"}
                alt=""
                width={220}
                height={320}
                unoptimized
              />
              <span className="concert-performer-shadow" />
            </div>
          )}
          {mode === "karaoke" && (
            <svg className="concert-equipment concert-karaoke-stand" data-concert-equipment="karaoke-stand" viewBox="0 0 130 150">
              <rect x="22" y="18" width="86" height="54" rx="8" fill="#1e1936" stroke="#f4ca83" strokeWidth="2.8" />
              <line x1="36" y1="38" x2="94" y2="38" stroke="#f4ca83" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="36" y1="52" x2="78" y2="52" stroke="#bca9db" strokeWidth="3" strokeLinecap="round" />
              <line x1="65" y1="72" x2="65" y2="132" stroke="#f4ca83" strokeWidth="4.5" strokeLinecap="round" />
              <ellipse cx="65" cy="136" rx="34" ry="8" fill="#2d254a" stroke="#f4ca83" strokeWidth="2.2" />
            </svg>
          )}
          {(mode === "band" || mode === "dj") && (
            <div className={`concert-performer concert-performer-side${mode === "dj" ? " concert-performer-dj" : ""}`}>
              <Image
                src="/images/npc/m9b-v3/prae/invite_dance.webp"
                alt=""
                width={220}
                height={320}
                unoptimized
              />
              {mode === "dj" && (
                <svg className="concert-equipment concert-dj-console" data-concert-equipment="dj-console" viewBox="0 0 280 124">
                  {/* Grounded full-width DJ workstation table + decks + mixer + glowing facade */}
                  <rect x="18" y="96" width="12" height="22" rx="3" fill="#1d1833" stroke="#f4ca83" strokeWidth="1.8" />
                  <rect x="250" y="96" width="12" height="22" rx="3" fill="#1d1833" stroke="#f4ca83" strokeWidth="1.8" />
                  <rect x="10" y="16" width="260" height="84" rx="11" fill="#221c3b" stroke="#f4ca83" strokeWidth="2.8" />
                  <rect x="18" y="22" width="244" height="32" rx="6" fill="#352c59" />
                  <circle cx="62" cy="38" r="18" fill="#17122b" stroke="#f4ca83" strokeWidth="2.4" />
                  <circle cx="62" cy="38" r="9" fill="none" stroke="#bca9db" strokeWidth="1.2" opacity=".7" />
                  <circle cx="62" cy="38" r="4" fill="#f4ca83" />
                  <circle cx="218" cy="38" r="18" fill="#17122b" stroke="#f4ca83" strokeWidth="2.4" />
                  <circle cx="218" cy="38" r="9" fill="none" stroke="#bca9db" strokeWidth="1.2" opacity=".7" />
                  <circle cx="218" cy="38" r="4" fill="#f4ca83" />
                  <rect x="102" y="26" width="76" height="24" rx="4" fill="#1e1836" stroke="#bca9db" strokeWidth="1.5" />
                  <rect x="112" y="32" width="8" height="12" rx="1.5" fill="#f3a6bd" />
                  <rect x="128" y="30" width="8" height="14" rx="1.5" fill="#f4ca83" />
                  <rect x="144" y="34" width="8" height="10" rx="1.5" fill="#90b9ca" />
                  <rect x="160" y="31" width="8" height="13" rx="1.5" fill="#bca9db" />
                  <rect x="26" y="62" width="228" height="28" rx="6" fill="#2b234d" stroke="#f4ca83" strokeWidth="1.6" />
                  <text x="140" y="80" textAnchor="middle" fill="#f4ca83" fontSize="12" fontWeight="700" letterSpacing="2.4">ENGR66 · DJ WORKSTATION</text>
                </svg>
              )}
              <span className="concert-performer-shadow" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
