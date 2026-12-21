import type { PublicPopularityResponse } from "../server/popularity";
import { exclusiveOptions } from "./dream";
import { DressCodeControls } from "./party-interactions";
import { ThaiText } from "./thai-text";
import { optionLabel } from "./option-labels";
import { ThemeControls } from "./theme-controls";
import { ThemeStageOverlay, resolveThemeVisual } from "./theme-stage";
import { VenuePlanner, venueCaptions, venueImages } from "./venue-planner";

type PartyDesignerStudioProps = {
  venue: string;
  theme: string;
  dress: string;
  venueOptions: readonly string[];
  themePrompt: string;
  dressPrompt: string;
  themePopularity?: PublicPopularityResponse | null;
  onChangeVenue: (value: string) => void;
  onChangeTheme: (value: string) => void;
  onChangeDress: (value: string) => void;
  error: string;
  onSubmit: () => void;
};

/**
 * Party Designer Studio: combines Venue (`venue`), Theme (`theme`), and Dress Code (`dress`)
 * on a single real-time interactive screen with a sticky live layered preview on mobile
 * and side-by-side preview on desktop, preserving 3 independent planning answers.
 */
export function PartyDesignerStudio({
  venue,
  theme,
  dress,
  venueOptions,
  themePrompt,
  dressPrompt,
  themePopularity,
  onChangeVenue,
  onChangeTheme,
  onChangeDress,
  error,
  onSubmit,
}: PartyDesignerStudioProps) {
  const trimmedTheme = theme.trim();
  const trimmedDress = dress.trim();
  const canSubmit = Boolean(venue && trimmedTheme && trimmedDress && trimmedDress !== "เสื้อช็อป");
  const venueBg = venueImages[venue] ?? venueImages["ห้องจัดเลี้ยงโรงแรม"];
  const themeVisual = resolveThemeVisual(trimmedTheme);

  return (
    <div className="party-designer-studio" data-party-designer-studio="true">
      <div className="party-studio-header">
        <h2>ออกแบบคืนพิเศษของ ENGR66</h2>
        <p className="dream-hint">
          เลือกสถานที่ ธีมงาน และ Dress Code ได้อย่างอิสระ ภาพตัวอย่างจะเปลี่ยนทันทีตามที่คุณออกแบบ
        </p>
      </div>

      <div className="party-studio-grid">
        <aside
          className="party-studio-preview"
          data-studio-preview="true"
          data-testid="studio-preview"
          aria-label="ภาพตัวอย่างงานที่ออกแบบ"
        >
          <div className="party-studio-canvas">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={venueBg}
              alt={venue ? `ภาพบรรยากาศ${venue}` : "ภาพตัวอย่างสถานที่จัดงาน"}
              className="party-studio-bg"
              loading="eager"
              decoding="async"
            />
            <ThemeStageOverlay theme={trimmedTheme || undefined} />
            {!venue && (
              <span className="party-studio-empty-pill">เลือกสถานที่ด้านล่างเพื่อเปลี่ยนฉาก</span>
            )}
          </div>
          <div className="party-studio-meta">
            <div className="party-studio-summary-row">
              <strong className="party-studio-venue-label">
                <ThaiText text={venue || "ยังไม่เลือกสถานที่"} />
              </strong>
              <span className="party-studio-dot" aria-hidden="true">·</span>
              <span className="party-studio-theme-label">
                <ThaiText
                  text={
                    trimmedTheme
                      ? themeVisual === "custom"
                        ? `ธีม: ${trimmedTheme}`
                        : trimmedTheme
                      : "ยังไม่เลือกธีม"
                  }
                />
              </span>
            </div>
            <div className="party-studio-badges">
              <span className="party-studio-dress-pill">
                Dress Code: <ThaiText text={trimmedDress || "ยังไม่เลือก"} />
              </span>
            </div>
          </div>
        </aside>

        <div className="party-studio-controls">
          <section className="party-studio-section" role="group" aria-label="รูปแบบสถานที่จัดงาน">
            <h3>1. รูปแบบสถานที่จัดงาน</h3>
            <p className="dream-hint">เลือกบรรยากาศสถานที่ที่อยากให้รุ่นเรามาเจอกัน (จับคู่กับธีมไหนก็ได้)</p>
            <div className="dream-options party-studio-venue-grid">
              {venueOptions.map((option) => (
                <button
                  type="button"
                  key={option}
                  className="party-studio-venue-btn"
                  aria-pressed={venue === option}
                  onClick={() => onChangeVenue(option)}
                >
                  <strong><ThaiText text={option} /></strong>
                  {venueCaptions[option] && <small><ThaiText text={venueCaptions[option]} /></small>}
                </button>
              ))}
            </div>
          </section>

          <section className="party-studio-section" role="group" aria-label="ธีมงาน">
            <h3>2. ธีมงาน</h3>
            <ThemeControls
              value={theme}
              onChange={onChangeTheme}
              prompt={themePrompt}
              popularity={themePopularity}
            />
          </section>

          <section className="party-studio-section" role="group" aria-label="Dress Code ที่อยากให้มี">
            <h3>3. Dress Code ที่อยากให้มี</h3>
            <DressCodeControls value={dress} onChange={onChangeDress} prompt={dressPrompt} />
          </section>

          {error && <p role="alert">{error}</p>}

          <button
            type="button"
            className="dream-next party-studio-confirm"
            disabled={!canSubmit}
            onClick={onSubmit}
          >
            ยืนยันบรรยากาศงาน →
          </button>
        </div>
      </div>
    </div>
  );
}

