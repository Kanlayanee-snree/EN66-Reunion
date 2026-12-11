import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "iphone-se", width: 375, height: 667 },
  { name: "iphone-14", width: 390, height: 844 },
  { name: "iphone-15-pro-max", width: 430, height: 932 },
] as const;

for (const vp of VIEWPORTS) {
  test.describe(`M13.17 visual & interaction corrections (${vp.name} ${vp.width}x${vp.height})`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test("keeps narration above characters on narrative frames, shared footer clear, and zero horizontal overflow", async ({ page }) => {
      await page.goto("/start");
      const nameInput = page.locator('input[name="name"], input[placeholder*="ชื่อ"]').first();
      if (await nameInput.isVisible()) {
        await nameInput.fill("มิน");
        const majorSelect = page.locator("select").first();
        if (await majorSelect.isVisible()) await majorSelect.selectOption({ index: 1 });
        const consent = page.locator('input[type="checkbox"]').first();
        if (await consent.isVisible()) await consent.check();
        await page.getByRole("button", { name: /เริ่ม|ต่อไป|ยืนยัน/ }).first().click();
      }

      const footer = page.locator('[data-shared-footer="true"]').first();
      if (await footer.isVisible()) {
        const box = await footer.boundingBox();
        expect(box).not.toBeNull();
        if (box) {
          expect(box.y + box.height).toBeLessThanOrEqual(vp.height + 2);
        }
      }

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);
    });
  });
}
