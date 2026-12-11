import { captureVisual } from "./artifacts";
import { expect, test, type Page } from "@playwright/test";
const screenshotPrefix = process.env.E2E_SCREENSHOT_PREFIX ? `${process.env.E2E_SCREENSHOT_PREFIX}-` : "";

async function reachScene(page: Page, scene: number) {
  if (scene === 0) return;
  await page.getByRole("button", { name: "ข้ามฉาก", exact: true }).click();
  await page.getByRole("button", { name: /ส่ง Final_Project/ }).click();
  await expect(page.getByText("อัปโหลดสำเร็จ · 23:59")).toBeVisible();
  await page.getByRole("button", { name: "ข้ามฉาก", exact: true }).click();
  if (scene === 1) return;
  await page.getByRole("button", { name: "ข้ามฉาก", exact: true }).click();
  await page.getByRole("button", { name: "นอนต่อ เดี๋ยวก็หลับเอง" }).click();
  await page.getByRole("button", { name: "ข้ามฉาก", exact: true }).click();
  await page.getByRole("button", { name: /เปิดแจ้งเตือน/ }).click();
  if (scene === 2) return;
  await page.getByRole("button", { name: "ข้ามแชต" }).click();
  await page.getByRole("button", { name: "ข้ามฉาก", exact: true }).click();
  if (scene === 3) return;
  await page.getByRole("button", { name: "เปิดไฟล์แนบคำเชิญ" }).click();
  await page.getByRole("button", { name: "ข้ามฉาก", exact: true }).click();
  await page.getByRole("button", { name: "ข้ามฉาก", exact: true }).click();
}

for (let scene = 0; scene < 5; scene++) {
  test(`full opening skip from scene ${scene + 1}`, async ({ page }, info) => {
    await page.goto("/preview");
    await reachScene(page, scene);
    await expect(page.locator(".cinema-header")).toContainText(["โปรเจกต์รอบสุดท้าย", "คืนแรกที่ไม่มีเดดไลน์", "EN66 · 00:07", "คำเชิญปริศนา", "คืนนี้มีเรื่อง"][scene]);
    const skip = page.getByRole("link", { name: "ข้ามบทนำ", exact: true });
    await expect(skip).toBeVisible();
    if (scene === 1) await captureVisual(page, {path:`screenshots/${screenshotPrefix}full-skip-bedroom-${info.project.name}.png`});
    await skip.click();
    await expect(page.getByRole("heading", { name: "ทำความรู้จักกันหน่อย" })).toBeVisible();
    await page.waitForTimeout(1000);
    await expect(page.getByRole("heading", { name: "ทำความรู้จักกันหน่อย" })).toBeVisible();
  });
}

test("full opening skip works while paused and at a choice", async ({ page }) => {
  await page.goto("/preview");
  await page.getByRole("button", { name: "หยุดชั่วคราว" }).click();
  await page.getByRole("link", { name: "ข้ามบทนำ", exact: true }).click();
  await expect(page.getByRole("heading", { name: "ทำความรู้จักกันหน่อย" })).toBeVisible();
  await page.goto("/preview");
  await reachScene(page, 1);
  await page.getByRole("button", { name: "ข้ามฉาก", exact: true }).click();
  await expect(page.getByRole("button", { name: "นอนต่อ เดี๋ยวก็หลับเอง" })).toBeVisible();
  await page.getByRole("link", { name: "ข้ามบทนำ", exact: true }).click();
  await expect(page.getByRole("heading", { name: "ทำความรู้จักกันหน่อย" })).toBeVisible();
});

test("full opening skip cancels an in-flight fictional upload", async ({ page }) => {
  await page.goto("/preview");
  await page.getByRole("button", { name: "ข้ามฉาก", exact: true }).click();
  await page.getByRole("button", { name: /ส่ง Final_Project/ }).click();
  await page.getByRole("link", { name: "ข้ามบทนำ", exact: true }).click();
  await expect(page.getByRole("heading", { name: "ทำความรู้จักกันหน่อย" })).toBeVisible();
  await page.waitForTimeout(1000);
  await expect(page.getByRole("heading", { name: "ทำความรู้จักกันหน่อย" })).toBeVisible();
  await expect(page.getByText("อัปโหลดสำเร็จ · 23:59")).toHaveCount(0);
});
