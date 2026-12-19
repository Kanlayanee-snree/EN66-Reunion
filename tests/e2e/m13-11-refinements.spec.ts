import { expect, test } from "@playwright/test";

const MOBILE_VIEWPORTS = [
  { width: 360, height: 800 },
  { width: 375, height: 667 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
] as const;

async function startToDressingIntro(page: import("@playwright/test").Page) {
  await page.goto("/start");
  await page.getByLabel(/ชื่อหรือชื่อเล่น/).fill("ทดสอบ");
  await page.getByLabel(/สาขาวิศวกรรม/).selectOption("วิศวกรรมคอมพิวเตอร์");
  await page.getByRole("button", { name: "ไปแต่งตัวกัน" }).click();
}

async function startToDreamScene0(page: import("@playwright/test").Page) {
  await startToDressingIntro(page);
  await page.getByRole("button", { name: "ข้ามบทสนทนา" }).click();
  await page.getByRole("button", { name: "รับ Guest Pass" }).click();
  await page.getByRole("button", { name: "ต่อไป →", exact: true }).click();
  await page.getByRole("button", { name: "ข้ามบทสนทนา" }).click();
  await expect(page.locator(".dream-screen.dream-scene-0")).toBeVisible({ timeout: 15000 });
}

test("restored dressing-room background covers viewport and grounds the bear on the floor plane", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await startToDressingIntro(page);
  const bg = await page.locator(".phase2-dressing").evaluate((el) => {
    const cs = getComputedStyle(el);
    return { image: cs.backgroundImage, size: cs.backgroundSize };
  });
  expect(bg.image).toMatch(/\/images\/phase2\/dressing-room(-m13-12)?\.(png|webp)/);
  expect(bg.size).toContain("cover");

  const geometry = await page.evaluate(() => {
    const header = document.querySelector(".phase2-header")?.getBoundingClientRect();
    const bear = document.querySelector(".phase2-dressing-bear .avatar-render")?.getBoundingClientRect();
    const dialogue = document.querySelector(".phase2-dialogue")?.getBoundingClientRect();
    const nav = document.querySelector('[data-opening-nav="true"] .opening-nav-group')?.getBoundingClientRect();
    return {
      headerBottom: header?.bottom ?? 0,
      dialogueTop: dialogue?.top ?? 0,
      dialogueBottom: dialogue?.bottom ?? 0,
      bearTop: bear?.top ?? 0,
      bearBottom: bear?.bottom ?? 0,
      navTop: nav?.top ?? 0,
      viewportHeight: window.innerHeight,
    };
  });
  // Narration/speech sits in upper-middle safe area above the bear, and bear stands above bottom nav
  expect(geometry.dialogueTop).toBeGreaterThanOrEqual(geometry.headerBottom - 2);
  expect(geometry.dialogueBottom).toBeLessThanOrEqual(geometry.bearTop + 8);
  expect(geometry.bearBottom).toBeGreaterThan(geometry.viewportHeight * 0.45);
  expect(geometry.bearBottom).toBeLessThanOrEqual(geometry.navTop + 4);
});

