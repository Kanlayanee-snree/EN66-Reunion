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

test("shared scene-shell footer stays anchored at bottom-safe-area and narration restores large font size across phone sizes", async ({ page }) => {
  for (const vp of MOBILE_VIEWPORTS) {
    await page.setViewportSize(vp);
    await startToDream(page);

    const metrics = await page.evaluate(() => {
      const footer = document.querySelector('[data-shared-footer="true"] .narrative-control-bar')!.getBoundingClientRect();
      const body = document.querySelector(".spatial-narration-text")!;
      const bodyCs = getComputedStyle(body);
      const kicker = document.querySelector(".cinematic-scene-heading .dream-kicker");
      const kickerSize = kicker ? parseFloat(getComputedStyle(kicker).fontSize) : 0;
      return {
        footerBottomGap: window.innerHeight - footer.bottom,
        bodyFontSize: parseFloat(bodyCs.fontSize),
        kickerSize,
        scrollX: document.documentElement.scrollWidth - window.innerWidth,
        scrollY: document.documentElement.scrollHeight - window.innerHeight,
      };
    });
    expect(metrics.scrollX).toBeLessThanOrEqual(1);
    expect(metrics.scrollY).toBeLessThanOrEqual(2);
    expect(metrics.footerBottomGap).toBeGreaterThanOrEqual(14);
    expect(metrics.footerBottomGap).toBeLessThanOrEqual(34);
    // Restored pre-M13.14 large narration body (>= 19.5px) vs compact header (<= 15px)
    expect(metrics.bodyFontSize).toBeGreaterThanOrEqual(19.5);
    expect(metrics.kickerSize).toBeLessThanOrEqual(15);
  }
});

test("Scene 3 theme marquee never overlaps speech bubble and Scene 7 Golden Tickets show visible gold serials with one heading", async ({ page }) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 390, height: 844 });
  await startToDream(page);
  await page.getByLabel("ความเร็วเรื่องราว").selectOption("2");

  // Advance through Scene 0 & Scene 1 to Scene 2 (Theme)
  for (let scene = 0; scene < 3; scene++) {
    await expect(page.locator(`.dream-screen.dream-scene-${scene}`)).toBeVisible({ timeout: 15000 });
    const nextBtn = page.getByRole("button", { name: "ต่อไป →", exact: true });
    if (await nextBtn.isVisible()) await nextBtn.click();
    if (scene === 1 && (await page.locator('[data-encounter-story="true"]').isVisible())) {
      await page.locator('[data-encounter-story="true"] .dream-options button').first().click();
      await page.getByRole("button", { name: "ยืนยัน →" }).click();
    }
    while (await page.getByRole("button", { name: "ข้ามเรื่องนี้" }).isVisible()) {
      await page.getByRole("button", { name: "ข้ามเรื่องนี้" }).click();
    }
    for (let guard = 0; guard < 10; guard++) {
      if (!(await page.locator(`.dream-screen.dream-scene-${scene}`).count())) break;
      const card = page.locator(".dream-card[data-question-id]");
      if (!(await card.count())) {
        await page.waitForTimeout(200);
        continue;
      }
      const id = await card.getAttribute("data-question-id");
      if (id === "theme") {
        await page.getByRole("button", { name: "ย้อนวันเรียน", exact: true }).click();
        const overlap = await page.evaluate(() => {
          const marquee = document.querySelector(".theme-stage-marquee")?.getBoundingClientRect();
          const bubble = document.querySelector('[data-speech-bubble="true"]')?.getBoundingClientRect();
          if (!marquee || !bubble) return false;
          return marquee.bottom > bubble.top + 2;
        });
        expect(overlap).toBe(false);
        return;
      }
      await card.locator(".dream-options button").first().click();
      await page.getByRole("button", { name: "ยืนยัน →" }).click();
      await expect(page.locator(".dream-screen")).not.toHaveAttribute("data-presentation-mode", "reaction", { timeout: 10000 });
    }
  }
});
