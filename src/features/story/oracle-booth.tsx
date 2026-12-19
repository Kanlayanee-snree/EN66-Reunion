import { useState } from "react";
import { AvatarRenderer } from "../avatar/avatar-renderer";
import type { AvatarConfig } from "../avatar/config";
import type { FutureResult } from "./dream";
import { personas } from "./persona-catalog";
import { PersonaPortrait } from "./personality-card";
import { shareOrDownloadOracleCard } from "./result-export";
import { ThaiText } from "./thai-text";

type OracleBoothProps = {
  personaCard: FutureResult["personaCard"];
  avatar: AvatarConfig;
  inline?: boolean;
  onComplete?: () => void;
};

/**
 * Interactive EN66 Oracle Tarot Card (`ซุ้มลึกลับ`): rendered directly on the summary page
 * as a single large, borderless, centered tarot card with 3D shadow and iridescent diagonal light sweep.
 * Tapping the card deterministically reveals the player's EN66 Oracle Card fortune.
 */
export function OracleBooth({ personaCard, avatar, inline = true, onComplete }: OracleBoothProps) {
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [savingOracle, setSavingOracle] = useState(false);
  const [oracleSaveMessage, setOracleSaveMessage] = useState("");
  const profile = personaCard.personaId
    ? personas.find((item) => item.id === personaCard.personaId)
    : undefined;
  const luckyPartner = profile
    ? personas.find((item) => item.id === profile.compatibility.likeMinded.id)
    : undefined;

  return (
    <section
      className={`oracle-booth${inline ? " is-inline-summary" : ""}`}
      data-oracle-booth="true"
      data-oracle-revealed={pickedIndex !== null ? "true" : "false"}
      aria-label="ซุ้มลึกลับทำนายไพ่ EN66"
    >
      <p className="oracle-booth-kicker">✦ ซุ้มลึกลับในงาน EN66 ✦</p>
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
                {profile ? `EN66 ORACLE · ไพ่หมายเลข ${profile.oracle.romanNumeral}` : "EN66 ORACLE"}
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
                <span className="oracle-reading-label">✦ คำทำนายประจำคืน</span>
                <p>
                  <ThaiText
                    text={
                      profile?.oracle.fortune ??
                      "คืนนี้คุณจะพบจังหวะที่สบายใจและบทสนทนาดี ๆ กับเพื่อนโดยไม่ต้องฝืน"
                    }
                  />
                </p>
              </div>
              {profile && (
                <>
                  <div className="oracle-reading-item">
                    <span className="oracle-reading-label">✦ ลางดีชวนลุ้นคืนนี้</span>
                    <p><ThaiText text={profile.oracle.nightOmen} /></p>
                  </div>
                  <div className="oracle-reading-item">
                    <span className="oracle-reading-label">✦ ภารกิจนำโชค</span>
                    <p><ThaiText text={profile.oracle.luckyMission} /></p>
                  </div>
                </>
              )}
              {luckyPartner && (
                <div className="oracle-reading-item">
                  <span className="oracle-reading-label">✦ ไพ่คู่หูนำโชค</span>
                  <p>
                    <ThaiText text={`${luckyPartner.oracle.cardTitle} · ${luckyPartner.name}`} />
                  </p>
                </div>
              )}
            </div>

            <small className="persona-disclaimer">
              คำทำนายเพื่อความบันเทิง · ไม่ใช่การทำนายอนาคตจริง
            </small>
          </article>

          <div className="oracle-booth-actions">
            <button
              type="button"
              className="dream-next"
              disabled={savingOracle}
              onClick={async () => {
                setSavingOracle(true);
                setOracleSaveMessage("");
                try {
                  const outcome = await shareOrDownloadOracleCard(profile?.id ?? null, personaCard.persona ?? null);
                  setOracleSaveMessage(outcome === "shared" ? "แชร์รูปไพ่ดวงแล้ว" : "บันทึกรูปไพ่ดวงแล้ว");
                } catch {
                  setOracleSaveMessage("ไม่สามารถบันทึกรูปได้ กรุณาลองอีกครั้ง");
                } finally {
                  setSavingOracle(false);
                }
              }}
            >
              {savingOracle ? "กำลังสร้างรูป..." : "บันทึกรูปไพ่ดวง (9:16)"}
            </button>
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
