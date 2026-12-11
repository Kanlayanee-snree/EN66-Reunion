import { test, expect } from "@playwright/test";

test("release gate protects QA pages without blocking the normal opening", async ({ request }) => {
  const enabled = process.env.EN66_ENABLE_QA === "1";
  for (const route of ["/character-playground", "/concert-preview", "/food-preview", "/planning-preview", "/theme-preview", "/travel-preview", "/treasurer-preview", "/zone-preview"]) {
    expect((await request.get(route)).status(), route).toBe(enabled ? 200 : 404);
  }
  expect((await request.get("/preview")).status()).toBe(200);
  expect((await request.get("/start")).status()).toBe(200);
});
