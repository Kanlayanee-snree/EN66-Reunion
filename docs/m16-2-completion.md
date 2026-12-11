# M16.2 — Player API, Secure Browser Sessions, Frontend Integration, and Real End-to-End Persistence

**Date:** 2026-12-10\
**Repository:** `/Users/pangkanlayanee/Projects/en66-reunion`\
**Branch:** `visual-polish` (base `HEAD = b4a0659`)\
**Verdicts:**
- **M17 Local Readiness:** **NO-GO** pending a reviewed publication policy that prevents cross-time differencing of public aggregates and completion of the acceptance checks listed below.
- **Production Deployment Readiness:** **NO-GO** (pending M18–M19 owner-approved legal privacy notice, automated 90-day retention/deletion + backup restore verification, organizer IdP/MFA, load testing, and physical iPhone Safari review)

---

## 1. Implemented Player API Routes & Security Boundary

Implemented in [src/app/api/player/[...path]/route.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/app/api/player/%5B...path%5D/route.ts), backed by [persistence.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/server/persistence.ts), [local-registration.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/server/local-registration.ts), [http-boundary.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/server/http-boundary.ts), and [popularity.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/server/popularity.ts):

| Endpoint | Method | Auth / CSRF / Limits | Behavior & Contract |
| --- | --- | --- | --- |
| `/api/player/session` | `GET` | Same-site (`Sec-Fetch-Site !== cross-site`), `Cache-Control: no-store` | Issues opaque 32-byte `HttpOnly`, `SameSite=Strict` (`Secure` in prod) cookie `en66_local_session` when missing/expired/revoked. Returns `{ registered, sessionStatus, participant: { name, major, luckyDraw } \| null, activeRun, acceptedResult, noticeVersion, mode }`. Never returns `digits`, `tokenHash`, or other participants' data. |
| `/api/player/registration` | `POST` | Same-origin `Origin`, `application/json`, cookie required, rate-limited `10/min` | Validates registration (11 majors, display name, optional 4-digit string `digits`) + explicit privacy notice acknowledgement (`noticeVersion: "local-synthetic-v1"`, `acknowledged: true`). Atomically creates `Participant`, optional `DrawEntry`, and `BrowserSession` (SHA-256 hash only). Idempotent on identical retry (`200`), `409` on conflicting retry. |
| `/api/player/runs` | `POST` | Valid owner session + CSRF, `120/min` | Accepts `{ avatar, replay?: boolean }`. Creates or reuses active draft with server-generated random `seed` (guaranteed distinct on replay), copying accepted answers by value and resetting story events. Never modifies `AcceptedResponse`. |
| `/api/player/runs/:id` | `GET` | Valid owner session (`401` if invalid, `404` if non-owned/missing) | Returns owner's active draft `{ id, revision, seed, avatar, state }`. |
| `/api/player/runs/:id` | `PATCH` | Valid owner session + CSRF, `120/min`, 32 KiB max body | Optimistic revision CAS (`revision`), validates draft answers via `validateAnswers(..., "draft")` and story events via `validateStory(..., seed)`. Returns `{ revision: revision + 1 }` or `409` on stale revision / `422` on invalid payload. |
| `/api/player/runs/:id/finalize` | `POST` | Valid owner session + CSRF + `Idempotency-Key` | Participant-locked (`SELECT ... FOR UPDATE`) transactional finalization. Validates final answers & story, executes authoritative Scoring V2.1 with server seed, marks run `completed` (immutable via PG trigger), atomically upserts `AcceptedResponse`, records `FinalizationOperation`. Returns `{ runId, scoringVersion, selectedPersonaId, scoring, acceptedRevision }`. |
| `/api/player/result` | `GET` | Valid owner session (`401` / `404`) | Returns owner's authoritative accepted result `{ runId, revision, answers, avatar, scoring }`. |
| `/api/player/response` | `PATCH` | Valid owner session + CSRF + `Idempotency-Key` | Postgame `PreferenceEditor` / `suggestions` edit with revision CAS. Creates a new immutable completed `Playthrough` preserving the prior run's immutable `score`/`scoreInput`/`scoringVersion`, and atomically advances `AcceptedResponse` without duplicating accepted count. |
| `/api/player/popularity` | `GET` | Same-site, `Cache-Control: no-store` | Query `?kind=themes\|artists\|question&questionId=...`. Aggregates over `AcceptedResponse` only. Enforces `MIN_PUBLIC_RESPONDENTS = 5` and `MIN_PUBLIC_CELL_COUNT = 5`. Rejects private questions (`suggestions`, `budget_*`, `extras`, `attendance`, `conditions`) with `400`. Does not include participant records or arbitrary participant-submitted text in a single response; cross-time inference remains unresolved. |

