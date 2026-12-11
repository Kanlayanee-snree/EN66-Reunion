# EN66 — M13.8 Story-First Gameplay Completion & Mobile Visual Acceptance

**Status:** Complete & Verified (Production LAN playtest server running for physical iPhone retest)\
**Visual Evidence (Outside Repository):** `/Users/pangkanlayanee/.gemini/antigravity/brain/495407b8-63f1-4626-89b6-7dfc34a90baf/en66-m13-8-mobile-acceptance.png`

---

## 1. Completed M13.8 Deliverables

1. **Food Catalog Correction (Supersedes Chinese Cuisine Sprite Requirement):**
   - Removed `"อาหารจีน"` completely from `dream.ts` (`food` options are now 4 active categories: `อาหารไทย`, `อาหารนานาชาติ`, `ของหวาน`, `อาหารว่าง`, `max: 4`) and from `food-plate.tsx` (`foodArt`). Zero text-only food placeholders remain; all 4 active dishes render as painted transparent sprites on the adaptive plate.
   - Preserved `"โต๊ะจีน"` strictly as a separate banquet serving format in `catering` (`บุฟเฟต์`, `โต๊ะจีน`, `ค็อกเทล`, `ซุ้มอาหาร`) with its painted banquet artwork (`public/images/m12/catering-banquet.png`).
   - Preserved the 26-question catalog and retained historical `public/images/phase3/food-vegetarian.png` untouched on disk.
2. **Stale-Session Routing Fix (RED → GREEN → REFACTOR):**
   - Root cause: in `src/features/story/dream.ts`, `nextQuestion` checked `!(item.id in state.planning)` and `answerQuestion` checked `state.planning[question.id]`, so a stale/hot-reloaded session containing a quarantined retired option (e.g. `period: ["ยังไม่แน่ใจ"]`, `food: ["อาหารจีน"]`, `budget_comfort: ["unsure"]`) skipped asking the active question even though `planningSnapshot` excluded it.
   - Fix: added `hasActiveAnswer(question, state)` used by both `nextQuestion` and `answerQuestion` so quarantined legacy entries route back to the active question and allow clean re-answering without ever silently reinterpreting retired answers. Verified with RED → GREEN tests in `src/features/story/catalog-revision.test.ts`.
3. **Cohesive Painted Private-Car Transport Artwork:**
   - Generated and integrated `public/images/m12/travel-private-car.png` (`1376×768`) — a painted twilight watercolor/gouache interior view from a Thailand right-hand-drive private car on an elevated Bangkok expressway matching `travel.png` and `friends-carpool-arrival-m9a.jpg`.
   - Verified all transport modes (`public`, `private`, `friends`, `undecided`) render inside a unified `16:9` frame with pixel-identical heights and zero empty purple gap.
4. **Story-First Continuity, Playback Controls & Physical-iPhone Layout:**
   - All 10 scene introductions use separated narration & dialogue bubbles (`sceneIntroBeats`) with context-aware `questionLeadIn` callbacks (including the repaired Scene 3 entrance → marquee → theme bridge).
   - Visible bear in pre-dressing transition (`dressing-intro`), 44×44px SVG Pause/Play icons, upper-screen speed overlay respecting `env(safe-area-inset-top)`, standardized `'ต่อไป →'` / `'ยืนยัน →'`, removed `'ฉากที่ X'` prefixes, naturally expanding unclipped narration & Dream Poster (`internalClip=false`), mobile `VenuePreviewShowcase`, balanced 12px-spaced theme grid, and simplified `'คืนนี้อยากทำอะไรที่สุด?'` 3-ticket selection.

---

## 2. Consolidated Verification Results

| Check | Status | Details |
|---|---|---|
| Unit & Component Tests (`npm test`) | **PASS** | 39/39 files, 268/268 tests (including RED → GREEN tests for 4-category food catalog, stale-session routing, and painted `travel-private-car.png`). |
| TypeScript (`npm run typecheck`) | **PASS** | 0 errors. |
| ESLint (`npm run lint`) | **PASS** | 0 errors, 0 warnings. |
| Artifact Policy (`node --test tests/tooling/artifact-policy.test.cjs`) | **PASS** | 2/2 passing; zero screenshots in repo. |
| Diff Hygiene (`git diff --check`) | **PASS** | Clean. |
| Production Build (`npm run build`) | **PASS** | 13/13 static routes + Proxy compiled cleanly. |
| Consolidated Production E2E (`EN66_ENABLE_QA=1 E2E_PRODUCTION=1 npx playwright test`) | **PASS** | 74/74 active tests passing, 4 timing-only skipped, 0 failed across `mobile-chrome` & `desktop-chrome` (70/70 non-dream + 6/6 `dream.spec.ts` verified on unchanged production build after updating the 2 remaining 5→4 food-count assertions). |
| Multi-Viewport Mobile Visual QA (Chromium `360×800`, `375×667`, `390×844`, `430×932` + Mobile WebKit `390×844`) | **PASS** | 0 horizontal overflows across 50 checks; `vegetarianVisible=false`, `chineseVisible=false`, `internalClip=false` on Departure & Dream Reveal; pixel-identical heights across transport modes; all 9 frames visually inspected in `en66-m13-8-mobile-acceptance.png`. |
| Physical iPhone Retest & Human Completion Timing | **NOT RUN** | Pending user playtest on physical device via LAN URL. |

---

## 3. Production LAN Playtest Server (QA Routes Disabled)

- **Mobile Entry URL:** `http://192.168.1.34:3019/start` (same Wi-Fi network as this Mac; use synthetic registration data only)
- **Startup Command:** `npx next start --hostname 192.168.1.34 --port 3019` (without `EN66_ENABLE_QA`, so QA-only routes such as `/preview` return `404`)
- **Status:** Running in background after final production build.
