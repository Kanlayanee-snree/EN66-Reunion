# M13.6A — Actual Mobile Gameplay Visual Acceptance Report

**Baseline:** `/Users/pangkanlayanee/Projects/en66-reunion`, branch `visual-polish` (over `b4a0659` + M12.6 + M13.4 + M13.5A + M13.5B).
**Ownership Preserved:** Zero edits to Codex-owned shared logic (`dream.ts`, `session.ts`, `dream-game.tsx`, `phase2.tsx`, `registration.ts`, `proxy.ts`). All M13.6A visual corrections were applied strictly in `src/features/story/dream.css`.

## 1. Confirmed Defects Found & Fixed in Actual `/start` Gameplay

1. **Reported `430×932` Farewell Playback-Control Clipping (RESOLVED):**
   - **Root Cause:** In Scene 9 Farewell intro, `.farewell-gallery` + `.scene-narration` (`max-height: calc(100svh - 23rem)`) pushed `.dream-playback` button bottom to `932.296875px` (`> 932px`) after `scrollIntoViewIfNeeded()`.
   - **Fix (`src/features/story/dream.css`):** Added `max-height: min(22.5rem, calc(100dvh - 23.5rem))` on `.dream-layout-intro .scene-stage[data-composition="farewell"] .scene-narration`, `scroll-margin-bottom: 1.5rem` on `.dream-playback button`, and `padding-bottom: max(2rem, env(safe-area-inset-bottom))` on `.dream-screen`.
   - **Verification:** `EN66_ENABLE_QA=1 E2E_PRODUCTION=1 E2E_ESSENTIAL_ONLY=1 E2E_MOBILE_VIEWPORT=430x932 npm run test:e2e -- tests/e2e/dream.spec.ts -g "skip opening to complete" --project mobile-chrome` → **PASS** (`1 passed`, 30.1s; no assertions relaxed).
2. **Duplicate Scene 9 Closing Card (`opt10-closing` / `s09-farewell-run1`, RESOLVED):**
   - **Root Cause:** `FarewellGallery` already renders `.farewell-closing-strip` (`✦ ถ่ายภาพหมู่`, `✦ ร้องเพลงด้วยกัน`), so rendering `<ClosingStageVisual />` immediately underneath created a duplicate closing panel that consumed ~130px of vertical height on portrait phones.
   - **Fix (`src/features/story/dream.css`):** Suppressed redundant sibling card via `.farewell-scrapbook + .closing-stage-visual { display: none; }` while keeping `ClosingStageVisual` standalone when rendered independently.
3. **Scene 2 `transport_needs` Prop Chips Overlapping Seated Bear's Face (RESOLVED):**
   - **Root Cause:** `.travel-needs-strip` rendered in normal document flow at the top-left of `.travel-environment`, overlapping the seated bear inside the shuttle interior.
   - **Fix (`src/features/story/dream.css`):** Anchored `.travel-needs-strip` cleanly along the bottom edge of `.travel-environment` (`position: absolute; left: .45rem; right: .45rem; bottom: .45rem; z-index: 6;`), keeping the bear unobstructed.
4. **Scene 7 `partner` Tight Headroom Above Cast (RESOLVED):**
   - **Root Cause:** `.partner-stage-visual` sat tightly above the bear + Ton cast on `390×844`.
   - **Fix (`src/features/story/dream.css`):** Added `margin-bottom: .4rem`, compact padding (`.65rem .85rem`), and `max-height: 66px` on `.partner-vibe-art`.

## 2. Actual Integrated `/start` Gameplay Coverage Matrix (`390×844` + `430×932`)

| Integrated Surface | Status | Evidence & Notes |
| :--- | :--- | :--- |
| Opt 1: Scene 2 `transport` & `transport_needs` | **PASS** | Shuttle scene unobstructed; transport-needs props pinned cleanly at bottom |
| Opt 2: Scene 3 `atmosphere` (`คึกคัก`) | **PASS** | Lively pink-gold mood wash over full-screen entrance; confirm/skip in 1 viewport |
| Opt 3: Scene 5 `facilities` (`ที่นั่งพัก`, `จุดชาร์จ`) | **PASS** | Illustrated amenity board distinct from zone visits; zero overflow |
| Opt 4: Scene 6 `artists` (`ศิลปินตัวอย่าง A, B`) | **PASS** | `#1`/`#2` Dream Lineup pills inside concert stage + fictional disclosure |
| Opt 5: Scene 7 `energy` (2/3 tickets allocated) | **PASS** | Painted golden-foil tickets + `✦ ✦ ✦ ใช้แล้ว 2 / 3 ใบ · เหลือ 1 ใบ` in real gameplay |
| Opt 6: Scene 7 `partner` (`เพื่อนเก่า`) | **PASS** | Warm non-assuming companion vignette with crisp cast headroom |
| Opt 7–9: Scene 8 `extras`, `priorities`, conditional `artist_premium` | **PASS** | All three render live on the right-hand cream page of the painted Treasurer Ledger |
| Opt 10: Scene 9 `closing` (`ถ่ายภาพหมู่`, `ร้องเพลงด้วยกัน`) | **PASS** | Single consolidated closing strip inside compact Farewell scrapbook |
| Replay Current-Run Farewell vs. Cumulative Memory Book | **PASS** | Run 1 photo appears in Run 1 Farewell (`1`), does NOT appear in Replay Run 2 Farewell (`0`), and IS retained in Memory Book (`1`) |
| `430×932` Farewell Playback Visibility | **PASS** | Exact Codex failing E2E command now passes without assertion relaxation |

## 3. Compact Visual Evidence (Stored Outside Repository)
- All 10 Integrated Optional Questions + Replay Photo Isolation (`390×844`, actual `/start` gameplay): `/Users/pangkanlayanee/.gemini/antigravity/brain/495407b8-63f1-4626-89b6-7dfc34a90baf/en66-m13-6a-optional-and-replay.png`
- Prior M12.6 Actual-Game Full-Viewport 6 Zones & Scenes 1–10 Sheets (unchanged visual architecture): `en66-m12-6-mobile-6zones.png`, `en66-m12-6-mobile-scenes-1-4.png`, `en66-m12-6-mobile-scenes-6-10.png`

## 4. Verification Summary & Honest Status
- `npm test`: **PASS** (36/36 files, **254/254 tests**).
- `npm run typecheck`: **PASS**.
- `npm run lint`: **PASS** (0 errors, 0 warnings).
- `node --test tests/tooling/artifact-policy.test.cjs`: **PASS** (2/2).
- `npm run build`: **PASS** (13/13 routes + proxy).
- `git diff --check`: **PASS**; repo `screenshots/` clean.
- `430×932` Farewell E2E (`E2E_PRODUCTION=1 E2E_MOBILE_VIEWPORT=430x932`): **PASS** (1/1).
- Integrated `/start` 10-optional + Replay Mobile Visual QA (`390×844`): **PASS** (15 screenshots inspected; 0 horizontal overflows; `replay-farewell-photo-count = 0`, `replay-memory-book-photo-count = 1`).
- Final Consolidated Full Production E2E Regression (`70+` tests): **READY FOR CODEX** (no further source edits planned).
- Mobile WebKit / iOS Safari: **NOT RUN** (Playwright WebKit binary not installed in `~/Library/Caches/ms-playwright`).
- Physical mobile devices & human subjective visual acceptance: **NOT RUN** (reserved for user playtesting).
