import { expect, test } from "@playwright/test";

const MOBILE_VIEWPORTS = [
  { name: "375x667", width: 375, height: 667 },
  { name: "390x844", width: 390, height: 844 },
  { name: "430x932", width: 430, height: 932 },
] as const;

async function enterDream(page: import("@playwright/test").Page) {
  await page.goto("/start");
  await page.locator("input").first().fill("มิน");
  await page.locator("select").first().selectOption("วิศวกรรมคอมพิวเตอร์");
  await page.getByRole("button", { name: "ไปแต่งตัวกัน" }).click();
  await page.getByRole("button", { name: "ข้ามบทสนทนา" }).click();
  await page.getByRole("button", { name: "รับ Guest Pass" }).click();
  await page.getByRole("button", { name: "ต่อไป →" }).click();
  await page.getByRole("button", { name: "ข้ามบทสนทนา" }).click();
}

test("M14.1 — zero runtime errors or Next.js dev issues on opening & /start, and EV asset loads cleanly", async ({ page }) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.setViewportSize({ width: 390, height: 844 });
  await enterDream(page);
  await page.getByRole("button", { name: "ต่อไป →" }).click();

  // Answer Scene 1 (period + days) to reach Scene 2
  await page.locator(".dream-card .dream-options button").first().click();
  await page.getByRole("button", { name: "ยืนยัน →" }).click();
  await page.locator(".dream-card .dream-options button").first().click();
  await page.getByRole("button", { name: "ยืนยัน →" }).click();

  // Scene 2 intro -> optional seeded encounter -> venue -> area -> transport
  await page.getByRole("button", { name: "ต่อไป →" }).click();
  if (await page.locator('[data-encounter-story="true"]').isVisible()) {
    await page.locator(".dream-options button").first().click();
    await page.getByRole("button", { name: "ยืนยัน →" }).click();
  }
  await page.getByRole("button", { name: "ห้องจัดเลี้ยงโรงแรม", exact: true }).click();
  await page.getByRole("button", { name: "ยืนยัน →" }).click();
  await page.getByRole("button", { name: "กรุงเทพฯ ชั้นใน", exact: true }).click();
  await page.getByRole("button", { name: "ยืนยัน →" }).click();

  // Select private car and verify M14.1 venue-matched EV artwork
  await page.getByRole("button", { name: "รถส่วนตัว", exact: true }).click();
  await expect(page.locator(".scene-backdrop-layer")).toHaveAttribute(
    "data-backdrop-image",
    "/images/m12/travel-private-car-ev-m14-1.webp",
  );
  const evImg = page.locator('img[src="/images/m12/travel-private-car-ev-m14-1.webp"]').first();
  await expect(evImg).toBeVisible();
  expect(await evImg.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBe(1024);

  // Check Next.js dev overlay (if running in dev mode) for any "1 Issue" / error badge
  const devOverlayIssues = await page.evaluate(() => {
    const portal = document.querySelector("nextjs-portal");
    if (!portal || !portal.shadowRoot) return "";
    return portal.shadowRoot.textContent?.trim() ?? "";
  });

  expect(consoleErrors, `console errors: ${consoleErrors.join(" | ")}`).toEqual([]);
  expect(pageErrors, `page errors: ${pageErrors.join(" | ")}`).toEqual([]);
  expect(devOverlayIssues).not.toMatch(/\b\d+\s+Issue/i);
});

test("M14.1 — Scene 7 consecutive narration and dialogue frames preserve consistent character scale and floor grounding", async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize(MOBILE_VIEWPORTS[1]);
  await enterDream(page);
  await page.getByLabel("ความเร็วเรื่องราว").selectOption("2");

  // Fast-forward through Scenes 1–6 to reach Scene 7 (7 / 10)
  while (true) {
    const progress = await page.locator(".dream-progress-pill").textContent();
    if (progress?.trim() === "7 / 10") break;
    const nextBtn = page.getByRole("button", { name: "ต่อไป →" });
    if (await nextBtn.isVisible()) {
      await nextBtn.click();
      continue;
    }
    const skipEnc = page.getByRole("button", { name: "ข้ามเรื่องนี้" });
    if (await skipEnc.isVisible()) {
      await skipEnc.click();
      continue;
    }
    const card = page.locator(".dream-card");
    if (await card.isVisible()) {
      const qid = await card.getAttribute("data-question-id");
      const textarea = card.locator("textarea");
      if (await textarea.isVisible()) {
        if (qid === "theme") await textarea.fill("คืนดาว");
        else if (qid === "dress") await textarea.fill("กาลา");
      } else {
        const firstOpt = card.locator(".dream-options button:not([disabled])").first();
        if (await firstOpt.isVisible()) await firstOpt.click();
      }
      const confirm = page.getByRole("button", { name: "ยืนยัน →" });
      if (await confirm.isVisible() && await confirm.isEnabled()) {
        await confirm.click();
        await page.waitForTimeout(150);
        continue;
      }
    }
    await page.waitForTimeout(150);
  }

  // Pause immediately on Scene 7 Beat 0 (narration) and measure bear & NPC across mobile widths
  await page.locator(".playback-icon-btn").click();
  for (const vp of MOBILE_VIEWPORTS) {
    await page.setViewportSize(vp);
    await expect(page.locator('.cinematic-spatial-stage[data-frame-kind="narration"]')).toBeVisible();
    const narrationMetrics = await page.evaluate(() => {
      const bear = document.querySelector(".scene-actor .avatar-render")!.getBoundingClientRect();
      const npc = document.querySelector(".scene-npc")!.getBoundingClientRect();
      return { bearW: bear.width, bearH: bear.height, bearBottom: bear.bottom, npcH: npc.height, npcBottom: npc.bottom };
    });

    // Advance beat 0 -> beat 1 (dialogue) by tapping the beat group
    await page.locator(".cinematic-beat-group").click();
    await expect(page.locator('.cinematic-spatial-stage[data-frame-kind="dialogue"]')).toBeVisible();
    const dialogueMetrics = await page.evaluate(() => {
      const bear = document.querySelector(".scene-actor .avatar-render")!.getBoundingClientRect();
      const npc = document.querySelector(".scene-npc")!.getBoundingClientRect();
      return { bearW: bear.width, bearH: bear.height, bearBottom: bear.bottom, npcH: npc.height, npcBottom: npc.bottom };
    });

    // Exact continuity between Scene 7 narration and dialogue frames
    expect(Math.abs(narrationMetrics.bearW - dialogueMetrics.bearW)).toBeLessThanOrEqual(2);
    expect(Math.abs(narrationMetrics.npcH - dialogueMetrics.npcH)).toBeLessThanOrEqual(2);
    expect(Math.abs(narrationMetrics.bearBottom - dialogueMetrics.bearBottom)).toBeLessThanOrEqual(2);
    expect(Math.abs(narrationMetrics.npcBottom - dialogueMetrics.npcBottom)).toBeLessThanOrEqual(2);
    break;
  }
});
