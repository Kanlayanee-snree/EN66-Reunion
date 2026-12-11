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

test("paused autoplay never softlocks on reaction frames, preserves paused state, and never bypasses required questions", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await startToDream(page);

  // Pause autoplay in Scene 0 Narrative Mode
  await page.getByRole("button", { name: "หยุดชั่วคราว" }).click();
  await expect(page.getByRole("button", { name: "เล่นต่อ" })).toBeVisible();

  // Manually advance into Question Mode (period)
  await page.getByRole("button", { name: "ต่อไป →", exact: true }).click();
  await expect(page.locator('.dream-card[data-question-id="period"]')).toBeVisible();
  // Question frame must NOT show Next or bypass required answers
  await expect(page.getByRole("button", { name: "ต่อไป →", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "ยืนยัน →" })).toBeDisabled();

  // Select answer and confirm -> enters Reaction Mode while STILL paused
  await page.locator(".dream-options button").first().click();
  await page.getByRole("button", { name: "ยืนยัน →" }).click();
  await expect(page.locator(".dream-screen")).toHaveAttribute("data-presentation-mode", "reaction");

  // Recovery controls MUST be visible when paused (Play icon + manual 'ต่อไป →')
  await expect(page.locator('[data-reaction-recovery="true"]')).toBeVisible();
  await expect(page.getByRole("button", { name: "เล่นต่อ" })).toBeVisible();
  await expect(page.getByRole("button", { name: "ต่อไป →", exact: true })).toBeVisible();

  // Wait 2.5s to verify paused reaction does NOT auto-advance unexpectedly
  await page.waitForTimeout(2500);
  await expect(page.locator(".dream-screen")).toHaveAttribute("data-presentation-mode", "reaction");

  // Manual Next advances exactly once to 'days' without skipping or silently unpausing
  await page.getByRole("button", { name: "ต่อไป →", exact: true }).click();
  await expect(page.locator('.dream-card[data-question-id="days"]')).toBeVisible();

  // Confirm 'days' -> enters Reaction Mode STILL paused, then test Resume (Play)
  await page.locator(".dream-options button").first().click();
  await page.getByRole("button", { name: "ยืนยัน →" }).click();
  await expect(page.locator('[data-reaction-recovery="true"]')).toBeVisible();
  await page.getByRole("button", { name: "เล่นต่อ" }).click();
  // Recovery controls hide when autoplay resumes and scene advances cleanly to Scene 1
  await expect(page.locator(".dream-screen.dream-scene-1")).toBeVisible({ timeout: 10000 });
});

test("short narrative and dialogue frames fit within one mobile viewport with controls visible above bottom edge", async ({ page }) => {
  for (const vp of MOBILE_VIEWPORTS) {
    await page.setViewportSize(vp);
    await startToDream(page);

    // Narration frame fits in 1 viewport and controls are fully visible
    const narrationMetrics = await page.evaluate(() => {
      const bar = document.querySelector(".narrative-control-bar")!.getBoundingClientRect();
      return {
        scrollHeight: document.documentElement.scrollHeight,
        innerHeight: window.innerHeight,
        barBottom: bar.bottom,
      };
    });
    expect(narrationMetrics.scrollHeight).toBeLessThanOrEqual(narrationMetrics.innerHeight + 2);
    expect(narrationMetrics.barBottom).toBeLessThanOrEqual(narrationMetrics.innerHeight + 1);

    // Advance to Dialogue frame and verify fit + control visibility
    await page.locator(".cinematic-beat-group").click();
    await expect(page.locator('.cinematic-spatial-stage[data-frame-kind="dialogue"]')).toBeVisible();
    const dialogueMetrics = await page.evaluate(() => {
      const bar = document.querySelector(".narrative-control-bar")!.getBoundingClientRect();
      return {
        scrollHeight: document.documentElement.scrollHeight,
        innerHeight: window.innerHeight,
        barBottom: bar.bottom,
      };
    });
    expect(dialogueMetrics.scrollHeight).toBeLessThanOrEqual(dialogueMetrics.innerHeight + 2);
    expect(dialogueMetrics.barBottom).toBeLessThanOrEqual(dialogueMetrics.innerHeight + 1);
  }
});

test("entrance bear and NPC stand grounded on the lower hallway floor plane with balanced left/right placement", async ({ page }) => {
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
  const grounding = await page.locator(".scene-cast").evaluate((cast) => {
    const bear = cast.querySelector(".scene-actor .avatar-render")!.getBoundingClientRect();
    const npc = cast.querySelector(".scene-npc")!.getBoundingClientRect();
    return {
      bearCenterX: bear.left + bear.width / 2,
      npcCenterX: npc.left + npc.width / 2,
      midX: window.innerWidth / 2,
      bearBottomRatio: bear.bottom / window.innerHeight,
      npcBottomRatio: npc.bottom / window.innerHeight,
    };
  });
  // Bear slightly left of center, NPC slightly right of center, both grounded on lower hallway floor
  expect(grounding.bearCenterX).toBeLessThan(grounding.midX);
  expect(grounding.npcCenterX).toBeGreaterThan(grounding.midX);
  expect(grounding.bearBottomRatio).toBeGreaterThanOrEqual(0.58);
  expect(grounding.npcBottomRatio).toBeGreaterThanOrEqual(0.58);
});
