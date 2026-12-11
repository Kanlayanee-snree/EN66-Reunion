import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { personas } from "../../src/features/story/persona-catalog";

const dbUrl = process.env.DATABASE_URL ?? "";
const persistenceActive = process.env.EN66_LOCAL_PERSISTENCE === "1" && Boolean(dbUrl);

if (persistenceActive) {
  const u = new URL(dbUrl);
  if (u.hostname !== "127.0.0.1" || u.port !== "55489" || !["/en66_m162_test","/en66_m192_test"].includes(u.pathname)) {
    throw new Error("Refusing non-isolated EN66 test database in E2E");
  }
}

test.describe("M16.2 real browser-to-PostgreSQL player journey", () => {
  test.skip(!persistenceActive, "Requires EN66_LOCAL_PERSISTENCE=1 and isolated en66_m162_test DATABASE_URL");

  test("registers, saves drafts, recovers across reload, finalizes authoritatively, edits postgame, replays with 1 accepted response, and enforces CSRF/privacy", async ({
    page,
    context,
    request,
  }) => {
    test.setTimeout(180000);
    const uniqueName = `E2Eผู้เล่น${Date.now().toString(36)}`;
    const db = new PrismaClient({ datasources: { db: { url: dbUrl } } });

    try {
      // 1. Open /start and verify bootstrap cookie + privacy notice acknowledgement
      await page.goto("/start");
      const ackBox = page.locator('[data-privacy-ack="true"] input[type="checkbox"]');
      await expect(ackBox).toBeVisible({ timeout: 15000 });

      const cookies = await context.cookies();
      const sessionCookie = cookies.find((c) => c.name === "__Host-en66_session");
      expect(sessionCookie).toBeTruthy();
      expect(sessionCookie?.httpOnly).toBe(true);
      expect(sessionCookie?.sameSite).toBe("Strict");

      // Zero session tokens in localStorage
      const lsLen = await page.evaluate(() => window.localStorage.length);
      expect(lsLen).toBe(0);

      // Fill registration with Lucky Draw 0042; button stays disabled until privacy notice is acknowledged
      await page.getByLabel(/ชื่อหรือชื่อเล่น/).fill(uniqueName);
      await page.getByLabel(/สาขาวิศวกรรม/).selectOption("วิศวกรรมคอมพิวเตอร์");
      await page.getByLabel(/สนใจร่วม Lucky Draw/).check();
      await page.getByLabel(/เลขท้ายรหัสนักศึกษา 4 หลัก/).fill("0042");

      const submitReg = page.getByRole("button", { name: "ไปแต่งตัวกัน" });
      await expect(submitReg).toBeDisabled();
      await ackBox.check();
      await expect(submitReg).toBeEnabled();
      await submitReg.click();

      // Advance through dressing intro -> wardrobe -> guest pass -> closing -> Scene 0
      await page.getByRole("button", { name: "ข้ามบทสนทนา" }).click();
      await page.getByRole("button", { name: "รับ Guest Pass" }).click();
      await page.getByRole("button", { name: "ต่อไป →", exact: true }).click();
      await page.getByRole("button", { name: "ข้ามบทสนทนา" }).click();

      await expect(page.locator(".dream-screen.dream-scene-0")).toBeVisible({ timeout: 20000 });
      await page.getByLabel("ความเร็วเรื่องราว").selectOption("2");

      // Answer Scene 0 questions and verify draft saved to PostgreSQL
      const intro0 = page.getByRole("button", { name: "ต่อไป →", exact: true });
      if (await intro0.isVisible()) await intro0.click();

      for (const qid of ["period", "days"]) {
        const card = page.locator(`.dream-card[data-question-id="${qid}"]`);
        await expect(card).toBeVisible({ timeout: 15000 });
        await card.locator(".dream-options button").first().click();
        await page.getByRole("button", { name: "ยืนยัน →" }).click();
      }

      // Wait for real checkpoint save confirmation
      await expect(page.locator('[data-save-status="saved"]')).toBeVisible({ timeout: 10000 });

      // Verify PostgreSQL participant + draw 0042 + draft playthrough
      const participant = await db.participant.findFirstOrThrow({
        where: { draw: { name: uniqueName } },
        include: { draw: true, runs: true, accepted: true },
      });
      expect(participant.draw?.digits).toBe("0042");
      expect(participant.privacyNoticeVersion).toBe("local-synthetic-v1");
      expect(participant.privacyAcknowledgedAt).not.toBeNull();
      expect(participant.runs).toHaveLength(1);
      expect(participant.runs[0].status).toBe("draft");
      expect(participant.runs[0].revision).toBeGreaterThanOrEqual(1);
      expect(participant.accepted).toBeNull();
      const firstRunSeed = participant.runs[0].seed;

      // 2. Hard browser reload mid-story -> must recover session and resume at Scene 1 without re-registering!
      await page.reload();
      await expect(page.locator(".dream-screen.dream-scene-1")).toBeVisible({ timeout: 20000 });
      await page.getByLabel("ความเร็วเรื่องราว").selectOption("2");

      // Complete Scenes 1..9
      let sawRealThemePopularity = false;
      for (let scene = 1; scene < 10; scene++) {
        await expect(page.locator(`.dream-screen.dream-scene-${scene}`)).toBeVisible({ timeout: 20000 });
        const intro = page.getByRole("button", { name: "ต่อไป →", exact: true });
        if (await intro.isVisible()) await intro.click();

        for (let guard = 0; guard < 30; guard++) {
          if (!(await page.locator(`.dream-screen.dream-scene-${scene}`).count())) break;
          if (await page.locator('[data-encounter-story="true"]').isVisible()) {
            const skip = page.getByRole("button", { name: "ข้ามเรื่องนี้" });
            if (await skip.isVisible()) {
              await skip.click();
              continue;
            }
            await page.locator('[data-encounter-story="true"] .dream-options button').first().click();
            await page.getByRole("button", { name: "ยืนยัน →" }).click();
            continue;
          }
          const skip = page.getByRole("button", { name: "ข้ามเรื่องนี้" });
          if (await skip.isVisible()) {
            await skip.click();
            continue;
          }
          const card = page.locator(".dream-card[data-question-id]");
          const id = (await card.count()) ? await card.getAttribute("data-question-id") : null;
          if (id) {
            if (id === "theme") {
              const popSource = await card.locator("[data-popularity-source]").getAttribute("data-popularity-source");
              expect(["ok", "insufficient_data"]).toContain(popSource);
              sawRealThemePopularity = true;
              await card.locator("textarea").fill("คืนดาว");
            } else if (id === "dress") {
              await card.locator(".interaction-dress button").first().click();
            } else if (id === "artists") {
              // Optional empty artist nomination
            } else if (id === "food") {
              await card.locator(".food-menu button").first().click();
            } else {
              await card.locator(".dream-options button").first().click();
            }
            await page.getByRole("button", { name: "ยืนยัน →" }).click();
            await expect(page.locator(".dream-card [role=alert]")).toHaveCount(0);
            await page.waitForTimeout(250);
            continue;
          }
          await page.waitForTimeout(250);
        }
      }

      expect(sawRealThemePopularity).toBe(true);

      // 3. Authoritative finalization -> Postgame displays exact server-computed persona
      await expect(page.getByText("จบเรื่องราวฉบับทดลอง")).toBeVisible({ timeout: 20000 });
      const acceptedAfter = await db.acceptedResponse.findUniqueOrThrow({
        where: { participantId: participant.id },
        include: { playthrough: true },
      });
      expect(acceptedAfter.playthrough.status).toBe("completed");
      expect(acceptedAfter.playthrough.scoringVersion).toBe("v2.1");
      const serverScoring = JSON.parse(acceptedAfter.playthrough.score as string) as {
        selectedPersonaId: string | null;
      };
      const expectedPersonaName =
        personas.find((p) => p.id === serverScoring.selectedPersonaId)?.name ?? "คืนในแบบของคุณ";
      await expect(page.locator(".persona-result-name")).toHaveText(expectedPersonaName);

      // 4. Reload on Postgame -> recovers authoritative server result directly
      await page.reload();
      await expect(page.getByText("จบเรื่องราวฉบับทดลอง")).toBeVisible({ timeout: 20000 });
      await expect(page.locator(".persona-result-name")).toHaveText(expectedPersonaName);

      // 5. Postgame suggestion save -> persists via PATCH /api/player/response without creating extra accepted responses
      await page.getByRole("button", { name: "แก้ไขความเห็นเกี่ยวกับงาน" }).click();
      await page.getByLabel("เลือกคำถาม").selectOption("suggestions");
      await page.getByLabel(/มีไอเดียหรืออยากฝากอะไรถึงทีมจัดงานไหม/).fill("E2Eข้อเสนอแนะลับ");
      await page.getByRole("button", { name: "บันทึกคำตอบนี้" }).click();
      await expect(page.locator(".preference-editor").getByRole("status")).toContainText("บันทึกคำตอบนี้");
      await page.getByRole("button", { name: "กลับไปหน้าจบเรื่อง" }).click();

      const acceptedAfterEdit = await db.acceptedResponse.findUniqueOrThrow({
        where: { participantId: participant.id },
        include: { playthrough: true },
      });
      expect(acceptedAfterEdit.revision).toBe(2);
      expect(JSON.stringify(acceptedAfterEdit.playthrough.state)).toContain("E2Eข้อเสนอแนะลับ");

      // 6. Replay -> creates new draft playthrough with independent server seed; accepted count remains exactly 1
      await page.getByRole("button", { name: /เล่นเรื่องนี้ใหม่/ }).click();
      await expect(page.locator(".dream-screen.dream-scene-0")).toBeVisible({ timeout: 20000 });

      const runsAfterReplay = await db.playthrough.findMany({
        where: { participantId: participant.id },
        orderBy: { createdAt: "asc" },
      });
      const replayDraft = runsAfterReplay.find((r) => r.status === "draft");
      expect(replayDraft).toBeTruthy();
      expect(replayDraft!.seed).not.toBe(firstRunSeed);
      const acceptedCount = await db.acceptedResponse.count({ where: { participantId: participant.id } });
      expect(acceptedCount).toBe(1);

      // 7. HTTP security boundary checks (CSRF 403 + privacy-safe popularity)
      const csrfRes = await request.post("/api/player/registration", {
        headers: { origin: "http://evil.example", "content-type": "application/json" },
        data: { name: "evil", major: "วิศวกรรมคอมพิวเตอร์", luckyDraw: false, digits: "", noticeVersion: "local-synthetic-v1", acknowledged: true },
      });
      expect(csrfRes.status()).toBe(403);

      const popRes = await request.get("/api/player/popularity?kind=themes");
      expect(popRes.status()).toBe(200);
      const popBody = await popRes.text();
      expect(popBody).not.toContain(uniqueName);
      expect(popBody).not.toContain("0042");
      expect(popBody).not.toContain("E2Eข้อเสนอแนะลับ");

      const privPop = await request.get("/api/player/popularity?kind=question&questionId=suggestions");
      expect(privPop.status()).toBe(400);
    } finally {
      await db.$disconnect();
    }
  });
});
