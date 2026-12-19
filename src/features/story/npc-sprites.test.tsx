import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { NpcAvatar, NpcSprite, speakerToNpcId } from "./npc-sprites";

describe("reusable NPC sprites and speaker avatars", () => {
  it("renders all six recurring zone friends and host sprites without external URLs", () => {
    for (const id of ["pim", "khao", "note", "ton", "mek", "prae", "friendA", "friendB", "friendC", "emcee", "treasurer"] as const) {
      const html = renderToStaticMarkup(<NpcSprite id={id} mood="talk" />);
      expect(html).toContain(`data-npc-id="${id}"`);
      expect(html).toContain('data-npc-mood="talk"');
      expect(html).toContain('data-npc-arm="gesture"');
      expect(html).toContain('data-npc-rim="true"');
      expect(html).toContain("<svg");
      expect(html).not.toContain("http");
    }
    const cheerHtml = renderToStaticMarkup(<NpcSprite id="pim" mood="cheer" />);
    expect(cheerHtml).toContain('data-npc-arm="raised"');
  });

  it("maps Thai speaker labels to matching NPC avatars", () => {
    expect(renderToStaticMarkup(<NpcAvatar id="friendA" />)).toContain("friend-a-face.webp");
    expect(speakerToNpcId("พิม")).toBe("pim");
    expect(speakerToNpcId("ข้าว")).toBe("khao");
    expect(speakerToNpcId("โน้ต")).toBe("note");
    expect(speakerToNpcId("เหรัญญิก")).toBe("treasurer");
    expect(speakerToNpcId("เรา")).toBe("player");
    const html = renderToStaticMarkup(<NpcAvatar id="pim" />);
    expect(html).toContain("<svg");
  });
});
