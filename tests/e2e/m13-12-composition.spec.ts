import { expect, test } from "@playwright/test";

const PHONE_VIEWPORTS = [
  { width: 360, height: 780 },
  { width: 375, height: 812 },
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

test("viewport-fixed backdrop, borderless narrative frames, and single-surface reactions hold across phone widths", async ({ page }) => {
  for (const vp of PHONE_VIEWPORTS) {
    await page.setViewportSize(vp);
    await startToDream(page);

    // Dedicated viewport-sized backdrop layer covers entire usable viewport
    const backdrop = await page.locator('[data-layer="backdrop"]').evaluate((el) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return {
        position: cs.position,
        width: r.width,
        height: r.height,
        bgSize: cs.backgroundSize,
      };
    });
    expect(backdrop.position).toBe("fixed");
    expect(backdrop.width).toBeGreaterThanOrEqual(vp.width - 1);
    expect(backdrop.height).toBeGreaterThanOrEqual(vp.height - 2);
    expect(backdrop.bgSize).toContain("cover");

    // No legacy gold top-border or translucent narrative card behind borderless narration
    const narrationStyle = await page.locator(".cinematic-spatial-stage").evaluate((el) => {
      const cs = getComputedStyle(el);
      return {
        borderTopWidth: parseFloat(cs.borderTopWidth),
        boxShadow: cs.boxShadow,
        bgColor: cs.backgroundColor,
      };
    });
    expect(narrationStyle.borderTopWidth).toBe(0);
    expect(narrationStyle.boxShadow).toBe("none");

    // Short narrative frame fits within one viewport without unnecessary vertical overflow
    const overflow = await page.evaluate(() => ({
      x: document.documentElement.scrollWidth - window.innerWidth,
      y: document.documentElement.scrollHeight - window.innerHeight,
    }));
    expect(overflow.x).toBeLessThanOrEqual(1);
    expect(overflow.y).toBeLessThanOrEqual(24);

    // Advance to first question and confirm -> verify single-surface reaction bubble (no nested card)
    await page.getByRole("button", { name: "ต่อไป →", exact: true }).click();
    await page.locator(".dream-options button").first().click();
    await page.getByRole("button", { name: "ยืนยัน →" }).click();
    await expect(page.locator('[data-reaction-overlay="true"]')).toBeVisible();
    const reactionCheck = await page.locator('[data-reaction-overlay="true"]').evaluate((el) => {
      const surfaces = el.querySelectorAll(".speech-bubble-surface").length;
      const textCs = getComputedStyle(el.querySelector(".speech-bubble-text")!);
      return {
        surfaces,
        textBg: textCs.backgroundColor,
        textBorderLeft: parseFloat(textCs.borderLeftWidth),
      };
    });
    expect(reactionCheck.surfaces).toBe(1);
    expect(reactionCheck.textBorderLeft).toBe(0);
    expect(reactionCheck.textBg).toMatch(/rgba\(0,\s*0,\s*0,\s*0\)|transparent/);
  }
});

test("travel preview and full-viewport backdrop stay synchronized across all three transport options and edits", async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 390, height: 844 });
  await startToDream(page);
  await page.getByLabel("ความเร็วเรื่องราว").selectOption("2");

  // Complete Scene 0 (period + days)
  await page.getByRole("button", { name: "ต่อไป →", exact: true }).click();
  for (let i = 0; i < 2; i++) {
    await page.locator(".dream-options button").first().click();
    await page.getByRole("button", { name: "ยืนยัน →" }).click();
    await expect(page.locator(".dream-screen")).not.toHaveAttribute("data-presentation-mode", "reaction", { timeout: 10000 });
  }

  // Scene 1: Departure intro -> encounter -> venue -> area -> transport
  await expect(page.locator(".dream-screen.dream-scene-1")).toBeVisible({ timeout: 15000 });
  await page.getByRole("button", { name: "ต่อไป →", exact: true }).click();
  if (await page.locator('[data-encounter-story="true"]').isVisible()) {
    await page.locator('[data-encounter-story="true"] .dream-options button').first().click();
    await page.getByRole("button", { name: "ยืนยัน →" }).click();
  }
  for (const expectedId of ["venue", "area"]) {
    await expect(page.locator(`.dream-card[data-question-id="${expectedId}"]`)).toBeVisible({ timeout: 10000 });
    await page.locator(".dream-options button").first().click();
    await page.getByRole("button", { name: "ยืนยัน →" }).click();
    await expect(page.locator(".dream-screen")).not.toHaveAttribute("data-presentation-mode", "reaction", { timeout: 10000 });
  }

  // Now on transport question: test all three choices synchronize preview + backdrop
  await expect(page.locator('.dream-card[data-question-id="transport"]')).toBeVisible({ timeout: 10000 });

  for (const [label, expectedAsset] of [
    ["รถสาธารณะ", "/images/phase3/travel.webp"],
    ["รถส่วนตัว", "/images/m12/travel-private-car-ev-m14-1.webp"],
    ["ไปกับเพื่อน", "/images/phase3/friends-carpool-arrival-m9a.webp"],
  ] as const) {
    await page.getByRole("button", { name: label, exact: true }).click();
    const backdropBg = await page.locator('[data-layer="backdrop"]').evaluate((el) => getComputedStyle(el).backgroundImage);
    expect(backdropBg).toContain(expectedAsset);
  }

  // Confirm going with friends -> backdrop persists into transport_needs
  await page.getByRole("button", { name: "ยืนยัน →" }).click();
  await expect(page.locator(".dream-screen")).not.toHaveAttribute("data-presentation-mode", "reaction", { timeout: 10000 });
  await expect(page.locator('.dream-card[data-question-id="transport_needs"]')).toBeVisible({ timeout: 10000 });
  const persistedBg = await page.locator('[data-layer="backdrop"]').evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(persistedBg).toContain("/images/phase3/friends-carpool-arrival-m9a.webp");

  // Edit previous answer -> switch to private car and verify synchronization
  await page.getByRole("button", { name: "แก้ไขคำตอบก่อนหน้า" }).click();
  await expect(page.locator('.dream-card[data-question-id="transport"]')).toBeVisible({ timeout: 10000 });
  await page.getByRole("button", { name: "รถส่วนตัว", exact: true }).click();
  const editedBg = await page.locator('[data-layer="backdrop"]').evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(editedBg).toContain("/images/m12/travel-private-car-ev-m14-1.webp");
});

test("entrance cast is horizontally centered and grounded on the floor plane", async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 390, height: 844 });
  await startToDream(page);
  await page.getByLabel("ความเร็วเรื่องราว").selectOption("2");

  // Advance through Scene 0 and Scene 1 to Scene 2 (Entrance)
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
  const castMetrics = await page.locator(".scene-cast").evaluate((cast) => {
    const r = cast.getBoundingClientRect();
    const bear = cast.querySelector(".scene-actor .avatar-render")!.getBoundingClientRect();
    const npc = cast.querySelector(".scene-npc")?.getBoundingClientRect();
    return {
      castCenterDelta: Math.abs(r.left + r.width / 2 - window.innerWidth / 2),
      bearBottomRatio: bear.bottom / window.innerHeight,
      footDiff: npc ? Math.abs(bear.bottom - npc.bottom) : 0,
    };
  });
  expect(castMetrics.castCenterDelta).toBeLessThanOrEqual(28);
  expect(castMetrics.bearBottomRatio).toBeGreaterThanOrEqual(0.38);
  expect(castMetrics.footDiff).toBeLessThanOrEqual(24);
});
