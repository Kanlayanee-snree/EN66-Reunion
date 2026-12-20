import type { ReactNode } from "react";
import { AvatarRenderer } from "../avatar/avatar-renderer";
import type { AvatarConfig } from "../avatar/config";
import type { FutureResult } from "./dream";
import { personas, type PersonaId } from "./persona-catalog";
import { ThaiText } from "./thai-text";

export function PersonaPortrait({ id }: { id: PersonaId }) {
  const index = personas.findIndex((persona) => persona.id === id);
  return (
    <span
      className="persona-portrait"
      role="img"
      aria-label={`ภาพ ${personas[index].name}`}
      style={{ backgroundPosition: `${((index % 4) * 100) / 3}% ${Math.floor(index / 4) * 50}%` }}
    />
  );
}

/** Deep character personality result card + separate companion section (M23.1). */
export function PersonalityCard({
  name,
  avatar,
  card,
  personalizedIdentity,
  shareAction,
}: {
  name: string;
  avatar: AvatarConfig;
  card: FutureResult["personaCard"];
  moments?: readonly string[];
  personalizedIdentity?: string | null;
  shareAction?: ReactNode;
}) {
  const profile = personas.find((item) => item.id === card.personaId);
  const likeMindedProfile = profile
    ? personas.find((item) => item.id === profile.compatibility.likeMinded.id)
    : undefined;
  const complementaryProfile = profile
    ? personas.find((item) => item.id === profile.compatibility.complementary.id)
    : undefined;

  return (
    <div className="persona-result-shell" data-persona-result="v2.7">
      <section
        className="persona-preview persona-collectible persona-result-card"
        data-persona-focus="hero"
        aria-label="การ์ดคาแรกเตอร์และนิสัยจากเรื่องสมมติ"
      >
        <header className="persona-card-top">
          <span className="persona-brand-mark">
            {profile ? `✦ ENGR66 · NIGHT PERSONA · NO. ${profile.oracle.romanNumeral} ✦` : "✦ ENGR66 · คาแรกเตอร์ประจำคืนนี้ ✦"}
          </span>
          <p className="persona-reveal-heading">คืนนี้คุณคือ...</p>
        </header>

        <div className="persona-art persona-hero-stage">
          {profile ? (
            <div className="persona-hero-medallion">
              <PersonaPortrait id={profile.id} />
            </div>
          ) : (
            <div className="persona-hero-fallback" data-neutral-crest="true" aria-hidden="true">
              <svg viewBox="0 0 120 120" className="persona-neutral-crest-svg">
                <defs>
                  <radialGradient id="en66-neutral-crest-bg" cx="50%" cy="42%" r="58%">
                    <stop offset="0%" stopColor="#4f4380" />
                    <stop offset="100%" stopColor="#211b3b" />
                  </radialGradient>
                </defs>
                <circle cx="60" cy="60" r="54" fill="url(#en66-neutral-crest-bg)" stroke="#f4ca83" strokeWidth="3" />
                <circle cx="60" cy="60" r="46" fill="none" stroke="#f4ca83" strokeWidth="1" strokeDasharray="4 4" opacity=".65" />
                <path d="M68 32 A26 26 0 1 0 90 72 A20 20 0 1 1 68 32 Z" fill="#f4ca83" />
                <polygon points="82,36 84.5,43 92,43.5 86,48 88,55 82,51 76,55 78,48 72,43.5 79.5,43" fill="#fff0d9" />
                <circle cx="40" cy="40" r="2.2" fill="#fff0d9" opacity=".85" />
                <circle cx="88" cy="80" r="2" fill="#f4ca83" opacity=".8" />
                <circle cx="42" cy="84" r="1.8" fill="#bca9db" opacity=".9" />
              </svg>
            </div>
          )}
          <div className="persona-avatar persona-companion-badge" title="อวตารของคุณในคืนนี้">
            <AvatarRenderer config={avatar} />
          </div>
        </div>

        <div className="persona-body">
          <h2 className="persona-result-name">
            <ThaiText text={profile?.name ?? "คืนในแบบของคุณ"} />
          </h2>
          {profile && (
            <p className="persona-arcana-sub">{profile.oracle.cardTitle.toUpperCase()}</p>
          )}

          {profile ? (
            <>
              <p className="persona-tagline">
                <ThaiText text={profile.tagline} />
              </p>
              <p className="persona-desc">
                <ThaiText text={personalizedIdentity?.trim() || profile.description} />
              </p>
              <ul className="persona-trait-chips" aria-label="จุดเด่นของบุคลิก">
                {profile.traits.map((trait) => (
                  <li key={trait} className="persona-trait-chip">
                    <ThaiText text={trait} />
                  </li>
                ))}
              </ul>
              <blockquote className="persona-quote-panel" aria-label="คำพูดประจำตัว">
                <span className="persona-quote-mark" aria-hidden="true">“</span>
                <p>
                  <ThaiText text={profile.quote} />
                </p>
                <span className="persona-quote-mark" aria-hidden="true">”</span>
              </blockquote>

              {shareAction && <div className="persona-hero-share-slot">{shareAction}</div>}

              <div className="persona-deep-analysis" data-deep-analysis="true" aria-label="วิเคราะห์นิสัยเชิงลึก">
                <div className="persona-deep-item">
                  <span className="persona-deep-label">✦ ตัวตนของคุณเวลาอยู่กับผู้คน</span>
                  <p><ThaiText text={profile.deepTraits.socialStyle} /></p>
                </div>
                <div className="persona-deep-item">
                  <span className="persona-deep-label">✦ จุดแข็งลึก ๆ ที่คนรอบตัวไว้ใจ</span>
                  <p><ThaiText text={profile.deepTraits.hiddenStrength} /></p>
                </div>
                <div className="persona-deep-item">
                  <span className="persona-deep-label">✦ มุมอ่อนไหวและด้านที่ซ่อนไว้ข้างใน</span>
                  <p><ThaiText text={profile.deepTraits.secretQuirk} /></p>
                </div>
                <div className="persona-deep-item">
                  <span className="persona-deep-label">✦ วิธีคิดและจังหวะชีวิตที่เป็นคุณ</span>
                  <p><ThaiText text={profile.deepTraits.energySignature} /></p>
                </div>
              </div>
            </>
          ) : (
            <>
              <p className="persona-desc">
                {name} · <ThaiText text="คุณเลือกจังหวะของคืนนี้ได้ด้วยตัวเอง ลองแวะกิจกรรมหรือตอบเรื่องราวเพิ่มเติมเพื่อค้นพบตัวละครของคุณ" />
              </p>
              {shareAction && <div className="persona-hero-share-slot">{shareAction}</div>}
            </>
          )}

          {card.secondaryPersonas.length > 0 && (
            <p className="persona-chips">
              <ThaiText
                text={`อีกมุมของคุณ: ${card.secondaryPersonas
                  .map((item) => personas.find((persona) => persona.id === item.id)?.name)
                  .filter(Boolean)
                  .join(" · ")}`}
              />
            </p>
          )}

          <small className="persona-disclaimer">
            บุคลิกจากเรื่องสมมติเพื่อความบันเทิง · ไม่ใช่แบบทดสอบทางจิตวิทยา
          </small>
        </div>
      </section>

      {profile && likeMindedProfile && complementaryProfile && (
        <section className="persona-compat-section" aria-label="คู่หูที่เข้ากับคุณ">
          <h3 className="persona-compat-heading">✦ คู่หูที่เข้ากับคุณ ✦</h3>
          <div className="persona-compat-grid">
            <article className="persona-compat-card is-like-minded" data-compat-kind="like-minded">
              <div className="persona-compat-medallion">
                <PersonaPortrait id={likeMindedProfile.id} />
              </div>
              <div className="persona-compat-copy">
                <span className="persona-compat-badge">คู่หูรู้ใจ</span>
                <strong className="persona-compat-name">
                  <ThaiText text={likeMindedProfile.name} />
                </strong>
                <p className="persona-compat-reason">
                  <ThaiText text={profile.compatibility.likeMinded.reason} />
                </p>
              </div>
            </article>

            <article className="persona-compat-card is-complementary" data-compat-kind="complementary">
              <div className="persona-compat-medallion">
                <PersonaPortrait id={complementaryProfile.id} />
              </div>
              <div className="persona-compat-copy">
                <span className="persona-compat-badge">คู่หูเติมเต็ม</span>
                <strong className="persona-compat-name">
                  <ThaiText text={complementaryProfile.name} />
                </strong>
                <p className="persona-compat-reason">
                  <ThaiText text={profile.compatibility.complementary.reason} />
                </p>
              </div>
            </article>
          </div>
          <p className="persona-compat-closing">
            <ThaiText text="แล้วเพื่อนของคุณเป็นตัวละครอะไรกันนะ?" />
          </p>
        </section>
      )}
    </div>
  );
}
