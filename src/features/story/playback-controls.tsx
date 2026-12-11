import type { Speed } from "./pacing";

export function PlaybackToggleButton({
  paused,
  onToggle,
  className = "",
}: {
  paused: boolean;
  onToggle: () => void;
  className?: string;
}) {
  const label = paused ? "เล่นต่อ" : "หยุดชั่วคราว";
  return (
    <button
      type="button"
      className={`playback-icon-btn${className ? ` ${className}` : ""}`}
      aria-label={label}
      title={label}
      aria-pressed={paused}
      onClick={onToggle}
    >
      {paused ? (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
          <path d="M7.5 5.25L18.5 12L7.5 18.75V5.25Z" fill="currentColor" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
          <rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" />
          <rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" />
        </svg>
      )}
    </button>
  );
}

export function PreviousAnswerButton({
  onClick,
  className = "",
  label = "แก้ไขคำตอบก่อนหน้า",
}: {
  onClick: () => void;
  className?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      className={`previous-answer-icon-btn edit-previous${className ? ` ${className}` : ""}`}
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
        <path
          d="M19 12H5.5M11.5 6L5.5 12L11.5 18"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

/**
 * Returns true whenever autoplay is paused on a non-interactive auto-advancing frame
 * (post-confirmation reaction or autoContinue transition) so recovery controls
 * (Play/Resume icon + manual 'ต่อไป →') prevent a softlock without bypassing required questions.
 */
export function needsPausedRecovery({
  paused,
  mode,
  autoContinue,
}: {
  paused: boolean;
  mode: "narrative" | "question" | "reaction" | "postgame";
  autoContinue: boolean;
}): boolean {
  if (!paused) return false;
  return mode === "reaction" || autoContinue;
}

export function PlaybackSpeedOverlay({
  speed,
  onChange,
  ariaLabel = "ความเร็วการเล่น",
  className = "",
}: {
  speed: Speed;
  onChange: (speed: Speed) => void;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <div className={`playback-speed-overlay${className ? ` ${className}` : ""}`} data-playback-speed-overlay="true">
      <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true" focusable="false">
        <path d="M3 5.5L9.5 10L3 14.5V5.5ZM10.5 5.5L17 10L10.5 14.5V5.5Z" fill="currentColor" />
      </svg>
      <select
        aria-label={ariaLabel}
        value={speed}
        onChange={(event) => onChange(Number(event.target.value) as Speed)}
      >
        <option value="1">1×</option>
        <option value="1.5">1.5×</option>
        <option value="2">2×</option>
      </select>
    </div>
  );
}
