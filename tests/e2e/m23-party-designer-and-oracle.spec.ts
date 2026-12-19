import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

async function enterStudio(page: Page) {
  await page.goto("/");
  await page.getByRole("link", { name: /ข้ามบทนำ/ }).click();
  await page.getByLabel(/ชื่อสมมติหรือชื่อเล่นสมมติ/).fill("นนท์");
  await page.getByLabel(/สาขาวิศวกรรม/).selectOption("วิศวกรรมคอมพิวเตอร์");
  await page.getByRole("button", { name: "ไปแต่งตัวกัน" }).click();
  await page.getByRole("button", { name: "ข้ามบทสนทนา" }).click();
  await page.getByRole("button", { name: "รับ Guest Pass" }).click();
  await page.getByRole("button", { name: "ต่อไป →" }).click();
  await page.getByRole("button", { name: "ข้ามบทสนทนา" }).click();
  await page.getByLabel("ความเร็วเรื่องราว").selectOption("2");

  // Fast-forward through Scene 0 & Scene 1
  for (let guard = 0; guard < 40; guard++) {
    const studio = page.locator('[data-party-designer-studio="true"]');
    if (await studio.isVisible()) return studio;

    const next = page.getByRole("button", { name: "ต่อไป →", exact: true });
    if (await next.isVisible()) {
      await next.click();
      continue;
    }
    const encounter = page.locator('[data-encounter-story="true"]');
    if (await encounter.isVisible()) {
      await encounter.locator(".dream-options button").first().click();
      continue;
    }
    const combinedSchedule = page.locator('[data-combined-schedule="true"]');
    if (await combinedSchedule.isVisible()) {
      await combinedSchedule.getByRole("group", { name: "ช่วงเวลาที่สะดวก" }).locator("button").first().click();
      await combinedSchedule.getByRole("group", { name: "วันในสัปดาห์ที่สะดวก" }).locator("button").first().click();
      await combinedSchedule.getByRole("button", { name: /ยืนยันวันเวลาและไปต่อ/ }).click();
      continue;
    }
    const combinedTravel = page.locator('[data-combined-travel="true"]');
    if (await combinedTravel.isVisible()) {
      await combinedTravel.getByRole("group", { name: "วิธีเดินทางที่ถนัด" }).locator("button").first().click();
      await combinedTravel.getByRole("group", { name: "สิ่งที่อยากให้เตรียมเผื่อเรื่องการเดินทาง" }).locator("button").first().click();
      await combinedTravel.getByRole("button", { name: /ยืนยันการเดินทางและไปต่อ/ }).click();
      continue;
    }
    const card = page.locator(".dream-card[data-question-id]");
    if (await card.isVisible()) {
      await card.locator(".dream-options button").first().click();
      await card.getByRole("button", { name: "ยืนยัน →", exact: true }).click();
      continue;
    }
    await page.waitForTimeout(150);
  }
  throw new Error("Could not reach Party Designer Studio");
}

