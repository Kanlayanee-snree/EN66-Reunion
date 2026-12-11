import { basename } from "node:path";
import { test, type Locator, type Page } from "@playwright/test";

type ScreenshotOptions = NonNullable<Parameters<Page["screenshot"]>[0]>;

/** Optional visual QA stays inside this test's unique Playwright output directory. */
export async function captureVisual(target: Page | Locator, options: ScreenshotOptions): Promise<void> {
  if (process.env.E2E_VISUAL !== "1") return;
  const name = basename(options.path ?? "capture.png");
  const path = test.info().outputPath("visual", name);
  await target.screenshot({ ...options, path });
}
