# EN66 — M14 Consolidated Frontend Verification & Backend Readiness Audit

- **Date:** 2026-12-09
- **Branch / Base:** `visual-polish` over `b4a0659` (all uncommitted work, untracked files, local commits, and original assets preserved; no commit, push, merge, deploy, or backend implementation performed)
- **Readiness Verdict:** **GO FOR BACKEND DEVELOPMENT** (conditional on owner's quick physical iPhone Safari spot-check of M13.18 Scene 7 dialogue character scale & Scene 2 EV interior; deferred 9:16 portrait dressing-room artwork remains a non-blocking future asset task).

---

## 1. Consolidated Verification Execution Results

| Check | Exact Command | Result | Counts / Notes |
| --- | --- | --- | --- |
| **Unit Tests** | `npm test` (`vitest run`) | **PASS** | **48 / 48** test files, **313 / 313** tests passed (`0 failed`, `0 skipped`) |
| **TypeScript Typecheck** | `npm run typecheck` (`tsc --noEmit`) | **PASS** | `0` errors across `src/` and tests |
| **ESLint** | `npm run lint` (`eslint .`) | **PASS** | `0` errors, `0` warnings |
| **Production Build** | `npm run build` (`next build --webpack`) | **PASS** | Next.js 16.1.6 compiled cleanly; `13 / 13` static pages generated |
| **Production E2E — Batch 1** | `E2E_PRODUCTION=1 npx playwright test tests/e2e/artifact-policy.spec.ts tests/e2e/asset-integrity.spec.ts tests/e2e/release-routes.spec.ts tests/e2e/opening.spec.ts tests/e2e/opening-full-skip.spec.ts tests/e2e/m13-16-refinements.spec.ts tests/e2e/m13-17-corrections.spec.ts tests/e2e/m13-18-final-patch.spec.ts --reporter=line` | **PASS** | **46 passed**, `2 skipped`, `0 failed` (`mobile-chrome` + `desktop-chrome`) |
| **Production E2E — Batch 2 & Re-verification** | `E2E_PRODUCTION=1 npx playwright test tests/e2e/catalog-revision.spec.ts tests/e2e/phase3-completion.spec.ts tests/e2e/dream.spec.ts tests/e2e/m13-11-refinements.spec.ts tests/e2e/m13-12-composition.spec.ts tests/e2e/m13-13-polish-and-safety.spec.ts tests/e2e/m13-14-layout-polish.spec.ts tests/e2e/m13-15-visual-corrections.spec.ts --reporter=line` (+ re-runs of `m13-15-visual-corrections.spec.ts` and `dream.spec.ts`) | **PASS** | All runnable tests across `mobile-chrome` & `desktop-chrome` passed (`catalog-revision`, `phase3-completion`, `m13-11`–`m13-15`, and all `dream.spec.ts` skip/normal/optional-skip journeys + replay + postgame; `2` autoplay-mode desktop skips) |
| **Git Diff Hygiene** | `git diff --check` | **PASS** | Zero whitespace or conflict markers |
| **Dev-Only QA Preview E2E Specs** | (`concert-preview`, `food-preview`, `planning-preview`, `theme-preview`, `travel-preview`, `treasurer-preview`, `zone-preview`, `character-playground`, `m9bv2-review`, `m9d2-zones`, `modular-bear`, `prepared-poses`, `reviewed-poses`, `visual-regressions`) | **NOT RUN** | QA preview routes are intentionally blocked in production (verified by `release-routes.spec.ts` PASS); underlying components verified via unit tests and full `/start` E2E |
| **Physical iPhone Safari (M13.18)** | Manual physical device review | **NOT RUN (PENDING)** | Automated Chromium (`mobile-chrome` / `desktop-chrome`) verified; physical iPhone Safari spot-check of M13.18 Scene 7 dialogue & EV interior remains pending owner review |
| **Deferred 9:16 Portrait Dressing Room** | Future asset generation | **BLOCKED (NON-BLOCKING)** | Blocked by image-generation API quota; existing approved dressing-room artwork remains active |

---

## 2. Failures Investigated, Classified & Resolved

| Failure | Classification | Root Cause & Minimal Fix |
| --- | --- | --- |
| `ThaiText` split loanwords `'โปรเจกต์'` (`โปร/เจ/กต์`) and `'ม็อกเทล'` (`ม็/อก/เทล`) | **Genuine Application Bug** | `Intl.Segmenter("th")` split common Thai loanwords & ไม้ไต่คู้ (`\u0E47`). Added protected EN66 Thai loanword tokens and `\u0E47` forward-attachment in [thai-text.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/thai-text.tsx). |
| `m13-16`, `m13-17`, `m13-18` unit tests failed to load `@testing-library/react` / `defaultAvatar` | **Outdated / Mismatched Test Harness** | Repo uses `react-dom/server` (`renderToStaticMarkup`) + `initialAvatar` without `@testing-library/react`. Rewrote all 3 test files to match repo conventions. |
| `dream.test.ts` (2 tests) passed `[]` to required text question `dress` | **Outdated Test Expectation** | `dress` became required `text` in M13.11; updated test fixture to pass `["กาลา"]`. |
| `cinematic-beat-player.test.tsx`, `m13-11-refinements.test.tsx`, `party-interactions.test.tsx` raw HTML checks saw `<wbr/>` | **Outdated Test Expectation** | `ThaiText` inserts invisible `<wbr/>` in SSR HTML; stripped `<wbr/>` before plain-text containment checks. |
| `m13-12-composition.test.tsx`, `m13-13-polish-and-safety.test.tsx`, `m13-14-layout-polish.test.tsx`, `m13-15-visual-corrections.test.tsx` | **Outdated Test Expectations** | Aligned Scene 7 `floorY` (`0.86`) / `floorAnchorVh` (`86`), `golden-ticket-placeholder`, and M13.17 `golden-ticket-medallion` assertions. |
| `m13-15-visual-corrections.spec.ts:27` measured outer `<footer>` (`bottom: 0`) instead of `.narrative-control-bar` (`22px` above bottom) | **Outdated Test Selector** | Updated locator to `[data-shared-footer="true"] .narrative-control-bar`. |
| `dream.spec.ts` checked legacy `.character-speech`, duplicate `.dream-card h2` on `energy`, pre-M13.12 desktop split column, and Scene 9 single-fold `.dream-kicker` | **Outdated Test Expectations** | Updated selectors to `[data-speech-bubble="true"]`, `.energy-simple-title` on `energy`, centered desktop cast check, and `.farewell-gallery h2` top anchor on multi-polaroid Scene 9. |

---

## 3. Frontend Data Flow & Backend Readiness Audit (Audit Only)

### 3.1 Respondent Identity & PII Boundary
- **Source:** [src/features/registration/registration.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/registration/registration.ts)
- **Shape:** `Registration = { name: string; major: string; luckyDraw: boolean; digits: string }` wrapped in `PlayerSession`.
- **Validation:** `displayNameValid` (1–80 grapheme chars, rejects control/bidi chars), `major` must be one of 11 `provisionalMajors`, `digits` must match `/^[0-9]{4}$/` when `luckyDraw === true` (forced to `""` when `false`).
- **Privacy Guarantee:** `digits` is never exposed in `guestPassData()`, `planningSnapshot()`, `deriveResult()`, or `DreamPoster`. **Backend requirement:** persist `luckyDraw` + `digits` in a restricted table/collection separate from general survey analytics, gated by explicit consent and role-based organizer access.

### 3.2 Survey Catalog, Answer Structures & Validation
- **Source:** [src/features/story/dream.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.ts)
- **Catalog:** 26 active questions across Scenes 0–9 plus postgame `suggestions` (`single`, `multi`, `text`, ranked `artists` max 3 unique, `budget_comfort` / `budget_max` bands, conditional `artist_premium` eligible only when `artists.length > 0`).
- **Normalized Export:** `planningSnapshot(state)` emits typed entries (`single`, `multi`, `text`, `ranked`, `band`, `no-preference`, `skipped`, `not-applicable`) and drops retired fields (`organize`, `atmosphere`, `dietary`, `facilities`, `digits`).
- **Invariants:** `budgetValid(comfortable, max)` rejects inverted numeric ranges; `reopenAnswer()` clears dependent `artist_premium` when `artists` is reopened; `energy` enforces max 3 activities with exclusive `"นั่งพัก"`; duplicate answer submission prevented per question.

### 3.3 Transient Gameplay & Derived Results
- **Source:** [src/features/story/dream.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.ts), [src/features/story/session.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/session.ts)
- **Derived State (`deriveResult(state)`):** `BehaviorScores` (6 dimensions), `personaCard` (6 personas + evidence derived strictly from fictional gameplay actions — zero planning/budget leakage), `dreamPartyPoster`, `nightRecap`, and `achievements`.
- **Session State (`AdventureSession`):** `runs`, `activities`, `personas`, `currentRunPhotos` (cleared on replay via `beginReplay`), and cumulative `photos` Memory Book.

### 3.4 Current Persistence & Network Boundary
- **Audit Result:** Verified **0** occurrences of `localStorage`, `sessionStorage`, `document.cookie`, `fetch(`, `XMLHttpRequest`, or `indexedDB` across `src/`. All runtime state is currently ephemeral in-memory React state.

### 3.5 Recommended Backend Integration Points (For M14B / M15)
1. **Session Creation (`POST /api/sessions`):** Accepts validated `Registration` + `avatar` + `catalogVersion`; returns opaque `sessionId` + idempotency token.
2. **Survey Answer Upsert (`PUT /api/sessions/:id/answers`):** Accepts `planningSnapshot(state)` entries keyed by `questionId` + `catalogVersion` so answer edits and postgame `suggestions` are idempotent and replay-isolated (`replayMode` never overwrites saved survey answers).
3. **Restricted Lucky Draw (`POST /api/lucky-draw`):** Stores `digits` + respondent reference only when `luckyDraw === true`, completely isolated from analytics queries.
4. **Organizer Analytics (`GET /api/analytics/summary`):** Returns `DreamPartyBoard`-compatible anonymous aggregates (`respondentCount`, `optionCounts`, `rankedScores`, skipped/unanswered counts) without individual PII or raw budget rows.

### 3.6 Unresolved Risks
- Physical iPhone Safari visual confirmation of M13.18 (Scene 7 dialogue character scale + Scene 2 EV interior) is still pending owner review.
- Deferred 9:16 portrait dressing-room asset remains pending image-generation quota reset (non-blocking).
- Server-side rate limiting, deduplication policy (same student submitting twice), consent text versioning, and data-retention window require product sign-off before backend deployment.
