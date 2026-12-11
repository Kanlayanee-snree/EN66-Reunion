import { sampleRankings, type PopularityRanking } from "./dream";
import type { PublicPopularityResponse } from "../server/popularity";

const THEME_MOODS: Record<string, { icon: string; subtitle: string; swatches: [string, string, string] }> = {
  คืนดาว: { icon: "✦", subtitle: "แสงดาวอบอุ่น โรแมนติก", swatches: ["#292543", "#8272b3", "#f4ca83"] },
  ย้อนวันเรียน: { icon: "⚙", subtitle: "กลิ่นอายวิศวะ & ภาพเก่า", swatches: ["#3d3560", "#a99bd5", "#fff0d9"] },
  เทศกาลสีสัน: { icon: "◈", subtitle: "สดใส สนุก คึกคักทั้งคืน", swatches: ["#5a3f7a", "#e6a1bb", "#f4ca83"] },
  เรียบง่าย: { icon: "○", subtitle: "มินิมอล อบอุ่น สบายตา", swatches: ["#352f54", "#c9bedf", "#fff4e4"] },
};

/** Reusable presentation for future genuine popular-vote rankings; clearly marks synthetic sample previews. */
export function PopularResultsCard({
  ranking,
  title = "แนวโน้มที่เพื่อน ๆ สนใจ",
  customSample,
}: {
  ranking: PopularityRanking;
  title?: string;
  customSample?: string;
}) {
  const isReal = ranking.source === "respondents";
  return (
    <aside className="popular-results-card" data-ranking-source={ranking.source} aria-label={title}>
      <header>
        <strong>{title}</strong>
        <span className="popular-results-badge">
          {isReal ? `จากผู้ตอบ ${ranking.respondentTotal} คน` : "ข้อมูลตัวอย่างสมมติ · ยังไม่ใช่ผลโหวตจริง"}
        </span>
      </header>
      <ol className="popular-results-list">
        {ranking.items.map((item, idx) => {
          const pct = isReal && "respondentCount" in item && ranking.respondentTotal > 0
            ? Math.round((item.respondentCount / ranking.respondentTotal) * 100)
            : null;
          return (
            <li key={item.value}>
              <span className="popular-rank">#{idx + 1}</span>
              <span className="popular-label">{item.value}</span>
              {pct !== null && <span className="popular-pct">{pct}%</span>}
            </li>
          );
        })}
      </ol>
      {customSample && <p className="popular-custom-note">ไอเดียเพิ่มเติมที่ระบุ: “{customSample}”</p>}
    </aside>
  );
}

/** Interactive illustrated mood-board theme selector with editable suggestions, custom input, and no-preference option. */
export function ThemeControls({
  value,
  onChange,
  prompt,
  popularity,
}: {
  value: string;
  onChange: (value: string) => void;
  prompt: string;
  popularity?: PublicPopularityResponse | null;
}) {
  const realStatsMap = new Map(
    popularity?.status === "ok"
      ? popularity.items.map((item) => [item.value, item])
      : [],
  );
  return (
    <>
      <div className="ranking-suggestions theme-suggestions-block" data-theme-moodboard="true" data-popularity-source={popularity ? popularity.status : "sample"}>
        <h3>เพื่อน ๆ คุณสนใจสิ่งนี้</h3>
        <p className="dream-hint">
          {popularity
            ? popularity.status === "ok"
              ? `ชุดสถิติคงที่ ณ ${new Date(popularity.generatedAt).toLocaleDateString("th-TH",{timeZone:"Asia/Bangkok"})} · ผู้ตอบข้อนี้ ${popularity.answeredCount} คน · เลือกแล้วแก้ข้อความเองได้`
              : `ยังไม่มีชุดสถิติที่เผยแพร่ได้ · กลุ่มย่อยต้องผ่านเกณฑ์ ${popularity.minRespondents} คนขึ้นไป · เลือกไอเดียตัวอย่างด้านล่างหรือพิมพ์เองได้`
            : "ข้อมูลตัวอย่างเพื่อจุดประกายไอเดีย (ข้อมูลสมมติ ไม่ใช่ผลโหวตจริง) · เลือกแล้วแก้ข้อความเองได้"}
        </p>
        <ol className="theme-option-grid">
          {(popularity?.status === "ok" ? popularity.items.filter(item=>item.value!=="ไม่เจาะจง") : sampleRankings.themes.items).map((item) => {
            const mood = THEME_MOODS[item.value];
            const stat = realStatsMap.get(item.value);
            return (
              <li key={item.value}>
                <button
                  type="button"
                  className="theme-mood-card"
                  aria-label={item.value}
                  aria-pressed={value.trim() === item.value}
                  onClick={() => onChange(item.value)}
                >
                  {mood && (
                    <span className="theme-mood-swatches" aria-hidden="true">
                      <span className="theme-mood-icon">{mood.icon}</span>
                      {mood.swatches.map((hex) => (
                        <i key={hex} style={{ background: hex }} />
                      ))}
                    </span>
                  )}
                  <strong className="theme-mood-name">{item.value}</strong>
                  {stat ? (
                    <small className="theme-mood-sub" data-popularity-stat="true">
                      {stat.percentage}% ({stat.respondentCount} คน)
                    </small>
                  ) : (
                    mood && <small className="theme-mood-sub" aria-hidden="true">{mood.subtitle}</small>
                  )}
                </button>
              </li>
            );
          })}
          <li className="theme-option-full">
            <button
              type="button"
              aria-pressed={value.trim() === "ไม่เจาะจง"}
              onClick={() => onChange("ไม่เจาะจง")}
            >
              ไม่เจาะจง
            </button>
          </li>
        </ol>
      </div>
      <textarea
        aria-label={prompt}
        maxLength={120}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="พิมพ์ธีมของคุณเองได้เลย"
      />
    </>
  );
}
