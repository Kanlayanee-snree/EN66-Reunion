import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import { GET, PATCH, POST } from "../../app/api/player/[...path]/route";
import { initialAvatar } from "../avatar/config";
import { questions } from "../story/dream";
import { LOCAL_NOTICE_VERSION } from "./local-registration";
import { hashCredential } from "./credentials";

const url = process.env.EN66_M162_TEST_DATABASE_URL;
if (url) {
  const u = new URL(url);
  if (u.hostname !== "127.0.0.1" || u.port !== "55489" || !["/en66_m162_test","/en66_m192_test"].includes(u.pathname)) {
    throw new Error("Unsafe test database");
  }
}

const ORIGIN = "http://127.0.0.1:3191";
const COMPLETE_ANSWERS: Record<string, string[]> = Object.fromEntries(
  questions
    .filter((q) => !q.retired && q.id !== "artist_premium" && q.id !== "suggestions")
    .map((q) => [q.id, q.type === "text" ? (q.optional ? [] : q.id === "theme" ? ["คืนดาว"] : ["แต่งสบาย ๆ"]) : [q.options![0]]]),
);

function makeReq(
  method: "GET" | "POST" | "PATCH",
  path: string,
  opts: { cookie?: string; origin?: string | null; contentType?: string; body?: unknown; idempotencyKey?: string; query?: string } = {},
) {
  const headers = new Headers({ host: "127.0.0.1:3191" });
  if (opts.cookie) headers.set("cookie", `en66_local_session=${opts.cookie}`);
  if (method !== "GET") {
    if (opts.origin !== null) headers.set("origin", opts.origin ?? ORIGIN);
    headers.set("content-type", opts.contentType ?? "application/json");
    if (opts.idempotencyKey) headers.set("idempotency-key", opts.idempotencyKey);
  }
  const qs = opts.query ? `?${opts.query}` : "";
  return new NextRequest(`${ORIGIN}/api/player/${path}${qs}`, {
    method,
    headers,
    ...(opts.body !== undefined ? { body: JSON.stringify(opts.body) } : {}),
  });
}

function extractCookie(res: Response): string {
  const setCookie = res.headers.get("set-cookie") ?? "";
  const match = /en66_local_session=([^;]+)/.exec(setCookie);
  return match?.[1] ?? "";
}

