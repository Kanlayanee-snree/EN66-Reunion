import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  use: { baseURL: "http://127.0.0.1:3191", trace: "on-first-retry", video: process.env.E2E_RECORD ? "on" : "off" },
  projects: [{ name: "mobile-chrome", use: { ...devices["Pixel 5"] } }, { name: "desktop-chrome", use: { ...devices["Desktop Chrome"] } }],
  webServer: { command: process.env.E2E_PRODUCTION ? "next start --hostname 127.0.0.1 --port 3191" : "next dev --hostname 127.0.0.1 --port 3191", url: "http://127.0.0.1:3191", reuseExistingServer: false },
});
