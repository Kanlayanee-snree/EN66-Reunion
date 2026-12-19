import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";

const retainVisual = process.env.E2E_VISUAL === "1" || process.env.E2E_RECORD === "1";
const demo = process.env.E2E_DEMO === "1";
export default defineConfig({
  testDir: "./tests/e2e",
  outputDir: join(tmpdir(), "en66-playwright", randomUUID()),
  preserveOutput: retainVisual ? "always" : "failures-only",
  workers: 1,
  use: { baseURL: process.env.PLAYWRIGHT_BASE_URL || (demo ? "http://127.0.0.1:3116" : "http://127.0.0.1:3191"), screenshot: "only-on-failure", trace: "retain-on-failure", video: process.env.E2E_RECORD === "1" ? "on" : "retain-on-failure" },
  projects: [{ name: "mobile-chrome", use: { ...devices["Pixel 5"] } }, { name: "desktop-chrome", use: { ...devices["Desktop Chrome"] } }],
  webServer: demo ? undefined : { command: process.env.E2E_PRODUCTION ? "next start --hostname 127.0.0.1 --port 3191" : "next dev --hostname 127.0.0.1 --port 3191", url: "http://127.0.0.1:3191", reuseExistingServer: false },
});
