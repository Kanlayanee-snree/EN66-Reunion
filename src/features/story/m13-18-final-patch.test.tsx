import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CinematicBeatPlayer } from "./cinematic-beat-player";
import { SceneStage } from "./scene-stage";
import { initialAvatar } from "../avatar/config";
import { resolveTravelVisual } from "./travel-scene";

describe("M13.18 Scene 7 dialogue-only character enlargement target", () => {
  it("exposes data-frame-kind='dialogue' inside Scene 7 activities stage with actors", () => {
    const html = renderToStaticMarkup(
      <div className="dream-screen" data-presentation-mode="narrative">
        <SceneStage scene={6} name="มิน" avatar={initialAvatar} pose="think" npcId="ton">
          <CinematicBeatPlayer
            scene={6}
            title="ภารกิจร่วมกัน"
            clock="21:00 · ภารกิจร่วมกัน"
            beats={[
              { kind: "dialogue", speaker: "ต้น", text: "มาเลือกกิจกรรมที่อยากทำคืนนี้กันเถอะ!" },
            ]}
            paused={true}
            speed={1}
            hideInlineControls
            onTogglePause={vi.fn()}
            onComplete={vi.fn()}
          />
        </SceneStage>
      </div>,
    );

    expect(html).toContain('data-composition="activities"');
    expect(html).toContain('data-has-actors="true"');
    expect(html).toContain('data-frame-kind="dialogue"');
    expect(html).toContain("scene-actor");
    expect(html).toContain("scene-npc-illustrated");
  });

  it("maps Scene 2 private-car travel visual to the versioned M14.1 venue-matched RHD EV interior for both preview and background", () => {
    const spec = resolveTravelVisual("รถส่วนตัว");
    expect(spec.kind).toBe("private");
    expect(spec.backgroundImage).toBe("/images/m12/travel-private-car-ev-m14-1.webp");
    expect(spec.previewImage).toBe("/images/m12/travel-private-car-ev-m14-1.webp");
  });
});
