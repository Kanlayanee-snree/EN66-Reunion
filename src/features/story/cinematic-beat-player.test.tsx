import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CinematicBeatPlayer, sceneSpatialAnchor } from "./cinematic-beat-player";

describe("spatial cinematic beat player", () => {
  it("assigns centered composition anchors tailored to each scene without locking to one bottom band", () => {
    const anchors = Array.from({ length: 10 }, (_, scene) => sceneSpatialAnchor(scene));
    expect(new Set(anchors).size).toBeGreaterThanOrEqual(3);
    expect(anchors[0]).toBe("mid-center");
    expect(anchors[2]).toBe("upper-right");
    expect(anchors[5]).toBe("upper-center");
  });

  it("renders Narrative Mode with borderless typography and a 3-slot centered narrative control bar", () => {
    const html = renderToStaticMarkup(
      <CinematicBeatPlayer
        scene={1}
        title="ออกเดินทาง · 17:30"
        clock="17:30 · ออกเดินทาง"
        beats={[
          { kind: "narration", text: "17:30 น. คุณแต่งตัวเสร็จเรียบร้อย" },
          { kind: "dialogue", speaker: "เพื่อน B", text: "งั้นช่วยกันเลือกก่อนเลย" },
        ]}
        paused={false}
        speed={1}
        onTogglePause={() => {}}
        onComplete={() => {}}
        onEditPrevious={() => {}}
      />
    );
    expect(html).toContain('data-presentation-mode="narrative"');
    expect(html).toContain('data-frame-kind="narration"');
    expect(html).toContain('data-spatial-anchor="mid-center"');
    expect(html.replace(/<wbr\/>/g, "")).toContain("17:30 น. คุณแต่งตัวเสร็จเรียบร้อย");
    expect(html).not.toContain("งั้นช่วยกันเลือกก่อนเลย");
    expect(html).toContain("narrative-control-bar");
    expect(html).toContain("narrative-control-slot is-left");
    expect(html).toContain("narrative-control-slot is-center");
    expect(html).toContain("narrative-control-slot is-right");
    expect(html).toContain('aria-label="แก้ไขคำตอบก่อนหน้า"');
    expect(html).not.toContain(">แก้ไขคำตอบก่อนหน้า<");
    expect(html).toContain("ต่อไป");
    expect(html).toContain('aria-label="หยุดชั่วคราว"');
  });
});
