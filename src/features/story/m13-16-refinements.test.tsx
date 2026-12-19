import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { segmentThaiWords, ThaiText } from "./thai-text";
import { SpeechBubble } from "./speech-bubble";
import { CinematicBeatPlayer } from "./cinematic-beat-player";
import { EnergyTickets } from "./party-interactions";
import { DreamGame } from "./dream-game";
import { initialAvatar } from "../avatar/config";
import type { PlayerSession } from "../registration/registration";
import type { LocalRun } from "../registration/player-api";

const testSession: PlayerSession = {
  registration: {
    name: "มิน",
    major: "คอมพิวเตอร์",
    luckyDraw: false,
    digits: "066",
  },
};

const stripWbr = (html: string) => html.replace(/<wbr\/>/g, "");

describe("M13.16 Thai word segmentation & wrapping", () => {
  it("preserves whole Thai words like กลับ, คาราโอเกะ, and โปรเจกต์ without mid-word breaks", () => {
    expect(segmentThaiWords("อยากกลับไปเจอเพื่อน")).toContain("กลับ");
    expect(segmentThaiWords("ร้องคาราโอเกะกับเพื่อน")).toContain("คาราโอเกะ");
    expect(segmentThaiWords("หลังจบโปรเจกต์")).toContain("โปรเจกต์");
  });

  it("renders ThaiText with invisible <wbr> opportunities while keeping exact textContent", () => {
    const sample = "คืนนี้อยากกลับไปร้องคาราโอเกะหลังจบโปรเจกต์";
    const html = renderToStaticMarkup(<p><ThaiText text={sample} /></p>);
    expect(html).toContain("<wbr/>");
    expect(stripWbr(html)).toBe(`<p>${sample}</p>`);
  });

  it("renders SpeechBubble and CinematicBeatPlayer narration through ThaiText without altering accessible text", () => {
    const bubbleHtml = renderToStaticMarkup(
      <SpeechBubble speaker="ข้าว" text="ร้องคาราโอเกะด้วยกันก่อนกลับบ้านนะ" />,
    );
    expect(bubbleHtml).toContain("<wbr/>");
    expect(stripWbr(bubbleHtml)).toContain("ร้องคาราโอเกะด้วยกันก่อนกลับบ้านนะ");

    const beatHtml = renderToStaticMarkup(
      <CinematicBeatPlayer
        scene={3}
        title="โต๊ะอาหาร"
        clock="18:30 · โต๊ะอาหาร"
        beats={[{ kind: "narration", text: "เสียงหัวเราะดังขึ้นหลังจบโปรเจกต์ใหญ่" }]}
        paused={true}
        speed={1}
        onTogglePause={vi.fn()}
        onComplete={vi.fn()}
      />,
    );
    expect(beatHtml).toContain("<wbr/>");
    expect(stripWbr(beatHtml)).toContain("เสียงหัวเราะดังขึ้นหลังจบโปรเจกต์ใหญ่");
  });
});

describe("M13.16 Scene 7 Vintage Prom Admission Pass (EnergyTickets)", () => {
  const options = [
    "ถ่ายรูปกับเพื่อน",
    "ร้องคาราโอเกะ",
    "เล่นเกมบอร์ด",
    "คุยอัปเดตชีวิต",
    "นั่งพัก",
  ] as const;

  it("renders 3 vintage prom keepsake passes with Art Deco frame, star medallion, serials 01–03, and non-interactive slots", () => {
    const html = renderToStaticMarkup(
      <EnergyTickets
        options={options}
        selected={["ร้องคาราโอเกะ"]}
        onToggle={vi.fn()}
        hideStations
      />,
    );

    expect(html.match(/data-ticket-style="art-deco-keepsake"/g)?.length).toBe(3);
    expect(html.match(/golden-ticket-artdeco-frame/g)?.length).toBe(3);
    expect(html.match(/golden-ticket-medallion/g)?.length).toBe(3);
    expect(html).toContain(">01<");
    expect(html).toContain(">02<");
    expect(html).toContain(">03<");
    expect(html.match(/golden-ticket-card allocated/g)?.length).toBe(1);
    expect(html.match(/golden-ticket-card empty/g)?.length).toBe(2);
    expect(html.match(/golden-ticket-admit/g)?.length).toBe(3);
    expect(html).not.toContain("<button");
  });
});

describe("M13.16 Selective narrative character framing vs unaffected question layout", () => {
  it("renders initial narrative presentation mode cleanly on DreamGame", () => {
    const html = renderToStaticMarkup(<DreamGame playerSession={testSession} avatar={initialAvatar} />);
    expect(html).toContain('data-presentation-mode="narrative"');
  });
});

it("resumes an older replay at the unified activity without allocating the original survey answer", () => {
  const replayRun: LocalRun = {
    id: "replay-fixture",
    revision: 1,
    seed: 66,
    avatar: initialAvatar,
    state: {
      answers: { energy: ["เต้น"] },
      story: { events: [] },
      isReplay: true,
      checkpoint: { scene: 6, encounterDone: false, relationshipDone: false, replayExplorationDone: true, replayEnergyDone: false },
    },
  };
  const html = renderToStaticMarkup(<DreamGame playerSession={testSession} avatar={initialAvatar} initialPersistedRun={replayRun} />);
  expect(html).toContain('data-question-id="energy"');
  expect(html).toContain('class="exploration-hub"');
  expect(html).toContain('data-ticket-count="0"');
  expect(html).toContain('data-station="ชิมอาหาร"');
  expect(html).toContain('data-zone="Dance Floor" data-zone-selected="false"');
  expect(html).not.toContain('data-relationship-choice=');
  expect(html).not.toContain("สำรวจเสร็จแล้ว");
});
