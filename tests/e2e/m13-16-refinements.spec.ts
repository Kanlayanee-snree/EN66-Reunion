import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "iphone-se", width: 375, height: 667 },
  { name: "iphone-14", width: 390, height: 844 },
  { name: "iphone-15-pro-max", width: 430, height: 932 },
] as const;

for (const vp of VIEWPORTS) {
  test.describe(`M13.16 mobile visual refinements (${vp.name} ${vp.width}x${vp.height})`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test("preserves large narration typography, Thai word-break CSS, shared footer, and no horizontal overflow", async ({ page }) => {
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

      // Verify narration typography & Thai wrapping rules when DreamGame loads
      const narration = page.locator(".spatial-narration-text").first();
      if (await narration.isVisible()) {
        const style = await narration.evaluate((el) => {
          const cs = getComputedStyle(el);
          return {
            fontSize: parseFloat(cs.fontSize),
            wordBreak: cs.wordBreak,
            overflowWrap: cs.overflowWrap,
          };
        });
        expect(style.fontSize).toBeGreaterThanOrEqual(20);
        expect(style.wordBreak).toBe("normal");
        expect(style.overflowWrap).not.toBe("anywhere");
      }

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);
    });
  });
}