/** Combined Scene 0 schedule planner: preserves `period` + `days` independently with 1 confirm button. */
export function CombinedSchedulePlanner({
  periodOptions,
  daysOptions,
  periodSelected,
  daysSelected,
  onSelectPeriod,
  onToggleDay,
  error,
  onSubmit,
}: {
  periodOptions: readonly string[];
  daysOptions: readonly string[];
  periodSelected: string;
  daysSelected: readonly string[];
  onSelectPeriod: (value: string) => void;
  onToggleDay: (value: string) => void;
  error: string;
  onSubmit: () => void;
}) {
  const canSubmit = Boolean(periodSelected && daysSelected.length > 0);
  return (
    <div className="combined-schedule-planner" data-combined-schedule="true">
      <h2>วางแผนวันและเวลาที่สะดวก</h2>
      <p className="dream-hint">เวลาจัดงานในฝัน 18:00–22:00 น. · เลือกทั้งช่วงเวลาและวันในสัปดาห์</p>

      <section className="combined-group-section" role="group" aria-label="ช่วงเวลาที่สะดวก">
        <h3>1. ช่วงไหนที่พ้นเดดไลน์แล้วหายใจโล่งสุด?</h3>
        <div className="dream-options">
          {periodOptions.map((option) => (
            <button
              type="button"
              key={option}
              aria-pressed={periodSelected === option}
              onClick={() => onSelectPeriod(option)}
            >
              <ThaiText text={optionLabel(option)} />
            </button>
          ))}
        </div>
      </section>

      <section className="combined-group-section" role="group" aria-label="วันในสัปดาห์ที่สะดวก">
        <h3>2. วันไหนในสัปดาห์ที่แวบมาเจอกันได้สะดวก?</h3>
        <p className="dream-hint">เลือกได้มากกว่า 1 ข้อ · คุณเลือกแล้ว {daysSelected.length}</p>
        <div className="dream-options">
          {daysOptions.map((option) => (
            <button
              type="button"
              key={option}
              aria-pressed={daysSelected.includes(option)}
              onClick={() => onToggleDay(option)}
            >
              <ThaiText text={optionLabel(option)} />
            </button>
          ))}
        </div>
      </section>

      {error && <p role="alert">{error}</p>}

      <button type="button" className="dream-next" disabled={!canSubmit} onClick={onSubmit}>
        ยืนยันวันเวลาและไปต่อ →
      </button>
    </div>
  );
}

/** Combined Scene 1 travel planner: preserves `transport` + `transport_needs` with shared live preview. */
export function CombinedTravelPlanner({
  transportOptions,
  needsOptions,
  transportSelected,
  needsSelected,
  onSelectTransport,
  onToggleNeed,
  error,
  onSubmit,
}: {
  transportOptions: readonly string[];
  needsOptions: readonly string[];
  transportSelected: string;
  needsSelected: readonly string[];
  onSelectTransport: (value: string) => void;
  onToggleNeed: (value: string) => void;
  error: string;
  onSubmit: () => void;
}) {
  const exclusive = exclusiveOptions.transport_needs ?? [];
  const canSubmit = Boolean(transportSelected && needsSelected.length > 0);
  return (
    <div className="combined-travel-planner" data-combined-travel="true">
      <h2>วางแผนการเดินทางมางาน</h2>

      <section className="combined-group-section" role="group" aria-label="วิธีเดินทางที่ถนัด">
        <h3>1. ปกติคุณถนัดเดินทางมางานแบบไหนที่สุด?</h3>
        <VenuePlanner
          kind="transport"
          options={transportOptions}
          selected={transportSelected ? [transportSelected] : []}
          onSelect={onSelectTransport}
        />
      </section>

      <section className="combined-group-section" role="group" aria-label="สิ่งที่อยากให้เตรียมเผื่อเรื่องการเดินทาง">
        <h3>2. มีเรื่องการเดินทางอะไรที่อยากให้เตรียมเผื่อไว้ไหม?</h3>
        <p className="dream-hint">เลือกได้มากกว่า 1 ข้อ · คุณเลือกแล้ว {needsSelected.length}</p>
        <div className="dream-options interaction-transport_needs">
          {needsOptions.map((option) => {
            const isExclusive = exclusive.includes(option);
            return (
              <button
                type="button"
                key={option}
                aria-pressed={needsSelected.includes(option)}
                data-exclusive={isExclusive ? "true" : undefined}
                onClick={() => onToggleNeed(option)}
              >
                <ThaiText text={optionLabel(option)} />
              </button>
            );
          })}
        </div>
      </section>

      {error && <p role="alert">{error}</p>}

      <button type="button" className="dream-next" disabled={!canSubmit} onClick={onSubmit}>
        ยืนยันการเดินทางและไปต่อ →
      </button>
    </div>
  );
}
