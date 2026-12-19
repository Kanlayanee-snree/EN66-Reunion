import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { expect, test } from "@playwright/test";
import { captureVisual } from "./artifacts";

function listPublicWebpUrls(): string[] {
  const imagesRoot = resolve(__dirname, "../../public/images");
  const urls: string[] = [];
  function walk(dir: string, prefix: string) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const nextPath = join(dir, entry.name);
      const nextPrefix = `${prefix}/${entry.name}`;
      if (entry.isDirectory()) walk(nextPath, nextPrefix);
      else if (entry.name.endsWith(".webp")) urls.push(nextPrefix);
    }
  }
  walk(imagesRoot, "/images");
  return urls.sort();
}

test("M20 — sticky avatar, simplified schedule, multi-select areas, artist empty state, consolidated encounters, combined budget, downloads, replay, and demo isolation", async ({
  page,
  context,
  request,
}, info) => {
  test.skip(process.env.E2E_M20 !== "1", "Run against isolated M20 verification build with E2E_M20=1");
  test.setTimeout(240000);

  const requests: string[] = [];
  const externalRequests: string[] = [];
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  const badImageResponses: { url: string; status: number }[] = [];
  const webpResponses: string[] = [];
  const origin = new URL(String(info.project.use.baseURL)).origin;
  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("request", (req) => {
    if (new URL(req.url()).origin !== origin) externalRequests.push(req.url());
    if (req.url().startsWith(origin) && req.url().includes("/api/")) requests.push(req.url());
  });
  page.on("response", (res) => {
    const url = res.url();
    if (url.includes("/images/") || url.includes("/_next/image")) {
      if (res.status() >= 400) badImageResponses.push({ url, status: res.status() });
      if (/\.webp(\?|$)/i.test(url)) webpResponses.push(url);
    }
  });

  await page.goto("/");
  const webpUrls = listPublicWebpUrls();
  expect(webpUrls.length).toBeGreaterThanOrEqual(65);
  const decodeResults = await page.evaluate(async (urls) => {
    return Promise.all(
      urls.map(async (src) => {
        const img = new Image();
        img.src = src;
        try {
          await img.decode();
          return { src, ok: img.naturalWidth > 0 && img.naturalHeight > 0 };
        } catch {
          return { src, ok: false };
        }
      }),
    );
  }, webpUrls);
  expect(decodeResults.filter((r) => !r.ok)).toEqual([]);
  await page.getByRole("link", { name: /ข้ามบทนำ/ }).click();
  await page.getByLabel(/ชื่อสมมติหรือชื่อเล่นสมมติ/).fill("หมีเอ็มยี่สิบ");
  await page.getByLabel(/สาขาวิศวกรรม/).selectOption("วิศวกรรมคอมพิวเตอร์");
  await page.getByRole("button", { name: "ไปแต่งตัวกัน" }).click();
  await page.getByRole("button", { name: "ข้ามบทสนทนา" }).click();

  // 3. Sticky live avatar preview in Dressing Room
  const preview = page.locator(".wardrobe-preview");
  await expect(preview).toBeVisible();
  const pos = await preview.evaluate((el) => getComputedStyle(el).position);
  expect(pos).toBe("sticky");
  await page.evaluate(() => window.scrollTo(0, 400));
  const boxAfterScroll = await preview.boundingBox();
  expect(boxAfterScroll?.y ?? 999).toBeLessThan(120);
  await captureVisual(page, { path: `screenshots/m20-wardrobe-sticky-${info.project.name}.png` });

  await page.getByRole("button", { name: "รับ Guest Pass" }).click();
  await page.getByRole("button", { name: "ต่อไป →" }).click();
  await page.getByRole("button", { name: "ข้ามบทสนทนา" }).click();
  await page.getByLabel("ความเร็วเรื่องราว").selectOption("2");

  // Scene 0: Simplified schedule selection (no CalendarSummaryVisual)
  await expect(page.locator(".dream-screen.dream-scene-0")).toBeVisible({ timeout: 20000 });
  await page.getByRole("button", { name: "ต่อไป →", exact: true }).click();
  await expect(page.locator(".calendar-summary-visual")).toHaveCount(0);
  await page.locator('.dream-card[data-question-id="period"] .dream-options button').first().click();
  await page.getByRole("button", { name: "ยืนยัน →" }).click();
  await expect(page.locator(".calendar-summary-visual")).toHaveCount(0);
  await page.locator('.dream-card[data-question-id="days"] .dream-options button').first().click();
  await page.getByRole("button", { name: "ยืนยัน →" }).click();

  // Loop through Scenes 1..9 with targeted M20 + M21 assertions
  let sawCombinedBudget = false;
  let sawMultiArea = false;
  let sawArtistEmpty = false;
  let sawTableChallenge = false;
  let sawTransportNeeds = false;

  for (let scene = 1; scene < 10; scene++) {
    await expect(page.locator(`.dream-screen.dream-scene-${scene}`)).toBeVisible({ timeout: 20000 });
    for (let guard = 0; guard < 40; guard++) {
      if (!(await page.locator(`.dream-screen.dream-scene-${scene}`).count())) break;
      const next = page.getByRole("button", { name: "ต่อไป →", exact: true });
      if (await next.isVisible()) {
        await next.click();
        continue;
      }
      const encounter = page.locator('[data-encounter-story="true"]');
      if (await encounter.isVisible()) {
        // Consolidated: only Scene 2 entrance encounter appears in story, without skip button
        expect(scene).toBe(2);
        await expect(page.getByRole("button", { name: "ข้ามเรื่องนี้" })).toHaveCount(0);
        await expect(encounter.locator(".dream-options button")).toHaveCount(5);
        await page.screenshot({ path: `/tmp/en22/regression/entrance-${info.project.name}.png`, fullPage: false });
        await encounter.locator(".dream-options button").first().click();
        await expect(page.locator('.scene-stage [role="status"]')).toBeVisible();
        continue;
      }
      // Consolidated: no Scene 6 relationship prompt
      await expect(page.getByRole("heading", { name: /เรื่องต่อกับ/ })).toHaveCount(0);

      // Check Combined Budget Scene in Scene 7
      const combined = page.locator('[data-combined-budget-planner="true"]');
      if (await combined.isVisible()) {
        sawCombinedBudget = true;
        await expect(page.getByRole("heading", { name: "งานนี้เราตั้งงบกันเท่าไหร่ดี?" })).toBeVisible();
        await expect(combined.locator(".dream-hint")).toHaveCount(0);
        await expect(combined.locator(".budget-non-additive")).toHaveCount(0);
        const ledger = page.locator('[data-budget-ledger="true"]');
        await expect(ledger).toBeVisible();
        await expect(ledger).toContainText("ยังไม่ได้เลือก");

        // Select max=500 first, then comfort=1000 -> invalid range alert & disabled confirm
        const comfortGroup = page.getByRole("group", { name: "ราคาที่อยากจ่าย" });
        const maxGroup = page.getByRole("group", { name: "ราคาสูงสุดที่ยอมจ่าย" });
        await maxGroup.getByRole("button", { name: "301–500 บาท" }).click();
        await comfortGroup.getByRole("button", { name: "701–1,000 บาท" }).click();
        await expect(combined.getByRole("alert")).toBeVisible();
        const confirmBudget = page.getByRole("button", { name: "ยืนยันงบประมาณและไปต่อ" });
        await expect(confirmBudget).toBeDisabled();
        await expect(maxGroup.getByRole("button", { name: "301–500 บาท" })).toBeDisabled();

        // Equal band (1000 === 1000) is valid & updates live ledger notebook
        await maxGroup.getByRole("button", { name: "701–1,000 บาท" }).click();
        await expect(ledger.locator('[data-summary-slot="comfort"]')).toContainText("701–1,000 บาท");
        await expect(ledger.locator('[data-summary-slot="max"]')).toContainText("701–1,000 บาท");
        await page.screenshot({ path: `/tmp/en22/regression/budget-${info.project.name}.png`, fullPage: false });
        await ledger.scrollIntoViewIfNeeded();
        await page.screenshot({ path: `/tmp/en22/regression/budget-ledger-${info.project.name}.png`, fullPage: false });
        await captureVisual(page, { path: `screenshots/m20-combined-budget-${info.project.name}.png` });
        await confirmBudget.click();
        continue;
      }

      const card = page.locator(".dream-card[data-question-id]");
      const id = (await card.count()) ? await card.getAttribute("data-question-id") : null;
      if (id) {
        expect(["zones", "partner", "extras", "priorities"]).not.toContain(id);
        if (id === "transport_needs") {
          sawTransportNeeds = true;
          await expect(page.locator(".travel-environment")).toHaveCount(0);
          await expect(page.locator(".travel-needs-strip")).toHaveCount(0);
          await page.screenshot({ path: `/tmp/en22/regression/transport_needs-${info.project.name}.png`, fullPage: false });
          await card.locator(".dream-options button").first().click();
        } else if (id === "table_challenge") {
          sawTableChallenge = true;
          await expect(card.getByRole("heading")).toContainText("ภารกิจไม่ทันตั้งตัว!");
          await expect(card.locator(".dream-options button")).toHaveCount(6);
          await page.screenshot({ path: `/tmp/en22/regression/table_challenge-${info.project.name}.png`, fullPage: false });
          await card.locator(".dream-options button").first().click();
        } else if (id === "area") {
          sawMultiArea = true;
          await expect(page.locator(".area-highlight-map")).toBeVisible();
          const opts = card.locator(".dream-options button");
          await opts.nth(0).click();
          await opts.nth(1).click();
          await opts.nth(2).click();
          await opts.nth(1).click(); // deselect
          await expect(card.locator(".dream-hint")).toContainText("คุณเลือกแล้ว 2");
        } else if (id === "theme") {
          await card.locator("textarea").fill("คืนดาว");
        } else if (id === "dress") {
          await card.locator(".interaction-dress button").first().click();
        } else if (id === "artists") {
          sawArtistEmpty = true;
          await expect(card.locator(".ranking-suggestions")).not.toContainText("เพื่อน ๆ คุณสนใจสิ่งนี้");
          await expect(card.locator(".ranking-suggestions ol")).toHaveCount(0);
        } else if (id === "food") {
          await card.locator(".food-menu button").first().click();
        } else {
          await card.locator(".dream-options button").first().click();
        }
        await page.getByRole("button", { name: "ยืนยัน →" }).click();
        continue;
      }
      await page.waitForTimeout(150);
    }
  }

  expect(sawCombinedBudget).toBe(true);
  expect(sawMultiArea).toBe(true);
  expect(sawArtistEmpty).toBe(true);
  expect(sawTableChallenge).toBe(true);
  expect(sawTransportNeeds).toBe(true);

  await expect(page.getByText("จบเรื่องราวฉบับทดลอง")).toBeVisible({ timeout: 20000 });
  const card = page.locator(".persona-result-card");
  await expect(card).toBeVisible();
  await expect(card.locator("h2")).not.toHaveText("");
  await expect(page.getByText(/คู่หูที่เข้ากับคุณ/)).toBeVisible();
  await captureVisual(page, { path: `screenshots/m20-result-${info.project.name}.png` });
  await page.getByRole("button", { name: "ดูโปสเตอร์ของคุณ" }).click();
  await page.getByRole("button", { name: "ดูตัวอย่างสำหรับแชร์" }).click();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "ดาวน์โหลด Personality Card" }).click();
  const personalityDl = await downloadPromise;
  expect(personalityDl.suggestedFilename()).toBe("en66-personality.png");
  const personalityPath = info.outputPath("m20-personality.png");
  await personalityDl.saveAs(personalityPath);
  const personalityBytes = readFileSync(personalityPath);
  expect(personalityBytes.length).toBeGreaterThan(1000);
  expect(personalityBytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");

  const posterDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "ดาวน์โหลด Dream Party Poster" }).click();
  const posterDl = await posterDownload;
  expect(posterDl.suggestedFilename()).toBe("en66-poster.png");
  const posterPath = info.outputPath("m20-poster.png");
  await posterDl.saveAs(posterPath);
  const posterBytes = readFileSync(posterPath);
  expect(posterBytes.length).toBeGreaterThan(1000);
  expect(posterBytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");

  await page.getByRole("button", { name: "กลับไปโปสเตอร์" }).click();
  await page.getByRole("button", { name: "กลับไปหน้าจบเรื่อง" }).click();
  await page.getByRole("button", { name: "เล่นเรื่องนี้ใหม่ (เก็บชื่อและอวตาร)" }).click();
  await expect(page.locator(".dream-progress-pill")).toHaveText("1 / 10");

  // Runtime image, error, and database-free isolation assertions
  expect(badImageResponses).toEqual([]);
  expect(webpResponses.length).toBeGreaterThan(0);
  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
  expect(requests).toEqual([]);
  expect(externalRequests).toEqual([]);
  for (const path of ["/api/player/session", "/api/organizer/session", "/api/health?check=ready", "/organizer", "/privacy", "/character-playground"]) {
    expect((await request.get(path)).status()).toBe(404);
  }
  expect(await context.cookies()).toEqual([]);
  expect(
    await page.evaluate(async () => ({
      local: Object.keys(localStorage),
      session: Object.keys(sessionStorage),
      indexed: await indexedDB.databases(),
    })),
  ).toEqual({ local: [], session: [], indexed: [] });
});
