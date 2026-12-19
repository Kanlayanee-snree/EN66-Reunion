import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { chooseEncounters, initialDream } from "./dream";
import { EnergyTickets } from "./party-interactions";
import { ConcertEnvironment } from "./concert-environment";
import { FarewellGallery } from "./farewell-gallery";
import { sceneCompositionConfig } from "./scene-stage";

describe("M13.14 — Vintage Golden Tickets (Scene 7)", () => {
  it("renders three vintage admission tickets with serial numbers 01–03, unboxed star counter, and live text", () => {
    const emptyHtml = renderToStaticMarkup(
      <EnergyTickets options={["ภาพหมู่", "เกมข้ามสาขา", "คาราโอเกะ", "นั่งพัก"]} selected={[]} onToggle={vi.fn()} hideStations />
    );
    expect(emptyHtml).toContain('data-golden-tickets="true"');
    expect(emptyHtml).toContain("01");
    expect(emptyHtml).toContain("02");
    expect(emptyHtml).toContain("03");
    expect(emptyHtml).toContain("เลือกกิจกรรม");
    expect(emptyHtml).toContain("ตั๋วว่าง 3 ใบ");

    const partialHtml = renderToStaticMarkup(
      <EnergyTickets options={["ภาพหมู่", "เกมข้ามสาขา", "คาราโอเกะ", "นั่งพัก"]} selected={["ภาพหมู่", "เกมข้ามสาขา"]} onToggle={vi.fn()} hideStations />
    );
    expect(partialHtml).toContain("golden-ticket-card allocated");
    expect(partialHtml).toContain("ตั๋วว่าง 1 ใบ");

    const fullHtml = renderToStaticMarkup(
      <EnergyTickets options={["ภาพหมู่", "เกมข้ามสาขา", "คาราโอเกะ", "นั่งพัก"]} selected={["ภาพหมู่", "เกมข้ามสาขา", "คาราโอเกะ"]} onToggle={vi.fn()} hideStations />
    );
    expect(fullHtml).toContain("ตั๋วว่าง 0 ใบ");
    expect(fullHtml).not.toContain("golden-ticket-placeholder");
  });
});

describe("M13.14 — Immersive Full-Bleed Concert Preview (Scene 6)", () => {
  it("renders actual current selections directly over the full-bleed environment without outer boxed preview chrome", () => {
    const html = renderToStaticMarkup(
      <ConcertEnvironment genres={["อินดี้"]} performance="วงคัฟเวอร์" artists={["วงโปรดหนึ่ง", "วงโปรดสอง"]} />
    );
    expect(html).toContain('data-concert-fullbleed="true"');
    expect(html).toContain("อินดี้");
    expect(html).toContain("วงคัฟเวอร์");
    expect(html).toContain("วงโปรดหนึ่ง");
    expect(html).toContain("วงโปรดสอง");
    expect(html).not.toContain("สมมติ");
    expect(html).not.toContain("เวทีในจินตนาการ");
  });
});

describe("M13.14 — Memory Book centering & wrapping (Scene 9)", () => {
  it("renders unboxed Memory Book with centered polaroid container and wrapping ribbons without fictional qualifiers", () => {
    const state = {
      ...initialDream(),
      story: {
        ...initialDream().story,
        visitedZones: ["Photobooth"],
        zoneActions: { Photobooth: "ถ่ายภาพกับเพื่อน" },
      },
    };
    const html = renderToStaticMarkup(<FarewellGallery state={state} paused={false} instant />);
    expect(html).toContain("farewell-scrapbook-polaroids");
    expect(html).toContain("farewell-keepsake-ribbons");
    expect(html).not.toContain("งานสมมติ");
    expect(html).not.toContain("โซนสมมติ");
  });
});

describe("M13.14 — Fictional qualifier removal & Scene 7 floor anchoring", () => {
  it("removes 'ทุกคนเป็นตัวละครสมมติ' from the entrance prompt", () => {
    const encounters = chooseEncounters(66, initialDream());
    const entrance = encounters.find((item) => item.id === "entrance");
    expect(entrance?.prompt).toBe(
      "เพื่อนเก่าโบกมือจากโต๊ะริมเวที ฝั่งตรงข้ามมีคนคุ้นตา ส่วนกลุ่มข้าง ๆ ก็ขยับเก้าอี้ให้คุณพอดี",
    );
    expect(entrance?.prompt).not.toContain("ทุกคนเป็นตัวละครสมมติ");
  });

  it("places Scene 7 (activities) floor anchor on the foreground floor rather than on top of the craft table", () => {
    expect(sceneCompositionConfig[6].floorY).toBeGreaterThanOrEqual(0.84);
  });

  it("ensures narrative body uses a single block surface rather than inline per-line strips", () => {
    const css = readFileSync(resolve(process.cwd(), "src/features/story/dream.css"), "utf8");
    expect(css).toContain(".spatial-narration-text");
    expect(css).toMatch(/\.spatial-narration-text[\s\S]*display:\s*block/);
  });
});
