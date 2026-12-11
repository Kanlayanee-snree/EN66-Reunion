import { existsSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { captureVisual } from "./artifacts";

test("visual capture is opt-in and isolated to the test output", async ({page}, info) => {
  await page.setContent("<p>Artifact policy probe</p>");
  await captureVisual(page, {path:"screenshots/probe.png"});
  expect(existsSync(info.outputPath("visual", "probe.png"))).toBe(process.env.E2E_VISUAL === "1");
});
