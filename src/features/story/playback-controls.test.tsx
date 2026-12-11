import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PlaybackSpeedOverlay, PlaybackToggleButton } from "./playback-controls";

describe("standardized playback controls", () => {
  it("renders recognizable SVG pause/play icons with accessible Thai labels and no visible text label", () => {
    const pausedHtml = renderToStaticMarkup(<PlaybackToggleButton paused={false} onToggle={() => {}} />);
    expect(pausedHtml).toContain('aria-label="หยุดชั่วคราว"');
    expect(pausedHtml).toContain('aria-pressed="false"');
    expect(pausedHtml).toContain("<svg");
    expect(pausedHtml).not.toContain(">หยุดชั่วคราว<");

    const playHtml = renderToStaticMarkup(<PlaybackToggleButton paused={true} onToggle={() => {}} />);
    expect(playHtml).toContain('aria-label="เล่นต่อ"');
    expect(playHtml).toContain('aria-pressed="true"');
    expect(playHtml).toContain("<svg");
    expect(playHtml).not.toContain(">เล่นต่อ<");
  });

  it("renders compact upper-screen playback speed overlay outside narration/question cards", () => {
    const html = renderToStaticMarkup(<PlaybackSpeedOverlay speed={1.5} onChange={() => {}} ariaLabel="ความเร็วการเล่น" />);
    expect(html).toContain('data-playback-speed-overlay="true"');
    expect(html).toContain('aria-label="ความเร็วการเล่น"');
    expect(html).toContain('value="1.5"');
  });
});
