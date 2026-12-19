import { readFile } from "node:fs/promises";
import { expect, test, type Page, type TestInfo } from "@playwright/test";

const customTheme = "คืนดาวเหนือของรุ่น";
const editedTheme = "คืนดาวเหนือริมแม่น้ำ";
const result = "จบเรื่องราวฉบับทดลอง";
const confirmLabel = "ยืนยัน →";

async function screenshot(page: Page, info: TestInfo, name: string) {
  const path = process.env.E2E_VISUAL === "1"
    ? `/tmp/en22/screenshots/${name}-${info.project.name}.png`
    : info.outputPath(`${name}.png`);
  await page.screenshot({ path, animations: "disabled", fullPage: true });
}

async function checkEnergy(page: Page, info: TestInfo, replay: boolean) {
  const card = page.locator('.dream-card[data-question-id="energy"]');
  const confirm = card.getByRole("button", { name: confirmLabel, exact: true });
  const option = (name: string) => card.locator(".energy-stations").getByRole("button", { name, exact: true });
  const zone = (name: string) => page.locator(`.exploration-floorplan [data-zone="${name}"]`);
  const tickets = page.locator("[data-ticket-count]");
  const allocated = page.locator(".golden-ticket-card.allocated");

  await expect(page.locator(".dream-screen")).toHaveClass(/dream-scene-4/);
  const mapImage = page.locator(".exploration-floorplan img");
  await expect(mapImage).toBeVisible();
  await expect.poll(() => mapImage.evaluate((element) => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator(".zone-hotspot")).toHaveCount(6);
  await expect(page.locator(".golden-ticket-card")).toHaveCount(3);
  await expect(card.locator(".energy-stations button")).toHaveCount(12);
  await expect(tickets).toHaveAttribute("data-ticket-count", "0");
  await expect(confirm).toBeDisabled();

  if (replay) {
    await expect(option("ชิมอาหาร")).toHaveAttribute("aria-pressed", "false");
    await expect(option("เต้น")).toHaveAttribute("aria-pressed", "false");
    await option("ภาพหมู่").click();
    await expect(zone("Photobooth")).toHaveAttribute("data-zone-selected", "true");
    await expect(tickets).toHaveAttribute("data-ticket-count", "1");
    await confirm.click();
    return;
  }

  await expect(zone("Food Zone")).toHaveAttribute("data-zone-selected", "false");
  await zone("Food Zone").click();
  const visit = page.locator(".zone-experience");
  await expect(visit).toBeVisible();
  await visit.getByRole("button", { name: "แบ่งขนมกับเพื่อน", exact: true }).click({ timeout: 15_000 });
  await visit.getByRole("button", { name: "เก็บช่วงเวลานี้" }).click();
  await visit.locator('[data-relationship-choice="romance"]').click();
  await expect(visit.locator('[data-relationship-choice="romance"]')).toHaveAttribute("aria-pressed","true");
  await visit.locator('[data-relationship-choice="friendship"]').click();
  await expect(visit.locator('[data-relationship-choice="romance"]')).toHaveAttribute("aria-pressed","false");
  await expect(visit.locator('[data-relationship-choice="friendship"]')).toHaveCSS("background-color","rgb(244, 202, 131)");
  await screenshot(page, info, "food-zone");
  await visit.getByRole("button", { name: "กลับไปดูแผนที่" }).click();
  await expect(zone("Food Zone")).toHaveAccessibleName("สำรวจ Food Zone (เยี่ยมชมแล้ว)");
  await expect(zone("Food Zone")).toHaveAttribute("data-zone-selected", "false");
  await expect(tickets).toHaveAttribute("data-ticket-count", "0");
  await expect(confirm).toBeDisabled();

  await option("ชิมอาหาร").click();
  await expect(zone("Food Zone")).toHaveAttribute("data-zone-selected", "true");
  await expect(allocated).toHaveCount(1);
  await option("ชิมอาหาร").click();
  await expect(zone("Food Zone")).toHaveAttribute("data-zone-selected", "false");
  await expect(tickets).toHaveAttribute("data-ticket-count", "0");
  await expect(confirm).toBeDisabled();

  await option("ชิมอาหาร").click();
  await option("เกมข้ามสาขา").click();
  await option("คาราโอเกะ").click();
  await expect(tickets).toHaveAttribute("data-ticket-count", "3");
  await expect(allocated).toHaveCount(3);
  await expect(zone("Game Zone")).toHaveAttribute("data-zone-selected", "true");
  await expect(option("เต้น")).toBeDisabled();
  await option("เกมข้ามสาขา").click();
  await expect(zone("Game Zone")).toHaveAttribute("data-zone-selected", "false");
  await expect(option("เต้น")).toBeEnabled();
  await option("เต้น").click();
  await expect(zone("Dance Floor")).toHaveAttribute("data-zone-selected", "true");
  await expect(tickets).toHaveAttribute("data-ticket-count", "3");
  await screenshot(page, info, "map-and-tickets");
  await expect(page.getByRole("button", { name: confirmLabel, exact: true })).toHaveCount(1);
  await confirm.click();
}

async function playScenes(page: Page, info: TestInfo, replay = false) {
  const seen = new Set<string>();
  const confirm = page.getByRole("button", { name: confirmLabel, exact: true });
  let revisitedTheme = false;
  let capturedEntrance = false;

  for (let scene = 0; scene < 10; scene++) {
    const screen = page.locator(`.dream-screen.dream-scene-${scene}`);
    await expect(screen).toBeVisible({ timeout: 20_000 });
    await expect(screen.locator('.dream-card[data-question-id="zones"]')).toHaveCount(0);

    for (let guard = 0; guard < 100; guard++) {
      if (!(await screen.isVisible()) || await page.getByText(result).isVisible()) break;
      const next = page.getByRole("button", { name: "ต่อไป →", exact: true });
      if (await next.isVisible()) {
        if (scene === 3 && !replay && !revisitedTheme) {
          revisitedTheme = true;
          await page.getByRole("button", { name: "แก้ไขคำตอบก่อนหน้า" }).click();
          await expect(page.locator('[data-party-designer-studio="true"]')).toBeVisible();
          scene = 1;
          break;
        }
        if (scene === 2 && !replay && !capturedEntrance) {
          capturedEntrance = true;
          await expect(screen.locator(".scene-actor")).toBeVisible();
          const npc = screen.locator(".scene-npc").first();
          await expect(npc).toBeVisible();
          const npcImage = npc.locator("img").first();
          await expect(npc).toHaveAttribute("data-npc-id","friendA");
          await expect(npcImage).toHaveAttribute("src",/friend-a/);
          if (await npcImage.count()) {
            expect(await npcImage.evaluate(async (element) => {
              const image = element as HTMLImageElement;
              await image.decode();
              return image.naturalWidth > 0;
            })).toBe(true);
          }
          await screenshot(page, info, "entrance");
        }
        if (await next.isVisible()) await next.click();
        continue;
      }

      const encounter = screen.locator('[data-encounter-story="true"]');
      if (await encounter.isVisible()) {
        if (!replay) await screenshot(page, info, "entrance-choice");
        await encounter.locator(".dream-options button").first().click();
        continue;
      }

      const scenario = screen.locator('[data-scenario-story="true"]');
      if (await scenario.isVisible()) {
        const scenarioId = await scenario.getAttribute("data-scenario-id");
        if (scenarioId) seen.add(`scenario:${scenarioId}`);
        await scenario.locator(".dream-options button").first().click();
        continue;
      }

      const combinedSchedule = screen.locator('[data-combined-schedule="true"]');
      if (await combinedSchedule.isVisible()) {
        expect(scene).toBe(0);
        seen.add("combined-schedule");
        await combinedSchedule.getByRole("group", { name: "ช่วงเวลาที่สะดวก" }).locator("button").first().click();
        await combinedSchedule.getByRole("group", { name: "วันในสัปดาห์ที่สะดวก" }).locator("button").first().click();
        await combinedSchedule.getByRole("button", { name: /ยืนยันวันเวลาและไปต่อ/ }).click();
        continue;
      }

      const combinedTravel = screen.locator('[data-combined-travel="true"]');
      if (await combinedTravel.isVisible()) {
        expect(scene).toBe(1);
        seen.add("combined-travel");
        await combinedTravel.getByRole("group", { name: "วิธีเดินทางที่ถนัด" }).locator("button").first().click();
        await combinedTravel.getByRole("group", { name: "สิ่งที่อยากให้เตรียมเผื่อเรื่องการเดินทาง" }).locator("button").first().click();
        await combinedTravel.getByRole("button", { name: /ยืนยันการเดินทางและไปต่อ/ }).click();
        continue;
      }

      const partyStudio = screen.locator('[data-party-designer-studio="true"]');
      if (await partyStudio.isVisible()) {
        expect(scene).toBe(2);
        seen.add("party-designer-studio");
        const themeInput = partyStudio.locator('section[aria-label="ธีมงาน"] textarea');
        const dressInput = partyStudio.locator('section[aria-label="Dress Code ที่อยากให้มี"] textarea');
        if (revisitedTheme) {
          await expect(themeInput).toHaveValue(customTheme);
          await themeInput.fill(editedTheme);
          await expect(partyStudio.getByTestId("studio-preview")).toContainText(editedTheme);
        } else {
          await partyStudio.locator(".party-studio-venue-grid button").first().click();
          await partyStudio.locator(".theme-option-grid button").first().click();
          await expect(themeInput).not.toHaveValue("");
          await expect(partyStudio.locator("[data-popularity-stat]")).toHaveCount(0);
          await themeInput.fill(customTheme);
          await partyStudio.locator(".interaction-dress button").first().click();
          await dressInput.fill("เสื้อช็อปติดดาว");
          await expect(partyStudio.getByTestId("studio-preview")).toContainText(customTheme);
          await expect(partyStudio.getByTestId("studio-preview")).toContainText("เสื้อช็อปติดดาว");
        }
        await partyStudio.getByRole("button", { name: /ยืนยันบรรยากาศงาน/ }).click();
        continue;
      }

      const skip = page.getByRole("button", { name: "ข้ามเรื่องนี้" });
      if (await skip.isVisible()) {
        await skip.click();
        continue;
      }

      const combined = screen.locator('[data-combined-budget-planner="true"]');
      if (await combined.isVisible()) {
        expect(scene).toBe(7);
        seen.add("combined-budget");
        const comfort = combined.getByRole("group", { name: "ราคาที่อยากจ่าย" });
        const maximum = combined.getByRole("group", { name: "ราคาสูงสุดที่ยอมจ่าย" });
        const submit = screen.getByRole("button", { name: "ยืนยันงบประมาณและไปต่อ" });
        await maximum.getByRole("button", { name: "301–500 บาท" }).click();
        await comfort.getByRole("button", { name: "701–1,000 บาท" }).click();
        await expect(combined.getByRole("alert")).toBeVisible();
        await expect(submit).toBeDisabled();
        await maximum.getByRole("button", { name: "701–1,000 บาท" }).click();
        await expect(submit).toBeEnabled();
        await screenshot(page, info, "combined-budget");
        await submit.click();
        continue;
      }

      const card = screen.locator(".dream-card[data-question-id]");
      if (!(await card.isVisible())) {
        await page.waitForTimeout(250);
        continue;
      }

      const id = (await card.getAttribute("data-question-id"))!;
      expect(["zones", "partner", "extras", "priorities"]).not.toContain(id);
      expect(!replay || id === "energy").toBe(true);
      if (id === "energy") {
        expect(seen.has(id)).toBe(false);
        await checkEnergy(page, info, replay);
        seen.add(id);
        continue;
      }
      seen.add(id);

      const text = card.locator("textarea");
      if (id === "theme") {
        if (revisitedTheme) {
          await expect(text).toHaveValue(customTheme);
          await text.fill(editedTheme);
        } else {
          const suggestion = card.locator(".theme-option-grid button").first();
          await suggestion.click();
          await expect(text).not.toHaveValue("");
          await expect(card.locator("[data-popularity-stat]")).toHaveCount(0);
          await text.fill(customTheme);
        }
      } else if (id === "dress") {
        if (!revisitedTheme) {
          revisitedTheme = true;
          await screen.getByRole("button", { name: "แก้ไขคำตอบก่อนหน้า" }).click();
          await expect(screen.locator(".dream-card")).toHaveAttribute("data-question-id", "theme");
          continue;
        }
        await card.locator(".interaction-dress button").first().click();
        await text.fill("เสื้อช็อปติดดาว");
      } else if (id === "artists") {
        await expect(card.locator(".ranking-suggestions ol")).toHaveCount(0);
        await text.fill("Artist A, artist a");
        await confirm.click();
        await expect(card.getByRole("alert")).toContainText("แต่ละชื่อต้องไม่ซ้ำกัน");
        await text.fill("ศิลปินสมมติ A, ศิลปินสมมติ B");
        await card.getByRole("button", { name: "เลื่อน ศิลปินสมมติ B ขึ้น" }).click();
        await expect(text).toHaveValue("ศิลปินสมมติ B, ศิลปินสมมติ A");
      } else if (id === "food") {
        await card.locator(".food-menu button").first().click();
      } else if (id === "area") {
        const choices = card.locator(".dream-options button");
        for (const index of [0, 1, 2, 1]) await choices.nth(index).click();
        await expect(choices.nth(0)).toHaveAttribute("aria-pressed", "true");
        await expect(choices.nth(1)).toHaveAttribute("aria-pressed", "false");
        await expect(choices.nth(2)).toHaveAttribute("aria-pressed", "true");
      } else if (id === "suggestions") {
        await text.fill("ขอพื้นที่คุยที่เสียงไม่ดัง");
      } else {
        if (id === "table_challenge") {
          expect(scene).toBe(6);
          await expect(card.getByRole("heading")).toContainText("ภารกิจไม่ทันตั้งตัว");
        }
        if (id === "attendance") expect(scene).toBe(9);
        await card.locator(".dream-options button").first().click();
      }
      await confirm.click();
      await expect(card.getByRole("alert")).toHaveCount(0);
    }
  }

  await expect(page.getByText(result)).toBeVisible({ timeout: 20_000 });
  for (const id of replay ? ["energy", "scenario:solo_friend", "scenario:stage_spotlight", "scenario:last_15_min"] : ["combined-schedule", "area", "combined-travel", "party-designer-studio", "scenario:solo_friend", "energy", "scenario:stage_spotlight", "artists", "table_challenge", "combined-budget", "scenario:last_15_min", "attendance"]) {
    expect(seen.has(id), `visited ${id}`).toBe(true);
  }
}

async function verifyDownloads(page: Page, info: TestInfo) {
  await page.getByRole("button", { name: "ดูโปสเตอร์ของคุณ" }).click();
  await page.getByRole("button", { name: "ดูตัวอย่างสำหรับแชร์" }).click();
  for (const [label, filename] of [
    ["ดาวน์โหลด Personality Card", "en66-personality.png"],
    ["ดาวน์โหลด Dream Party Poster", "en66-poster.png"],
  ]) {
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: label }).click(),
    ]);
    expect(download.suggestedFilename()).toBe(filename);
    const path = info.outputPath(filename);
    await download.saveAs(path);
    const bytes = await readFile(path);
    expect(bytes.length).toBeGreaterThan(1_000);
    expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  }
  await page.getByRole("button", { name: "กลับไปโปสเตอร์" }).click();
  await page.getByRole("button", { name: "กลับไปหน้าจบเรื่อง" }).click();
}

