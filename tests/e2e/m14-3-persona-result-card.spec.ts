import { expect, test, type Page } from "@playwright/test";
import { captureVisual } from "./artifacts";

const APPROVED_PERSONA_NAMES = [
  "วิศวกรสายตัก",
  "นักร้องเดซิเบลแตก",
  "เอ็กโทรแว้ด",
  "อินเวอร์เตอร์",
  "ตัวเปิดโอเวอร์โหลด",
  "ตากล้องไม่ยอมกิน",
  "คานรับน้ำหนักแก๊ง",
  "เซ็นเซอร์จับใจสั่น",
  "PM โต๊ะจีน",
  "ฮาร์ดดิสก์ประจำรุ่น",
  "เกียร์ห้าไม่มีเบรก",
  "บั๊กประจำงาน",
];

const RETIRED_PERSONA_NAMES = [
  "หนูกินงบ",
  "แมวคอแตก",
  "หมึกทุกภาค",
  "คาปิแบตหมด",
  "แรคคูนสายลุ้น",
  "กบสร้างคอนเทนต์",
  "สุนัขสายแก๊ง",
  "กระต่ายสายเขิน",
  "สิงโตสายนำ",
  "ช้างความทรงจำ",
  "เสือสายแข่ง",
  "จิ้งจอกเดาไม่ถูก",
];

async function completeStoryToPostgame(page: Page) {
  await page.goto("/start");
  await page.getByLabel(/ชื่อหรือชื่อเล่น|ชื่อสมมติหรือชื่อเล่นสมมติ/).fill("ตัวอย่าง");
  await page.getByLabel(/สาขาวิศวกรรม/).selectOption("วิศวกรรมคอมพิวเตอร์");
  await page.getByRole("button", { name: "ไปแต่งตัวกัน" }).click();
  await page.getByRole("button", { name: "ข้ามบทสนทนา" }).click();
  await page.getByRole("button", { name: "รับ Guest Pass" }).click();
  await page.getByRole("button", { name: "ต่อไป →", exact: true }).click();
  await page.getByRole("button", { name: "ข้ามบทสนทนา" }).click();
  await page.getByLabel("ความเร็วเรื่องราว").selectOption("2");

  for (let scene = 0; scene < 10; scene++) {
    await expect(page.locator(`.dream-screen.dream-scene-${scene}`)).toBeVisible({ timeout: 20000 });
    const intro = page.getByRole("button", { name: "ต่อไป →", exact: true });
    if (await intro.isVisible()) await intro.click();

    for (let guard = 0; guard < 30; guard++) {
      if (!(await page.locator(`.dream-screen.dream-scene-${scene}`).count())) break;

      if (await page.locator('[data-encounter-story="true"]').isVisible()) {
        const skip = page.getByRole("button", { name: "ข้ามเรื่องนี้" });
        if (await skip.isVisible()) {
          await skip.click();
          continue;
        }
        await page.locator('[data-encounter-story="true"] .dream-options button').first().click();
        await page.getByRole("button", { name: "ยืนยัน →" }).click();
        continue;
      }

      const skip = page.getByRole("button", { name: "ข้ามเรื่องนี้" });
      if (await skip.isVisible()) {
        await skip.click();
        continue;
      }

      const card = page.locator(".dream-card[data-question-id]");
      const id = (await card.count()) ? await card.getAttribute("data-question-id") : null;
      if (id) {
        if (id === "theme") {
          await card.locator("textarea").fill("คืนดาว");
        } else if (id === "dress") {
          await card.locator(".interaction-dress button").first().click();
        } else if (id === "artists") {
          // Leave optional artist nomination empty for fastest path
        } else if (id === "food") {
          await card.locator(".food-menu button").first().click();
        } else {
          await card.locator(".dream-options button").first().click();
        }
        await page.getByRole("button", { name: "ยืนยัน →" }).click();
        await expect(page.locator(".dream-card [role=alert]")).toHaveCount(0);
        await page.waitForTimeout(250);
        continue;
      }
      await page.waitForTimeout(250);
    }
  }

  await expect(page.getByText("จบเรื่องราวฉบับทดลอง")).toBeVisible({ timeout: 20000 });
}

test("M14.3 redesigned persona result card and companion cards render cleanly across mobile and desktop", async ({ page }) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 390, height: 844 });
  await completeStoryToPostgame(page);

  const shell = page.locator('[data-persona-result="v2.1"]');
  await expect(shell).toBeVisible();

  // Main card structure and order
  await expect(shell.locator(".persona-brand-mark")).toContainText("EN66");
  await expect(shell.locator(".persona-reveal-heading")).toHaveText("คืนนี้คุณคือ...");
  await expect(shell.locator(".persona-hero-stage .persona-portrait")).toBeVisible();

  const personaName = (await shell.locator(".persona-result-name").innerText()).trim();
  expect(APPROVED_PERSONA_NAMES).toContain(personaName);

  const fullText = await shell.innerText();
  for (const retired of RETIRED_PERSONA_NAMES) {
    expect(fullText).not.toContain(retired);
  }

  await expect(shell.locator(".persona-tagline")).toBeVisible();
  await expect(shell.locator(".persona-desc")).toBeVisible();
  await expect(shell.locator(".persona-trait-chip")).toHaveCount(3);
  await expect(shell.locator(".persona-quote-panel")).toBeVisible();

  // Separate companion section
  const companions = shell.locator(".persona-compat-section");
  await expect(companions).toBeVisible();
  await expect(companions.locator(".persona-compat-heading")).toContainText("คู่หูที่เข้ากับคุณ");
  await expect(companions.locator(".persona-compat-card")).toHaveCount(2);
  await expect(companions.locator('[data-compat-kind="like-minded"]')).toContainText("คู่หูรู้ใจ");
  await expect(companions.locator('[data-compat-kind="complementary"]')).toContainText("คู่หูเติมเต็ม");
  await expect(companions.locator(".persona-compat-closing")).toHaveText("แล้วเพื่อนของคุณเป็นตัวละครอะไรกันนะ?");

  // Verify zero horizontal overflow across mobile and desktop viewports
  const viewports = [
    { width: 375, height: 667, tag: "mobile-375" },
    { width: 390, height: 844, tag: "mobile-390" },
    { width: 430, height: 932, tag: "mobile-430" },
    { width: 1280, height: 900, tag: "desktop-1280" },
  ];

  for (const vp of viewports) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.waitForTimeout(150);
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(overflow.scrollWidth, `No horizontal overflow at ${vp.tag}`).toBeLessThanOrEqual(overflow.clientWidth + 1);

    if (vp.tag === "mobile-390" || vp.tag === "desktop-1280") {
      await shell.scrollIntoViewIfNeeded();
      await captureVisual(shell, { path: `en66-m14-3-result-card-${vp.tag}.png` });
    }
  }

  // Verify postgame answer edit still works cleanly
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "แก้ไขความเห็นเกี่ยวกับงาน" }).click();
  await page.getByLabel("เลือกคำถาม").selectOption("priorities");
  await page.getByRole("button", { name: "บันทึกคำตอบนี้" }).click();
  await expect(page.getByRole("status")).toContainText("บันทึกคำตอบนี้");
  await page.getByRole("button", { name: "กลับไปหน้าจบเรื่อง" }).click();

  // Verify replay button is accessible and restarts the dream cleanly
  await page.getByRole("button", { name: /เล่นเรื่องนี้ใหม่/ }).click();
  await expect(page.locator(".dream-screen.dream-scene-0")).toBeVisible({ timeout: 15000 });
});
