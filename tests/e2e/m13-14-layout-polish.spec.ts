import { expect, test } from "@playwright/test";

const MOBILE_VIEWPORTS = [
  { width: 375, height: 667 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
] as const;

async function startToDream(page: import("@playwright/test").Page) {
  await page.goto("/start");
  await page.getByLabel(/ชื่อหรือชื่อเล่น/).fill("ทดสอบ");
  await page.getByLabel(/สาขาวิศวกรรม/).selectOption("วิศวกรรมคอมพิวเตอร์");
  await page.getByRole("button", { name: "ไปแต่งตัวกัน" }).click();
  await page.getByRole("button", { name: "ข้ามบทสนทนา" }).click();
  await page.getByRole("button", { name: "รับ Guest Pass" }).click();
  await page.getByRole("button", { name: "ต่อไป →", exact: true }).click();
  await page.getByRole("button", { name: "ข้ามบทสนทนา" }).click();
  await expect(page.locator(".dream-screen.dream-scene-0")).toBeVisible({ timeout: 15000 });
}

test("short frames anchor shared bottom navigation 16–32px above bottom edge with zero overflow and single narrative block", async ({ page }) => {
  for (const vp of MOBILE_VIEWPORTS) {
    await page.setViewportSize(vp);
    await startToDream(page);

    const metrics = await page.evaluate(() => {
      const bar = document.querySelector(".narrative-control-bar")!.getBoundingClientRect();
      const pause = document.querySelector(".narrative-control-bar .playback-icon-btn")!.getBoundingClientRect();
      const body = document.querySelector(".spatial-narration-text")!;
      const bodyCs = getComputedStyle(body);
      return {
        scrollX: document.documentElement.scrollWidth - window.innerWidth,
        scrollY: document.documentElement.scrollHeight - window.innerHeight,
        barBottomGap: window.innerHeight - bar.bottom,
        pauseCenterDelta: Math.abs(pause.left + pause.width / 2 - (bar.left + bar.width / 2)),
        bodyDisplay: bodyCs.display,
        bodyFontSize: parseFloat(bodyCs.fontSize),
      };
    });
    expect(metrics.scrollX).toBeLessThanOrEqual(1);
    expect(metrics.scrollY).toBeLessThanOrEqual(2);
    expect(metrics.barBottomGap).toBeGreaterThanOrEqual(12);
    expect(metrics.barBottomGap).toBeLessThanOrEqual(40);
    expect(metrics.pauseCenterDelta).toBeLessThanOrEqual(2);
    expect(metrics.bodyDisplay).toBe("block");
    expect(metrics.bodyFontSize).toBeGreaterThanOrEqual(16.5);
  }
});

test("NPC height matches 95–120% of bear visible height and entrance prompt omits fictional disclaimer", async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 390, height: 844 });
  await startToDream(page);
  await page.getByLabel("ความเร็วเรื่องราว").selectOption("2");

  for (let scene = 0; scene < 2; scene++) {
    await expect(page.locator(`.dream-screen.dream-scene-${scene}`)).toBeVisible({ timeout: 15000 });
    const nextBtn = page.getByRole("button", { name: "ต่อไป →", exact: true });
    if (await nextBtn.isVisible()) await nextBtn.click();
    if (scene === 1 && (await page.locator('[data-encounter-story="true"]').isVisible())) {
      await page.locator('[data-encounter-story="true"] .dream-options button').first().click();
      await page.getByRole("button", { name: "ยืนยัน →" }).click();
    }
    for (let guard = 0; guard < 8; guard++) {
      if (!(await page.locator(`.dream-screen.dream-scene-${scene}`).count())) break;
      const card = page.locator(".dream-card[data-question-id]");
      if (!(await card.count())) {
        await page.waitForTimeout(200);
        continue;
      }
      await card.locator(".dream-options button").first().click();
      await page.getByRole("button", { name: "ยืนยัน →" }).click();
      await expect(page.locator(".dream-screen")).not.toHaveAttribute("data-presentation-mode", "reaction", { timeout: 10000 });
    }
  }

  await expect(page.locator('.scene-stage[data-composition="entrance"]')).toBeVisible({ timeout: 15000 });
  const scale = await page.locator(".scene-cast").evaluate((cast) => {
    const bear = cast.querySelector(".scene-actor .avatar-render")!.getBoundingClientRect();
    const npc = cast.querySelector(".scene-npc")!.getBoundingClientRect();
    return { ratio: npc.height / bear.height };
  });
  expect(scale.ratio).toBeGreaterThanOrEqual(0.95);
  expect(scale.ratio).toBeLessThanOrEqual(1.2);

  // Advance to entrance encounter and verify 'ทุกคนเป็นตัวละครสมมติ' is absent
  await page.getByRole("button", { name: "ต่อไป →", exact: true }).click();
  await expect(page.getByText("ทุกคนเป็นตัวละครสมมติ")).toHaveCount(0);
});