- **Local-Only Guard:** All endpoints require `EN66_LOCAL_PERSISTENCE=1`, exact `EN66_LOCAL_ORIGIN` (the configured loopback origin), and `safeLocalDatabaseUrl` (`127.0.0.1:55489/en66_m162_test`), returning `503` otherwise so production/remote databases cannot be touched accidentally.

---

## 2. Frontend Persistence, Recovery & Privacy Boundaries

- **Session & Registration ([phase2.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/registration/phase2.tsx), [player-api.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/registration/player-api.ts)):**
  - Single-flight bootstrap on mount (`GET /api/player/session`). When `503` (standalone preview / unit tests), gracefully stays in local-preview mode with zero regressions.
  - When active, renders a distinct development-only privacy-notice acknowledgement checkbox (`local-synthetic-v1`) separate from optional Lucky Draw opt-in. Prevents duplicate clicks and does not advance until `POST /api/player/registration` confirms `200`.
  - Automatically recovers mid-story drafts (`activeRun`) or completed Postgame results (`acceptedResult`) on browser reload or close/reopen while the HttpOnly cookie remains valid.
- **Checkpoints, Conflicts & Authoritative Finalization ([dream-game.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream-game.tsx), [postgame-hub.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/postgame-hub.tsx)):**
  - Serialized single-flight checkpoint save queue (`PATCH /api/player/runs/:id`) triggered ONLY on meaningful committed transitions (answer confirm, encounter/greeting choice, zone visit/action, relationship choice) — never on animation frames or keystrokes.
  - Minimal unobtrusive Thai sync pill (`.dream-sync-pill`: `กำลังบันทึก...`, `บันทึกแล้ว`, `บันทึกไม่สำเร็จ · ลองใหม่`, `พบข้อมูลใหม่กว่าในแท็บอื่น · โหลดล่าสุด` on `409`).
  - Scene 9 completion awaits authoritative server finalization (`POST /api/player/runs/:id/finalize`) with a stable per-run `Idempotency-Key`, displays retry UI on failure without falsely showing completion, and renders the authoritative server `ScoringV21Result` in `PersonalityCard` and `ResultSharePreview`.
- **Real Popularity UI ([theme-controls.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/theme-controls.tsx), [dream-game.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream-game.tsx)):**
  - Reuses the approved `เพื่อน ๆ คุณสนใจสิ่งนี้` heading, showing real respondent counts/percentages when `status === "ok"` or an honest `"ยังไม่มีข้อมูลเพียงพอ (แสดงแนวโน้มเมื่อมีผู้ตอบครบ 5 คนขึ้นไป)"` state when below threshold.
- **Recovery Limits (Documented):** Recovery requires the persistent `HttpOnly` browser session cookie; clearing cookies, session expiry/revocation, or switching devices cannot recover prior identity without an approved recovery mechanism.

---

## 3. Dependency Security Status

- `next` is upgraded to **`16.5.1`** (`eslint-config-next@16.5.1`) and `zod` to **`4.6.7`**.
- `npm audit --omit=dev`: **0 critical vulnerabilities** (the M16.1 critical Next.js runtime advisory is resolved). Remaining 6 high findings in `--omit=dev` (and 9 total in full `npm audit`) involve dependency paths including dev/CLI toolchains (`prisma@6.19.3 → @prisma/config → deepmerge-ts/effect`, `vitest@3.2.7 → tinypool/@vitest/mocker`, `@playwright/test@1.51.1 → playwright`), which require separate compatibility and deployment-path assessment; no blanket audit fix was applied.

---

## 4. Verification Matrix