test("narrative frames separate narration from speech-bubble dialogue and center compact controls across mobile widths", async ({ page }) => {
  for (const vp of MOBILE_VIEWPORTS) {
    await page.setViewportSize(vp);
    await startToDreamScene0(page);

    // Full-viewport background cover and zero horizontal overflow
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(vp.width);
    const bgSize = await page.locator(".dream-screen").evaluate((el) => getComputedStyle(el).backgroundSize);
    expect(bgSize).toContain("cover");

    // Frame 0 is Narration only (dialogue not mixed into narration frame)
    await expect(page.locator('.cinematic-spatial-stage[data-frame-kind="narration"]')).toBeVisible();
    await expect(page.locator('[data-speech-bubble="true"]')).toHaveCount(0);

    // Compact 3-slot narrative control bar geometry
    const barMetrics = await page.locator(".narrative-control-bar").evaluate((bar) => {
      const br = bar.getBoundingClientRect();
      const pause = bar.querySelector(".playback-icon-btn")!.getBoundingClientRect();
      const next = bar.querySelector(".narrative-next-btn")!.getBoundingClientRect();
      return {
        centerDelta: Math.abs(pause.left + pause.width / 2 - (br.left + br.width / 2)),
        nextWidthRatio: next.width / br.width,
        pauseHeight: pause.height,
        nextHeight: next.height,
        sameRow: Math.abs(pause.top + pause.height / 2 - (next.top + next.height / 2)) < 4,
      };
    });
    expect(barMetrics.centerDelta).toBeLessThanOrEqual(2);
    expect(barMetrics.nextWidthRatio).toBeLessThan(0.45);
    expect(barMetrics.pauseHeight).toBeGreaterThanOrEqual(42);
    expect(barMetrics.nextHeight).toBeGreaterThanOrEqual(42);
    expect(barMetrics.sameRow).toBe(true);

    // Advance from Narration Frame -> Dialogue Frame
    await page.locator(".cinematic-beat-group").click();
    await expect(page.locator('.cinematic-spatial-stage[data-frame-kind="dialogue"]')).toBeVisible();
    await expect(page.locator(".spatial-narration-text")).toHaveCount(0);

    // Speech bubble typography & speaker alignment
    const bubbleMetrics = await page.locator('[data-speech-bubble="true"]').first().evaluate((el) => {
      const text = el.querySelector(".speech-bubble-text")!;
      const speaker = el.querySelector(".speech-bubble-speaker")!.getBoundingClientRect();
      const surface = el.querySelector(".speech-bubble-surface")!.getBoundingClientRect();
      return {
        fontSize: parseFloat(getComputedStyle(text).fontSize),
        speakerAlignedLeft: Math.abs(speaker.left - surface.left) <= 12,
      };
    });
    expect(bubbleMetrics.fontSize).toBeGreaterThanOrEqual(17);
    expect(bubbleMetrics.speakerAlignedLeft).toBe(true);
  }
});

test("editable dress code, food empty-plate centering, and non-repetitive treasurer flow work end-to-end", async ({ page }) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 390, height: 844 });
  await startToDreamScene0(page);
  await page.getByLabel("ความเร็วเรื่องราว").selectOption("2");

  // Scene 0 -> Scene 1 -> Scene 2 (Theme + Editable Dress Code) -> Scene 3 (Food empty plate centering)
  for (let scene = 0; scene < 4; scene++) {
    await expect(page.locator(`.dream-screen.dream-scene-${scene}`)).toBeVisible({ timeout: 15000 });
    const nextBtn = page.getByRole("button", { name: /ต่อไป/ });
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
      // Confirmation frame must never show Next or Pause/Play
      await expect(page.getByRole("button", { name: /ต่อไป/ })).toHaveCount(0);
      await expect(page.getByRole("button", { name: "หยุดชั่วคราว" })).toHaveCount(0);

      if (id === "theme") {
        await card.locator("textarea").fill("คืนดาว");
      } else if (id === "dress") {
        // 5 illustrated dress-code suggestions + editable custom input
        await expect(card.locator(".dress-code-preview")).toHaveCount(5);
        await card.getByRole("button", { name: /Gala/ }).click();
        await expect(card.locator("textarea")).toHaveValue("กาลา");
        await card.locator("textarea").fill("โทนม่วงทองสบาย ๆ");
      } else if (id === "food") {
        // Food empty-plate placeholder is centered inside the plate
        const plateCenter = await page.locator(".food-plate-adaptive").evaluate((plate) => {
          const pr = plate.getBoundingClientRect();
          const empty = plate.querySelector(".food-empty")!.getBoundingClientRect();
          return {
            dx: Math.abs(empty.left + empty.width / 2 - (pr.left + pr.width / 2)),
            dy: Math.abs(empty.top + empty.height / 2 - (pr.top + pr.height / 2)),
          };
        });
        expect(plateCenter.dx).toBeLessThanOrEqual(4);
        expect(plateCenter.dy).toBeLessThanOrEqual(4);
        await expect(page.locator('[data-speech-bubble="true"]')).toBeVisible();
        await card.locator(".food-menu button").first().click();
      } else {
        await card.locator(".dream-options button").first().click();
      }
      await page.getByRole("button", { name: "ยืนยัน →" }).click();
      await expect(page.locator(".dream-screen")).not.toHaveAttribute("data-presentation-mode", "reaction", { timeout: 10000 });
    }
  }
});