test("database-free demo completes, downloads, replays and blocks server data routes", async ({ page, context, request }, info) => {
  test.skip(process.env.E2E_DEMO !== "1", "Run against the isolated demo with E2E_DEMO=1");
  test.setTimeout(240_000);
  const origin = new URL(String(info.project.use.baseURL)).origin;
  const unsolicitedRequests: string[] = [];
  const brokenAssets: string[] = [];
  const pageErrors: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (["http:", "https:"].includes(url.protocol) && (url.origin !== origin || url.pathname.startsWith("/api/") || !["GET", "HEAD"].includes(request.method()))) {
      unsolicitedRequests.push(`${request.method()} ${url}`);
    }
  });
  page.on("response", (response) => {
    if (response.status() >= 400 && /\/(images\/|_next\/image)/.test(response.url())) {
      brokenAssets.push(`${response.status()} ${response.url()}`);
    }
  });
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.addInitScript(() => performance.setResourceTimingBufferSize(8_000));

  await page.goto("/");
  await expect(page.getByText(/เวอร์ชันทดสอบสำหรับเพื่อน/)).toBeVisible();
  await page.getByRole("link", { name: /ข้ามบทนำ/ }).click();
  await expect(page.getByRole("heading", { name: "ทำความรู้จักกันหน่อย" })).toBeVisible();
  await expect(page.getByRole("checkbox")).toHaveCount(0);
  await expect(page.getByLabel(/เลขท้ายรหัสนักศึกษา/)).toHaveCount(0);
  await screenshot(page, info, "registration");
  await page.getByLabel(/ชื่อสมมติหรือชื่อเล่นสมมติ/).fill("หมีสมมติ");
  await page.getByLabel(/สาขาวิศวกรรม/).selectOption("วิศวกรรมคอมพิวเตอร์");
  await page.getByRole("button", { name: "ไปแต่งตัวกัน" }).click();
  await page.getByRole("button", { name: "ข้ามบทสนทนา" }).click();
  await page.getByRole("button", { name: "รับ Guest Pass" }).click();
  await expect(page.getByText("หมีสมมติ").first()).toBeVisible();
  await page.getByRole("button", { name: "ต่อไป →" }).click();
  await page.getByRole("button", { name: "ข้ามบทสนทนา" }).click();
  await page.getByLabel("ความเร็วเรื่องราว").selectOption("2");

  await playScenes(page, info);
  await expect(page.locator(".persona-result-card h2")).toBeVisible();
  await expect(page.getByText(/คู่หูที่เข้ากับคุณ/)).toBeVisible();
  await screenshot(page, info, "result");
  await verifyDownloads(page, info);

  const edit = page.getByRole("button", { name: "แก้ไขความเห็นเกี่ยวกับงาน" });
  const editor = page.locator(".preference-editor");
  const question = editor.getByLabel("เลือกคำถาม");
  await edit.click();
  await question.selectOption("theme");
  await expect(editor.locator("textarea")).toHaveValue(editedTheme);
  await question.selectOption("dress");
  await expect(editor.locator("textarea")).toHaveValue("เสื้อช็อปติดดาว");
  await question.selectOption("artists");
  await expect(editor.locator("textarea")).toHaveValue("ศิลปินสมมติ B, ศิลปินสมมติ A");
  await expect(question.locator('option[value="zones"]')).toHaveCount(0);
  await question.selectOption("suggestions");
  await expect(editor.locator("textarea")).toHaveValue("");
  await editor.locator("textarea").fill("ขอพื้นที่คุยในห้องที่เข้าถึงง่าย");
  await editor.getByRole("button", { name: "บันทึกคำตอบนี้" }).click();
  await expect(editor.getByRole("status")).toContainText("บันทึกคำตอบนี้");
  await question.selectOption("theme");
  await question.selectOption("suggestions");
  await expect(editor.locator("textarea")).toHaveValue("ขอพื้นที่คุยในห้องที่เข้าถึงง่าย");
  await editor.getByRole("button", { name: "กลับไปหน้าจบเรื่อง" }).click();

  await page.getByRole("button", { name: "เล่นเรื่องนี้ใหม่ (เก็บชื่อและอวตาร)" }).click();
  await expect(page.locator(".dream-progress-pill")).toHaveText("1 / 10");
  await playScenes(page, info, true);
  await edit.click();
  await question.selectOption("energy");
  for (const activity of ["ชิมอาหาร", "เต้น", "คาราโอเกะ"]) {
    await expect(editor.getByRole("button", { name: activity, exact: true })).toHaveAttribute("aria-pressed", "true");
  }
  await expect(editor.getByRole("button", { name: "ภาพหมู่", exact: true })).toHaveAttribute("aria-pressed", "false");
  await question.selectOption("suggestions");
  await expect(editor.locator("textarea")).toHaveValue("ขอพื้นที่คุยในห้องที่เข้าถึงง่าย");

  expect(unsolicitedRequests).toEqual([]);
  expect(brokenAssets).toEqual([]);
  expect(pageErrors).toEqual([]);
  for (const path of ["/api/player/session", "/api/organizer/session", "/api/health?check=ready", "/organizer", "/privacy", "/character-playground"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(async () => ({
    local: Object.keys(localStorage),
    session: Object.keys(sessionStorage),
    indexed: await indexedDB.databases(),
  }))).toEqual({ local: [], session: [], indexed: [] });

  const metrics = await page.evaluate(() => {
    const entries = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
    const images = entries.filter((entry) => /\/images\/|\/_next\/image/.test(entry.name));
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
    return {
      durationMs: navigation.duration,
      domContentLoadedMs: navigation.domContentLoadedEventEnd,
      imageRequests: images.length,
      webpRequests: images.filter((entry) => {
        const url = new URL(entry.name);
        return /\.webp$/i.test(url.searchParams.get("url") ?? url.pathname);
      }).length,
      imageTransferBytes: images.reduce((total, entry) => total + entry.transferSize, 0),
      totalTransferBytes: entries.reduce((total, entry) => total + entry.transferSize, navigation.transferSize),
    };
  });
  expect(metrics.webpRequests).toBeGreaterThan(0);
  await info.attach("journey-resource-timing", { body: JSON.stringify(metrics, null, 2), contentType: "application/json" });
  console.log(`M22 ${info.project.name} first play and replay ${JSON.stringify(metrics)}`);
});
