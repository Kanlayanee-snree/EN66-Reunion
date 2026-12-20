import { useState } from "react";
import { AvatarRenderer } from "../avatar/avatar-renderer";
import type { AvatarConfig } from "../avatar/config";
import type { FutureResult } from "./dream";
import { personas } from "./persona-catalog";
import { PersonaPortrait } from "./personality-card";
import { getOracleReading, getOracleReadings, pickNextOracleIndex } from "./oracle-readings";
import { downloadOracleCard, shareOrDownloadOracleCard, type ExportFormat } from "./result-export";
import { ThaiText } from "./thai-text";

type OracleBoothProps = {
  personaCard: FutureResult["personaCard"];
  avatar: AvatarConfig;
  inline?: boolean;
  onComplete?: () => void;
};

/**
 * Interactive ENGR66 Oracle Tarot Card (`ซุ้มลึกลับ`): rendered directly on the summary page
 * as a single large, borderless, centered tarot card with 3D shadow and iridescent diagonal light sweep.
 * Tapping the card deterministically reveals the player's ENGR66 Oracle Card fortune.
 */
export function OracleBooth({ personaCard, avatar, inline = true, onComplete }: OracleBoothProps) {
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [readingIndex, setReadingIndex] = useState<number>(0);
  const [shareMenuOpen, setShareMenuOpen] = useState(false);
  const [oracleSaveMessage, setOracleSaveMessage] = useState("");
  const profile = personaCard.personaId
    ? personas.find((item) => item.id === personaCard.personaId)
    : undefined;
  const totalReadings = getOracleReadings(profile?.id ?? null).length;
  const activeReading = getOracleReading(profile?.id ?? null, readingIndex);

  async function handleOracleShare(format: ExportFormat, mode: "download" | "share") {
    try {
      setOracleSaveMessage("");
      if (mode === "share") {
        const outcome = await shareOrDownloadOracleCard(profile?.id ?? null, personaCard.persona ?? null, format, readingIndex);
        setOracleSaveMessage(outcome === "shared" ? "เปิดหน้าต่างแชร์เรียบร้อย" : "บันทึกรูปไพ่ดวงลงเครื่องแล้ว");
      } else {
        await downloadOracleCard(profile?.id ?? null, personaCard.persona ?? null, format, readingIndex);
        setOracleSaveMessage(format === "9:16" ? "บันทึกรูปไพ่ดวง IG Story (9:16) แล้ว" : "บันทึกรูปไพ่ดวงโพสต์ (4:5) แล้ว");
      }
      setShareMenuOpen(false);
    } catch {
      setOracleSaveMessage("ไม่สามารถสร้างภาพได้ในเบราว์เซอร์นี้ กรุณาลองอีกครั้ง");
    }
  }

  return (
    <section
      className={`oracle-booth${inline ? " is-inline-summary" : ""}`}
      data-oracle-booth="true"
      data-oracle-revealed={pickedIndex !== null ? "true" : "false"}
      aria-label="ซุ้มลึกลับทำนายไพ่ ENGR66"
    >
      <p className="oracle-booth-kicker">✦ ซุ้มลึกลับในงาน ENGR66 ✦</p>
      <h2>คืนนี้คุณอาจได้รู้บางอย่างเกี่ยวกับตัวเอง ที่ไม่เคยสังเกตมาก่อน...</h2>
      <p className="dream-hint">
        ลองแตะที่ไพ่ด้านล่าง เพื่อเปิดคำทำนายประจำคืนและภารกิจนำโชคของคุณ
      </p>

      {pickedIndex === null ? (
        <div className="oracle-deck-stage">
          <span className="oracle-sparkle s1" aria-hidden="true">✦</span>
          <span className="oracle-sparkle s2" aria-hidden="true">✧</span>
          <span className="oracle-sparkle s3" aria-hidden="true">✦</span>
          <span className="oracle-sparkle s4" aria-hidden="true">✧</span>
          <div className="oracle-single-stage" role="group" aria-label="เปิดไพ่ทำนายประจำคืน">
            <span className="oracle-card-floor-shadow" aria-hidden="true" />
            <button
              type="button"
              className="oracle-tarot-back is-single"
              data-oracle-choice="0"
              aria-label="แตะเพื่อเปิดไพ่ทำนายประจำคืน"
              onClick={() => setPickedIndex(0)}
            >
              <span className="oracle-tarot-surface">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/phase3/oracle-card-back-v1.webp"
                  alt=""
                  className="oracle-card-back-art"
                  loading="eager"
                  decoding="sync"
                />
                <span className="oracle-depth-glaze" aria-hidden="true" />
                <span className="oracle-foil-sheen" aria-hidden="true" />
              </span>
            </button>
          </div>
          <span className="oracle-tap-caption">✦ แตะที่ไพ่เพื่อเปิดคำทำนาย ✦</span>
        </div>
      ) : (
        <div className="oracle-reveal-stage" data-picked-card={String(pickedIndex)} aria-live="polite">
          <article className="oracle-revealed-card" data-oracle-card="true">
            <div className="oracle-revealed-ribbon">
              <span>
                {profile ? `ENGR66 ORACLE · ไพ่หมายเลข ${profile.oracle.romanNumeral}` : "ENGR66 ORACLE"}
              </span>
              <strong>{profile?.oracle.cardTitle ?? "The Night Wanderer"}</strong>
            </div>

            <div className="oracle-revealed-visuals">
              {profile ? (
                <div className="oracle-revealed-portrait">
                  <PersonaPortrait id={profile.id} />
                </div>
              ) : (
                <div className="oracle-revealed-avatar">
                  <AvatarRenderer config={avatar} />
                </div>
              )}
            </div>

            <h3>
              <ThaiText text={personaCard.persona ?? "คืนในแบบของคุณ"} />
            </h3>
            {profile && (
              <p className="oracle-revealed-subtitle">
                <ThaiText text={profile.oracle.subtitle} />
              </p>
            )}

            <div className="oracle-fortune-grid">
              <div className="oracle-reading-item">
                <span className="oracle-reading-label">✦ คำทำนายประจำคืน ({readingIndex + 1}/{totalReadings})</span>
                <p><ThaiText text={activeReading.fortune} /></p>
              </div>
              <div className="oracle-reading-item">
                <span className="oracle-reading-label">✦ ลางดีชวนลุ้นคืนนี้</span>
                <p><ThaiText text={activeReading.nightOmen} /></p>
              </div>
              <div className="oracle-reading-item">
                <span className="oracle-reading-label">✦ ภารกิจนำโชค</span>
                <p><ThaiText text={activeReading.luckyMission} /></p>
              </div>
              <div className="oracle-reading-item">
                <span className="oracle-reading-label">✦ พลังนำโชคคืนนี้</span>
                <p style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                  <span
                    aria-label="สีนำโชค"
                    style={{
                      display: "inline-block",
                      width: "22px",
                      height: "22px",
                      borderRadius: "999px",
                      background: activeReading.colorHex,
                      border: "2px solid rgba(255, 246, 232, 0.7)",
                      flexShrink: 0,
                    }}
                  />
                  <span><ThaiText text={`· เลข ${activeReading.number} · ช่วงเวลา ${activeReading.hour}`} /></span>
                </p>
              </div>
            </div>

            <small className="persona-disclaimer">
              คำทำนายเพื่อความบันเทิง · ไม่ใช่การทำนายอนาคตจริง
            </small>
          </article>

          <div className="oracle-booth-actions">
            <div className="persona-share-dropdown" data-oracle-share-dropdown="true">
              <button
                type="button"
                className="persona-share-trigger"
                aria-expanded={shareMenuOpen}
                aria-controls="oracle-share-menu"
                onClick={() => setShareMenuOpen((open) => !open)}
              >
                <span>บันทึกภาพ / แชร์</span>
                <svg
                  className={`persona-share-chevron${shareMenuOpen ? " is-open" : ""}`}
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {shareMenuOpen && (
                <div id="oracle-share-menu" className="persona-share-menu" role="menu" aria-label="ตัวเลือกบันทึกภาพไพ่ดวง">
                  <button type="button" role="menuitem" onClick={() => void handleOracleShare("9:16", "download")}>
                    บันทึกรูปไพ่ดวง IG Story (9:16)
                  </button>
                  <button type="button" role="menuitem" onClick={() => void handleOracleShare("4:5", "download")}>
                    บันทึกรูปไพ่ดวงโพสต์ (4:5)
                  </button>
                  <button type="button" role="menuitem" onClick={() => void handleOracleShare("9:16", "share")}>
                    แชร์ภาพตอนนี้
                  </button>
                </div>
              )}
            </div>
            {totalReadings > 1 && (
              <button
                type="button"
                className="oracle-back-link"
                onClick={() => {
                  setReadingIndex((curr) => pickNextOracleIndex(curr, totalReadings));
                  setOracleSaveMessage("");
                }}
              >
                สุ่มคำทำนายอีกครั้ง
              </button>
            )}
            <button
              type="button"
              className="oracle-back-link"
              onClick={() => setPickedIndex(null)}
            >
              ดูด้านหลังไพ่อีกครั้ง
            </button>
            {!inline && onComplete && (
              <button type="button" className="dream-next oracle-proceed-btn" onClick={onComplete}>
                กลับไปหน้าผลตัวละคร
              </button>
            )}
          </div>
          {oracleSaveMessage && (
            <p className="dream-hint" role="status" style={{ textAlign: "center", marginTop: "0.5rem" }}>
              {oracleSaveMessage}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