test("M23 — Party Designer Studio sticky preview, 3 behavioral scenarios, Oracle Booth & EN66 Oracle Card", async ({
  page,
}, info) => {
  test.setTimeout(120_000);
  await mkdir("/tmp/en23-screenshots", { recursive: true });
  const apiCalls: string[] = [];
  page.on("request", (req) => {
    if (req.url().includes("/api/")) apiCalls.push(req.url());
  });

  const studio = await enterStudio(page);
  const preview = studio.getByTestId("studio-preview");
  await expect(preview).toBeVisible();

  // Select free combination: outdoor venue + custom theme + custom dress
  await studio.locator(".party-studio-venue-grid button", { hasText: "พื้นที่จัดงานกลางแจ้ง" }).click();
  const themeInput = studio.locator('section[aria-label="ธีมงาน"] textarea');
  await themeInput.fill("สวนแห่งความทรงจำ EN66");
  const dressInput = studio.locator('section[aria-label="Dress Code ที่อยากให้มี"] textarea');
  await dressInput.fill("สมาร์ตแคชชวล");

  await expect(preview).toContainText("พื้นที่จัดงานกลางแจ้ง");
  await expect(preview).toContainText("สวนแห่งความทรงจำ EN66");
  await expect(preview).toContainText("สมาร์ตแคชชวล");
  await expect(preview.locator("img.party-studio-bg")).toHaveAttribute("src", /venue-outdoor-v1\.webp/);

  // Scroll down and verify preview stays sticky in viewport without covering the confirm button
  const confirmStudio = studio.getByRole("button", { name: /ยืนยันบรรยากาศงาน/ });
  await confirmStudio.scrollIntoViewIfNeeded();
  const previewBox = await preview.boundingBox();
  const confirmBox = await confirmStudio.boundingBox();
  expect(previewBox).not.toBeNull();
  expect(confirmBox).not.toBeNull();
  expect(previewBox!.y).toBeGreaterThanOrEqual(0);
  expect(previewBox!.y + previewBox!.height).toBeLessThanOrEqual(confirmBox!.y + 2);

  await page.screenshot({
    path: `/tmp/en23-screenshots/party-designer-${info.project.name}.png`,
    animations: "disabled",
  });

  await confirmStudio.click();

  const seenScenarios = new Set<string>();
  for (let guard = 0; guard < 240; guard++) {
    if (await page.getByText("จบเรื่องราวฉบับทดลอง").isVisible()) break;

    const next = page.getByRole("button", { name: "ต่อไป →", exact: true });
    if (await next.isVisible()) {
      await next.click();
      continue;
    }

    const scenario = page.locator('[data-scenario-story="true"]');
    if (await scenario.isVisible()) {
      const scenarioId = (await scenario.getAttribute("data-scenario-id"))!;
      seenScenarios.add(scenarioId);
      await expect(page.locator(".dream-card .dream-kicker")).toHaveCount(0);
      await expect(page.locator('[data-speech-bubble="true"]')).toHaveCount(0);
      if (scenarioId === "solo_friend") {
        await page.screenshot({
          path: `/tmp/en23-screenshots/scenario-${info.project.name}.png`,
          animations: "disabled",
          fullPage: true,
        });
      }
      await scenario.locator(".dream-options button").first().click();
      // Immediate same-page NPC reaction must appear
      await expect(page.locator('.speech-bubble-group[data-reaction-overlay="true"]')).toBeVisible();
      continue;
    }

    const combinedBudget = page.locator('[data-combined-budget-planner="true"]');
    if (await combinedBudget.isVisible()) {
      await combinedBudget.getByRole("group", { name: "ราคาที่อยากจ่าย" }).locator("button").first().click();
      await combinedBudget.getByRole("group", { name: "ราคาสูงสุดที่ยอมจ่าย" }).locator("button").first().click();
      await page.getByRole("button", { name: "ยืนยันงบประมาณและไปต่อ" }).click();
      continue;
    }

    const card = page.locator(".dream-card[data-question-id]");
    if (await card.isVisible()) {
      await expect(card.locator(".dream-kicker")).toHaveCount(0);
      const qid = await card.getAttribute("data-question-id");
      if (qid === "food") {
        await card.locator(".food-menu button").first().click();
      } else if (qid === "energy") {
        await card.locator(".energy-stations button").first().click();
      } else if (qid === "artists" || qid === "suggestions") {
        // Optional text fields can be submitted empty
      } else {
        if (qid === "attendance") {
          await expect(card).toContainText("ไปแน่นอน");
          await expect(card).toContainText("อาจจะไป ขึ้นกับเงื่อนไข");
          await expect(card).toContainText("ไม่น่าไป");
        }
        await card.locator(".dream-options button").first().click();
      }
      await card.getByRole("button", { name: "ยืนยัน →", exact: true }).click();
      continue;
    }
    await page.waitForTimeout(150);
  }

  expect([...seenScenarios].sort()).toEqual(["last_15_min", "solo_friend", "stage_spotlight"]);

  // Character Personality AND single borderless 3D Oracle Card are BOTH directly visible on the summary page
  const deepAnalysis = page.locator('[data-deep-analysis="true"]');
  await expect(deepAnalysis).toBeVisible({ timeout: 20_000 });
  await expect(deepAnalysis).toContainText("ตัวตนของคุณเวลาอยู่กับผู้คน");
  await expect(deepAnalysis).toContainText("จุดแข็งลึก ๆ ที่คนรอบตัวไว้ใจ");
  await expect(deepAnalysis).toContainText("มุมอ่อนไหวและด้านที่ซ่อนไว้ข้างใน");
  await expect(deepAnalysis).toContainText("วิธีคิดและจังหวะชีวิตที่เป็นคุณ");
  await expect(page.locator(".persona-result-card")).not.toContainText("ดูที่มาจากการเลือกของคุณ");
  await expect(page.locator(".persona-compat-section")).toContainText("คู่หูที่เข้ากับคุณ");

  // Single clean share dropdown button with downward chevron (zero emojis) + verify actual PNG exports
  const shareTrigger = page.getByRole("button", { name: "บันทึกภาพ / แชร์" });
  await expect(shareTrigger).toBeVisible();
  await shareTrigger.click();
  const storyBtn = page.getByRole("menuitem", { name: "บันทึกรูป IG Story (9:16)" });
  const feedBtn = page.getByRole("menuitem", { name: "บันทึกรูปโพสต์ (4:5)" });
  await expect(storyBtn).toBeVisible();
  await expect(feedBtn).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "แชร์ภาพตอนนี้" })).toBeVisible();
  await page.screenshot({
    path: `/tmp/en23-screenshots/redesigned-summary-${info.project.name}.png`,
    animations: "disabled",
  });

  const [storyDownload] = await Promise.all([
    page.waitForEvent("download"),
    storyBtn.click(),
  ]);
  await storyDownload.saveAs("/tmp/en23-screenshots/exported-story-9x16.png");

  await shareTrigger.click();
  const [feedDownload] = await Promise.all([
    page.waitForEvent("download"),
    feedBtn.click(),
  ]);
  await feedDownload.saveAs("/tmp/en23-screenshots/exported-feed-4x5.png");

  const oracleBooth = page.locator('[data-oracle-booth="true"]');
  await expect(oracleBooth).toBeVisible();
  const singleCard = oracleBooth.locator('[data-oracle-choice="0"]');
  await expect(singleCard).toBeVisible();
  await expect(oracleBooth.locator('[data-oracle-choice]')).toHaveCount(1);
  const cardBackImg = singleCard.locator(".oracle-card-back-art");
  await expect(cardBackImg).toHaveAttribute("src", /oracle-card-back-v1\.webp/);
  await expect.poll(() => cardBackImg.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);

  const cardStyles = await singleCard.evaluate((el) => {
    const style = window.getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    return {
      paddingTop: style.paddingTop,
      borderTopWidth: style.borderTopWidth,
      width: rect.width,
    };
  });
  expect(cardStyles.paddingTop).toBe("0px");
  expect(cardStyles.borderTopWidth).toBe("0px");
  expect(cardStyles.width).toBeGreaterThanOrEqual(190);

  await oracleBooth.scrollIntoViewIfNeeded();
  await cardBackImg.evaluate((el) => (el as HTMLImageElement).decode().catch(() => {}));
  await page.screenshot({
    path: `/tmp/en23-screenshots/single-oracle-${info.project.name}.png`,
    animations: "disabled",
  });

  await singleCard.click();
  await expect(oracleBooth).toHaveAttribute("data-oracle-revealed", "true");
  const oracleCard = page.locator('[data-oracle-card="true"]');
  await expect(oracleCard).toContainText("คำทำนายประจำคืน");
  await expect(oracleCard).toContainText("ลางดีชวนลุ้นคืนนี้");
  await expect(oracleCard).toContainText("ภารกิจนำโชค");
  await expect(oracleCard).toContainText("ไพ่คู่หูนำโชค");
  await page.screenshot({
    path: `/tmp/en23-screenshots/oracle-revealed-${info.project.name}.png`,
    animations: "disabled",
  });
  await oracleBooth.getByRole("button", { name: "ดูด้านหลังไพ่อีกครั้ง" }).click();
  await expect(oracleBooth).toHaveAttribute("data-oracle-revealed", "false");
  await expect(deepAnalysis).toBeVisible();

  expect(apiCalls).toEqual([]);
});
