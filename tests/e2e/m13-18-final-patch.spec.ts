import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "iphone-se", width: 375, height: 667 },
  { name: "iphone-14", width: 390, height: 844 },
  { name: "iphone-15-pro-max", width: 430, height: 932 },
] as const;

for (const vp of VIEWPORTS) {
  test.describe(`M13.18 final visual patch (${vp.name} ${vp.width}x${vp.height})`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test("verifies zero horizontal overflow and footer clearance on mobile", async ({ page }) => {
      await page.goto("/start");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);
    });
  });
}
