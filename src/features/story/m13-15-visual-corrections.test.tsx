import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { sceneClock, sceneNames } from "./dream";
import { sceneIntroBeats } from "./story-dialogue";
import { CinematicBeatPlayer } from "./cinematic-beat-player";
import { ConcertEnvironment } from "./concert-environment";
import { EnergyTickets } from "./party-interactions";
import { VenuePreviewShowcase, TravelEnvironment } from "./travel-scene";

describe("M13.15 — restored narration typography & single scene timestamp", () => {
  it("restores pre-M13.14 large narration body size while keeping header compact", () => {
    const css = readFileSync(resolve(process.cwd(), "src/features/story/dream.css"), "utf8");
    // Final M13.15 block restores clamp(1.25rem, 5.2vw, 1.56rem) (~20–25px)
    expect(css).toContain("M13.15");
    expect(css).toMatch(/\.spatial-narration-text[\s\S]*font-size:\s*clamp\(1\.25rem,\s*5\.2vw,\s*1\.56rem\)/);
  });

  it("displays each scene timestamp once without duplicating HH:MM in titles or opening lines", () => {
    for (const name of sceneNames) {
      expect(name).not.toMatch(/\d{2}:\d{2}/);
    }
    expect(sceneIntroBeats[1][0].text).not.toMatch(/^17:30/);
    const html = renderToStaticMarkup(
      <CinematicBeatPlayer
        scene={1}
        title={sceneNames[1]}
        clock={sceneClock(1)}
        beats={sceneIntroBeats[1]}
        paused={false}
        speed={1}
        onTogglePause={vi.fn()}
        onComplete={vi.fn()}
        hideInlineControls
      />
    );
    expect(html.match(/17:30/g)?.length).toBe(1);
    expect(html.match(/ออกเดินทาง/g)?.length).toBe(1);
  });
});

describe("M13.15 — Scene 2 override preservation", () => {
  it("preserves approved Scene 2 venue showcase and transport preview components", () => {
    const venueHtml = renderToStaticMarkup(<VenuePreviewShowcase choice="ห้องจัดเลี้ยงโรงแรม" />);
    expect(venueHtml).toContain('data-venue-preview-card="true"');
    const travelHtml = renderToStaticMarkup(<TravelEnvironment choice="รถสาธารณะ" />);
    expect(travelHtml).toContain('data-travel-kind="public"');
  });
});

describe("M13.15 — Scene 6 concert ghost & geometric overlay removal", () => {
  it("omits flat triangular spotlight SVG polygons from ConcertEnvironment", () => {
    const html = renderToStaticMarkup(<ConcertEnvironment genres={["ร็อก"]} performance="วงคัฟเวอร์" artists={["วง A"]} />);
    expect(html).not.toContain("<path d=\"M110 0");
    expect(html).not.toContain("<path d=\"M70 0");
  });
});

describe("M13.15 — Scene 7 Golden Tickets contrast, ornaments & single heading", () => {
  it("renders visible gold star SVG, serials 01–03, perforation, and omits duplicate question header when requested", () => {
    const html = renderToStaticMarkup(
      <EnergyTickets
        options={["ภาพหมู่", "เกมข้ามสาขา", "คาราโอเกะ", "นั่งพัก"]}
        selected={["ภาพหมู่"]}
        onToggle={vi.fn()}
        hideStations
      />
    );
    expect(html).toContain('data-golden-tickets="true"');
    expect(html).toContain("01");
    expect(html).toContain("02");
    expect(html).toContain("03");
    expect(html).toContain("golden-ticket-medallion");
    expect(html).toContain("golden-ticket-perf");
    expect(html.replace(/<wbr\/>/g, "")).toContain("เลือกกิจกรรม");
  });
});
