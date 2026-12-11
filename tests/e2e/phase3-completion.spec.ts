import { captureVisual } from "./artifacts";
import { expect, test } from "@playwright/test";
const screenshotPrefix = process.env.E2E_SCREENSHOT_PREFIX ? `${process.env.E2E_SCREENSHOT_PREFIX}-` : "";

test("title skip opens registration directly", async ({ page }, info) => {
  await page.goto("/");
  await captureVisual(page, { path: `screenshots/${screenshotPrefix}resume-regression-after-title-${info.project.name}.png` });
  const skip = page.getByRole("link", { name: "ข้ามบทนำ ไปออกแบบงานเลย" });
  await expect(skip).toBeInViewport();
  await skip.click();
  await expect(page.getByRole("heading", { name: "ทำความรู้จักกันหน่อย" })).toBeVisible();
});
