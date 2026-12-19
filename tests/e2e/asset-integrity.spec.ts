import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";
import poseData from "../../src/features/character-playground/prepared-pose-data.json";
import animationData from "../../src/features/character-playground/prepared-anim-data.json";

const publicRoot = resolve(__dirname, "../../public");
async function pngDimensions(url: string) {
  expect(url.startsWith("/images/")).toBe(true);
  const bytes = await readFile(resolve(publicRoot, `.${url}`));
  expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
}

test("registered pose and frame assets exist and match mask dimensions", async () => {
  for (const item of poseData) {
    const src = "src" in item && item.src ? item.src : `/images/poses/m9b/bear/${item.outfit}/${item.pose}.png`;
    const mask = "furMask" in item && item.furMask ? item.furMask : `/images/poses/m9b/masks/${item.outfit}-${item.pose}-fur-mask.png`;
    expect(await pngDimensions(src), `${item.outfit}/${item.pose} sprite`).toEqual([item.width,item.height]);
    expect(await pngDimensions(mask), `${item.outfit}/${item.pose} mask`).toEqual([item.width,item.height]);
  }
  for (const [clip,frames] of Object.entries(animationData)) for (const [index,frame] of frames.entries()) {
    expect(await pngDimensions(frame.src), `${clip}/${index} sprite`).toEqual([frame.width,frame.height]);
    expect(await pngDimensions(frame.furMask), `${clip}/${index} mask`).toEqual([frame.width,frame.height]);
  }
});

test("representative registered artwork decodes in Chromium", async ({page}) => {
  await page.goto("/");
  const paths = ["/images/poses/m9b/bear/casual/stand.png", "/images/poses/m9b-v3/bear/gown/dance.png", "/images/npc/m9b-v3/note/sing_cheer.webp", "/images/phase3/persona-portraits-v1.webp"];
  const decoded = await page.evaluate(async urls => Promise.all(urls.map(async src => {
    const image = new Image(); image.src = src;
    try { await image.decode(); return image.naturalWidth > 0 && image.naturalHeight > 0; } catch { return false; }
  })), paths);
  expect(decoded).toEqual(paths.map(() => true));
});