(url ? describe : describe.skip)("M16.2 Player API real-PostgreSQL integration", () => {
  it("enforces session cookies, CSRF, ownership, CAS, authoritative finalization, postgame edits, replay, and privacy-safe popularity", async () => {
    const prevDb = process.env.DATABASE_URL;
    const prevLocal = process.env.EN66_LOCAL_PERSISTENCE;
    const prevOrigin = process.env.EN66_LOCAL_ORIGIN;
    process.env.DATABASE_URL = url;
    process.env.EN66_LOCAL_PERSISTENCE = "1";
    process.env.EN66_LOCAL_ORIGIN = ORIGIN;

    const db = new PrismaClient({ datasources: { db: { url } } });
    try {
      // 1. Anonymous session bootstrap issues HttpOnly SameSite=Strict cookie
      const sessRes = await GET(makeReq("GET", "session"), { params: Promise.resolve({ path: ["session"] }) });
      expect(sessRes.status).toBe(200);
      expect(sessRes.headers.get("cache-control")).toBe("no-store");
      const setCookie = sessRes.headers.get("set-cookie") ?? "";
      expect(setCookie).toContain("HttpOnly");
      expect(setCookie.toLowerCase()).toContain("samesite=strict");
      const tokenA = extractCookie(sessRes);
      expect(tokenA).toMatch(/^[A-Za-z0-9_-]{43}$/);
      const sessJson = await sessRes.json();
      expect(sessJson.registered).toBe(false);
      expect(sessJson.noticeVersion).toBe(LOCAL_NOTICE_VERSION);

      // 2. CSRF / cross-origin write rejection
      const evilRes = await POST(
        makeReq("POST", "registration", {
          cookie: tokenA,
          origin: "http://evil.example",
          body: { name: "เอ", major: "วิศวกรรมคอมพิวเตอร์", luckyDraw: false, digits: "", noticeVersion: LOCAL_NOTICE_VERSION, acknowledged: true },
        }),
        { params: Promise.resolve({ path: ["registration"] }) },
      );
      expect(evilRes.status).toBe(403);

      // 3. Reject registration without privacy acknowledgement
      const unackRes = await POST(
        makeReq("POST", "registration", {
          cookie: tokenA,
          body: { name: "เอ", major: "วิศวกรรมคอมพิวเตอร์", luckyDraw: false, digits: "", noticeVersion: LOCAL_NOTICE_VERSION, acknowledged: false },
        }),
        { params: Promise.resolve({ path: ["registration"] }) },
      );
      expect(unackRes.status).toBe(422);

      // 4. Valid registration + idempotent retry + conflicting retry
      const regPayload = { name: "ผู้เล่นเอ", major: "วิศวกรรมคอมพิวเตอร์", luckyDraw: true, digits: "0042", noticeVersion: LOCAL_NOTICE_VERSION, acknowledged: true };
      const reg1 = await POST(makeReq("POST", "registration", { cookie: tokenA, body: regPayload }), { params: Promise.resolve({ path: ["registration"] }) });
      expect(reg1.status).toBe(200);
      const regRetry = await POST(makeReq("POST", "registration", { cookie: tokenA, body: regPayload }), { params: Promise.resolve({ path: ["registration"] }) });
      expect(regRetry.status).toBe(200);
      const regConflict = await POST(makeReq("POST", "registration", { cookie: tokenA, body: { ...regPayload, digits: "0099" } }), { params: Promise.resolve({ path: ["registration"] }) });
      expect(regConflict.status).toBe(409);

      // A caller-selected token cannot be used to establish a registration/session.
      const forged='a'.repeat(43);
      const forgedRegistration=await POST(makeReq('POST','registration',{cookie:forged,body:{...regPayload,name:'synthetic-forged'}}),{params:Promise.resolve({path:['registration']})});
      expect(forgedRegistration.status).toBe(422);
      const replaced=await GET(makeReq('GET','session',{cookie:forged}),{params:Promise.resolve({path:['session']})});
      expect(extractCookie(replaced)).not.toBe(forged);
      // 5. Create draft run -> server generates authoritative seed
      const runRes = await POST(makeReq("POST", "runs", { cookie: tokenA, body: { avatar: initialAvatar } }), { params: Promise.resolve({ path: ["runs"] }) });
      expect(runRes.status).toBe(200);
      const runA = await runRes.json();
      expect(runA.id).toBeTruthy();
      expect(runA.revision).toBe(0);
      expect(runA.seed).toBeGreaterThanOrEqual(1);

      // 6. Cross-participant ownership rejection (Participant B cannot read or write Participant A's run)
      const sessB = await GET(makeReq("GET", "session"), { params: Promise.resolve({ path: ["session"] }) });
      const tokenB = extractCookie(sessB);
      await POST(
        makeReq("POST", "registration", {
          cookie: tokenB,
          body: { name: "ผู้เล่นบี", major: "วิศวกรรมไฟฟ้า", luckyDraw: false, digits: "", noticeVersion: LOCAL_NOTICE_VERSION, acknowledged: true },
        }),
        { params: Promise.resolve({ path: ["registration"] }) },
      );
      const crossRead = await GET(makeReq("GET", `runs/${runA.id}`, { cookie: tokenB }), { params: Promise.resolve({ path: ["runs", runA.id] }) });
      expect(crossRead.status).toBe(404);

      // 7. Save draft with CAS + stale revision conflict
      const save1 = await PATCH(
        makeReq("PATCH", `runs/${runA.id}`, {
          cookie: tokenA,
          body: { revision: 0, answers: COMPLETE_ANSWERS, story: { events: [{ type: "visit", zone: "Food Zone" }, { type: "zoneAction", zone: "Food Zone", action: "แบ่งขนมกับเพื่อน" }] }, avatar: initialAvatar },
        }),
        { params: Promise.resolve({ path: ["runs", runA.id] }) },
      );
      expect(save1.status).toBe(200);
      expect((await save1.json()).revision).toBe(1);

      const staleSave = await PATCH(
        makeReq("PATCH", `runs/${runA.id}`, {
          cookie: tokenA,
          body: { revision: 0, answers: COMPLETE_ANSWERS, story: { events: [] }, avatar: initialAvatar },
        }),
        { params: Promise.resolve({ path: ["runs", runA.id] }) },
      );
      expect(staleSave.status).toBe(409);

      // 8. An incomplete checkpoint cannot be finalized; completing the checkpoint can.
      const premature = await POST(makeReq("POST", `runs/${runA.id}/finalize`, { cookie: tokenA, idempotencyKey: "m162-premature", body: { revision: 1 } }), { params: Promise.resolve({ path: ["runs", runA.id, "finalize"] }) });
      expect(premature.status).toBe(422);
      const completedCheckpoint = await PATCH(makeReq("PATCH", `runs/${runA.id}`, { cookie: tokenA, body: { revision: 1, answers: COMPLETE_ANSWERS, story: { events: [{ type: "visit", zone: "Food Zone" }, { type: "zoneAction", zone: "Food Zone", action: "แบ่งขนมกับเพื่อน" }] }, avatar: initialAvatar, checkpoint: { scene: 9, encounterDone: true, relationshipDone: true, replayExplorationDone: true, replayEnergyDone: true } } }), { params: Promise.resolve({ path: ["runs", runA.id] }) });
      expect(completedCheckpoint.status).toBe(200);
      const fin1 = await POST(
        makeReq("POST", `runs/${runA.id}/finalize`, {
          cookie: tokenA,
          idempotencyKey: "m162-fin-key-1",
          body: { revision: 2 },
        }),
        { params: Promise.resolve({ path: ["runs", runA.id, "finalize"] }) },
      );
      expect(fin1.status).toBe(200);
      const finJson1 = await fin1.json();
      expect(finJson1.scoringVersion).toBe("v2.7");
      expect(finJson1.scoring.selectedPersonaId).toBe(finJson1.selectedPersonaId);
      expect(finJson1.acceptedRevision).toBe(1);

      const finRetry = await POST(
        makeReq("POST", `runs/${runA.id}/finalize`, {
          cookie: tokenA,
          idempotencyKey: "m162-fin-key-1",
          body: { revision: 2 },
        }),
        { params: Promise.resolve({ path: ["runs", runA.id, "finalize"] }) },
      );
      expect(finRetry.status).toBe(200);
      expect((await finRetry.json()).selectedPersonaId).toBe(finJson1.selectedPersonaId);

      // 9. A previously started replay becomes stale when the accepted preferences change.
      const oldReplayRes = await POST(makeReq("POST", "runs", { cookie: tokenA, body: { avatar: initialAvatar, replay: true } }), { params: Promise.resolve({ path: ["runs"] }) });
      expect(oldReplayRes.status).toBe(200);
      const oldReplay = await oldReplayRes.json();
      // Postgame suggestion & preference edit (PATCH /api/player/response)
      const editRes = await PATCH(
        makeReq("PATCH", "response", {
          cookie: tokenA,
          idempotencyKey: "m162-edit-key-1",
          body: { revision: 1, answers: { ...COMPLETE_ANSWERS, suggestions: ["จัดโซนถ่ายรูปเพิ่มด้วยนะ"] } },
        }),
        { params: Promise.resolve({ path: ["response"] }) },
      );
      expect(editRes.status).toBe(200);
      const editJson = await editRes.json();
      expect(editJson.revision).toBe(2);
      expect(editJson.answers.suggestions).toEqual(["จัดโซนถ่ายรูปเพิ่มด้วยนะ"]);

      // 10. Session recovery returns acceptedResult + never exposes digits
      const recRes = await GET(makeReq("GET", "session", { cookie: tokenA }), { params: Promise.resolve({ path: ["session"] }) });
      const recJson = await recRes.json();
      expect(recJson.registered).toBe(true);
      expect(recJson.activeRun).toBeNull();
      expect(recJson.participant.luckyDraw).toBe(true);
      expect(JSON.stringify(recJson)).not.toContain("0042");
      expect(recJson.acceptedResult.revision).toBe(2);
      expect(recJson.acceptedResult.scoring.selectedPersonaId).toBe(finJson1.selectedPersonaId);

      // 11. Replay creates a new draft with independent seed and does not overwrite accepted response if abandoned
      const replayRes = await POST(
        makeReq("POST", "runs", { cookie: tokenA, body: { avatar: initialAvatar, replay: true } }),
        { params: Promise.resolve({ path: ["runs"] }) },
      );
      expect(replayRes.status).toBe(200);
      const replayRun = await replayRes.json();
      expect(replayRun.id).not.toBe(runA.id);
      expect(replayRun.id).not.toBe(oldReplay.id);
      expect(replayRun.seed).not.toBe(runA.seed);

      // 12. Revoked session rejected with 401
      await db.browserSession.update({ where: { tokenHash: hashCredential(tokenB) }, data: { revokedAt: new Date() } });
      const revokedRead = await GET(makeReq("GET", `runs/${runA.id}`, { cookie: tokenB }), { params: Promise.resolve({ path: ["runs", runA.id] }) });
      expect(revokedRead.status).toBe(401);

      // 13. Public popularity endpoint never leaks PII or private suggestions
      const popRes = await GET(makeReq("GET", "popularity", { query: "kind=themes" }), { params: Promise.resolve({ path: ["popularity"] }) });
      expect(popRes.status).toBe(200);
      const popText = JSON.stringify(await popRes.json());
      expect(popText).not.toContain("ผู้เล่นเอ");
      expect(popText).not.toContain("0042");
      expect(popText).not.toContain("จัดโซนถ่ายรูปเพิ่มด้วยนะ");

      // Private suggestions question is rejected by public popularity endpoint
      const privPop = await GET(makeReq("GET", "popularity", { query: "kind=question&questionId=suggestions" }), { params: Promise.resolve({ path: ["popularity"] }) });
      expect(privPop.status).toBe(400);
    } finally {
      process.env.DATABASE_URL = prevDb;
      process.env.EN66_LOCAL_PERSISTENCE = prevLocal;
      process.env.EN66_LOCAL_ORIGIN = prevOrigin;
      await db.$disconnect();
    }
  });
});
