// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { OpeningGame } from "./opening-game";
import { Phase2 } from "../registration/phase2";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GameMusicProvider, GameMusicToggle } from "./game-music";
import { genrePreviewTrack } from "./game-soundtrack";

const soundtrack = vi.hoisted(() => ({
  unlock: vi.fn(async () => {}),
  play: vi.fn(),
  stop: vi.fn(),
  dispose: vi.fn(),
}));

vi.mock("./game-soundtrack", { spy: true });

describe("game background music", () => {
  let root: Root;
  let container: HTMLDivElement;

  beforeEach(async () => {
    vi.clearAllMocks();
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    const { createGameSoundtrack } = await import("./game-soundtrack");
    vi.mocked(createGameSoundtrack).mockReturnValue(soundtrack);
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  });

  async function render(genres?: string[]) {
    await act(async () => root.render(
      <GameMusicProvider>
        {genres && <header><GameMusicToggle track={genrePreviewTrack(genres)} /></header>}
      </GameMusicProvider>,
    ));
  }

  it("places one speaker in each opening and registration header", () => {
    for (const screen of [<OpeningGame key="opening" />, <Phase2 key="registration" initialStage="registration" />]) {
      const html = renderToStaticMarkup(<GameMusicProvider>{screen}</GameMusicProvider>);
      expect(html.match(/aria-label="เพลงประกอบ"/g) ?? []).toHaveLength(1);
      expect(html).toMatch(/<header[^>]*>[\s\S]*aria-label="เพลงประกอบ"[\s\S]*?<\/header>/);
    }
  });

  it("stays muted until the speaker is used and never plays previews while muted", async () => {
    await render(["ป๊อป"]);
    const speaker = container.querySelector("header button")!;
    expect(speaker.getAttribute("aria-pressed")).toBe("false");
    expect(soundtrack.unlock).not.toHaveBeenCalled();
    expect(soundtrack.play).not.toHaveBeenCalled();

    await act(async () => (speaker as HTMLButtonElement).click());
    expect(speaker.getAttribute("aria-pressed")).toBe("true");
    expect(soundtrack.play).toHaveBeenLastCalledWith("pop");

    await act(async () => (speaker as HTMLButtonElement).click());
    expect(speaker.getAttribute("aria-pressed")).toBe("false");
    expect(soundtrack.stop).toHaveBeenCalled();
    soundtrack.play.mockClear();
    await render(["ร็อก"]);
    expect(soundtrack.play).not.toHaveBeenCalled();
  });

  it("follows the latest selected genre, returns to the ambient loop, and stops outside the game", async () => {
    await render([]);
    await act(async () => container.querySelector("button")!.click());
    expect(soundtrack.play).toHaveBeenLastCalledWith("ambient");

    await render(["ป๊อป", "ร็อก"]);
    expect(soundtrack.play).toHaveBeenLastCalledWith("rock");
    await render(["ป๊อป"]);
    expect(soundtrack.play).toHaveBeenLastCalledWith("pop");
    await render(["ไม่เจาะจง"]);
    expect(soundtrack.play).toHaveBeenLastCalledWith("ambient");

    await render();
    expect(soundtrack.stop).toHaveBeenCalled();
  });
});