| Check | Scope / Command | Status | Evidence |
| --- | --- | --- | --- |
| RED Popularity Tests | `npx vitest run src/features/server/popularity.test.ts` (pre-impl) | **PASS (RED confirmed)** | Failed missing `./popularity` before implementation |
| Full Unit Test Suite | `npm test -- --reporter=dot` | **PASS** | `59` passed, `5` DB-gated skipped (`347` tests passed in the latest run) |
| Real PostgreSQL Server & API Integration | `EN66_TEST_DATABASE_URL=... EN66_M162_TEST_DATABASE_URL=... npx vitest run src/features/server/` | **PASS** | `9` files passed / 1 skipped (`15` tests passed / 1 skipped); isolated aggregate integration separately verified against synthetic data |
| Prisma Schema Validation | `DATABASE_URL=... npx prisma validate` | **PASS** | Schema valid against all 5 applied migrations on `en66_m162_test` |
| Artifact Policy Check | `node --test tests/tooling/artifact-policy.test.cjs` | **PASS** | `2 / 2` passed |
| Production Build | `npm run build` (preserving `next-env.d.ts`) | **PASS** | Next.js `16.5.1`, 13 static routes + dynamic `/api/player/[...path]` |
| TypeScript Typecheck | `npm run typecheck` | **PASS** | `0` errors |
| ESLint | `npm run lint` | **PASS** | `0` errors, `0` warnings |
| Real Browser-to-PostgreSQL E2E | Focused local synthetic Playwright journeys | **PASS** | Gameplay 4/4 and API 2/2 across desktop and mobile Chromium. Full production suite and physical devices NOT RUN; see handoff for scope and earlier invocation failure. |
| Patch Hygiene | `git diff --check` | **PASS** | Clean |
| Physical iPhone Safari Playtest | Real device verification | **NOT RUN** | Requires owner's physical iPhone |

---

## Outstanding constraints and corrections

- Cross-time differencing of live aggregate results can reveal a change even though small cells and totals are suppressed within a single response. A reviewed publication/snapshot policy is required before claiming the aggregate endpoint is privacy-safe for release. Arbitrary custom labels remain suppressed.
- Scene checkpoints are client-supplied and do not prove that a player actually completed each scene. This local gate is not an anti-fraud boundary.
- Completed story photo metadata is recovered for up to 50 recent runs. Existing records without `kind` are not silently backfilled. Free Roam captures created after a run are currently session-only.
- Recovery depends on the browser cookie and does not extend to another device, deleted cookies, or an expired session. The local notice is synthetic and production collection remains disabled.
- The artist editor requests the already-existing conditional cost answer again when nominations change, before an atomic save; it does not add a survey question.
- Test evidence in this document is historical unless explicitly tied to the final code-state fingerprint in the latest handoff. Physical iPhone and human acceptance remain NOT RUN.

## 5. Local Startup Commands (Isolated Test Database Only)

```bash
# 1. Confirm isolated disposable PostgreSQL cluster is running on 127.0.0.1:55489
pg_isready -h 127.0.0.1 -p 55489

# 2. Run Next.js production server against en66_m162_test
EN66_LOCAL_PERSISTENCE=1 \
EN66_LOCAL_ORIGIN=http://127.0.0.1:3195 \
DATABASE_URL="postgresql://$USER@127.0.0.1:55489/en66_m162_test?schema=public" \
npx next start --hostname 127.0.0.1 --port 3195
```

---

## 6. M17 Organizer Dashboard Handoff

- **Authoritative Source of Truth:** Query `AcceptedResponse` joined to its completed `Playthrough` (`status = 'completed'`, filtered by `questionnaireVersionId = 'en66-current-26-v1'`) so every recognized participant counts **at most once**, replays never inflate metrics, and postgame `PATCH /api/player/response` edits are reflected immediately.
- **Required Organizer Endpoints (Private Auth + RBAC + MFA):**
  - `GET /api/organizer/summary`: total consenting registrations, completed runs, accepted responses, major breakdown, all 26 question distributions with explicit denominators (`eligibleCount`, `answeredCount`, `skippedCount`, `notApplicableCount`), budget band distributions (ordered bands, never computing means over `2001+`), ranked artist nominations (unique count + rank 1/2/3 counts), persona distribution (by `scoringVersion`), and private `suggestions` list.
  - `GET /api/organizer/custom-answers`: authorized review of raw custom `theme`, `dress`, `artists`, and `suggestions` text (strictly separated from public `/api/player/popularity`).
  - `GET /api/organizer/export`: formula-injection-safe CSV export (escaping leading `= + - @ \t \r`) excluding `DrawEntry.digits` by default; separate `draw_admin`-scoped export for Lucky Draw digits with audit logging.
- **Remaining M18–M19 Production Release Blockers:** Final owner-approved legal privacy notice copy, automated 90-day post-event PII deletion/anonymization & backup restore drills, shared durable rate limiter (Redis/Postgres), least-privilege DB roles, load testing, and physical iPhone Safari acceptance.
