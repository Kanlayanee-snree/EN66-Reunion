# EN66 — M13.7A Story-First Gameplay & Physical-iPhone UX Corrections

**Status:** Implementation & Multi-Viewport Verification Complete (Ready for Codex consolidated E2E & physical iPhone user retest)\
**Coordination Contract:** [docs/m13-7-integration-contract.md](./m13-7-integration-contract.md) (synced with Codex's M13.7B catalog revision in [docs/m13-7-gameplay-revision.md](./m13-7-gameplay-revision.md))\
**Visual Evidence (Outside Repository):** `/Users/pangkanlayanee/.gemini/antigravity/brain/495407b8-63f1-4626-89b6-7dfc34a90baf/en66-m13-7a-mobile-corrections.png`

---

## 1. Before-and-After Narrative Continuity Matrix (All 10 Scenes)

| Scene | Before (Survey-Heavy / Merged Wall of Text) | After (Story-First Beats, Natural Callbacks & Separated Dialogue) |
|---|---|---|
| **1. Planning (Bedroom)** | Single long merged paragraph mixing narration, Friend A, and Friend B quotes inside a clipped card. | Separated environmental narration (`แชตกลุ่ม EN66 เด้งรัว`) + distinct `เพื่อน A` & `เพื่อน B` dialogue bubbles with avatars; playful deadline relief motivation leading into `period` and `days`. |
| **2. Departure (17:30)** | Dense paragraph clipped inside a tiny fixed-height mobile scroll box; abrupt switch to venue/area/transport forms. | Unclipped narration + `เพื่อน C` & `เพื่อน B` dialogue bubbles establishing the missing map pin (`18:00–22:00`); `venue` → `area` → `transport` → `transport_needs` flow naturally with live visual feedback. |
| **3. Arrival & Theme (18:00)** | Abrupt jump from meeting friends / greeting straight to `"คุณอยากให้งานมีธีมแบบไหน?"` with no bridge. | `encounterReply` (all 3 greetings + `"อาหารก่อนเลย"`) explicitly points to the blank entrance marquee; `questionLeadIn("theme", state)` adapts to the player's actual entrance choice, and `questionLeadIn("dress", state)` echoes the chosen theme while keeping dress code distinct from avatar outfit. |
| **4. Banquet & Food (18:30)** | Dry `"คุณอยากให้มี..."` prompts with retired vegetarian & dietary survey interruptions. | `เพื่อน B` & `เพื่อน C` banter around the empty banquet table; `questionLeadIn("food", state)` references the chosen venue; retired `diet` & vegetarian menu removed cleanly; `อาหารจีน` integrated alongside Thai, international, dessert, and snack. |
| **5. Exploration Hall (19:00)** | Merged intro text + extra `facilities` survey detour after zone voting. | Concise upside-down-map gag (`เพื่อน A`) separating narration from dialogue; `facilities` retired cleanly so exploration flows straight into the concert blackout. |
| **6. Concert Stage (20:00)** | Single wall of text combining blackout, joke, and non-booking disclaimer. | Crisp 3-beat rhythm: blackout narration → `เพื่อน B` electricity-bill joke → `พิธีกร` stage reveal with honest non-booking reminder; smooth bridge across `genres` → `performance` → optional `artists`. |
| **7. Activities (20:30)** | Complex "Energy Ticket / stamina mission" framing that read like a mandatory minigame tutorial. | Reframed as **`คืนนี้อยากทำอะไรที่สุด?`** with concise 3-slot visual tickets (`เลือกกิจกรรมที่อยากทำได้สูงสุด 3 อย่าง · แตะที่ตั๋วเพื่อเปลี่ยนใจได้`), reversible picks, and zero stamina/failure jargon. |
| **8. Treasurer Boss (21:30)** | Organizer-like budgeting intro + consecutive unmotivated budget prompts. | Narrated calculator-on-table arrival + `เหรัญญิก` banter; `questionLeadIn("budget_comfort", state)` playfully reacts if the player nominated dream artists; non-binding hypothetical disclosure preserved. |
| **9. Farewell (21:55)** | Clipped farewell card (`max-height` cap) with merged callback paragraphs. | Unclipped natural page flow separating last-5-minutes narration, `เพื่อน A` dialogue, and golden-accented story callbacks (`.story-beat-callback`) before `closing`. |
| **10. Dream Reveal (22:00)** | Clipped Dream Poster & narration trapped inside a small fixed-height scroll region. | Entire Dream Poster + morning wake-up narration + `เพื่อน A` dialogue bubble fully visible and unclipped on mobile, preserving non-binding attendance disclosure. |

---

## 2. Standardized Playback Controls & Player-Facing Labels

- **Recognizable Pause / Play Icons (`src/features/story/playback-controls.tsx`):** Replaced text-based `"หยุดชั่วคราว"` / `"เล่นต่อ"` buttons across `opening-game.tsx`, `phase2.tsx`, and `dream-game.tsx` with crisp 44×44px SVG Pause (`⏸`) / Play (`▶`) icon buttons while preserving accessible Thai `aria-label`, `aria-pressed`, and keyboard focus.
- **Compact Upper-Screen Playback Speed Overlay:** Moved playback speed (`1×`, `1.5×`, `2×`) outside narration and question cards into a translucent pill inside `.cinema-header`, `.phase2-header`, and `.dream-header`, respecting `env(safe-area-inset-top)` without obstructing artwork or progress indicators.
- **Consistent Labels & Zero Redundant Interstitials:**
  - Narrative advancement standardized to **`ต่อไป →`** across opening chat/beats, Guest Pass, and all 10 scene intros.
  - Answer confirmation standardized to **`ยืนยัน →`**.
  - Removed visible **`ฉากที่ X`** prefixes from normal gameplay kickers while preserving meaningful scene titles (`sceneNames`), fictional time (`sceneClock`), and progress indicators (`1 / 10`).
  - Redundant `"พร้อมไปฉากต่อไปแล้ว"` screen removed in coordination with Codex.

---

## 3. Physical-iPhone Layout & Visual Fixes Verified

| Confirmed Physical-iPhone Defect | Root Cause Found | Fix Applied |
|---|---|---|
| **Dressing transition missing bear** | `phase2.tsx` rendered only the dialogue card on `dressing-intro` until `wardrobe`. | Added `.phase2-dressing-bear` (`<AvatarRenderer config={avatar} pose="stand" />`) visible in the dressing room during `dressing-intro` (strictly after registration). |
| **Scene intros & Departure clipped** | Inherited fixed `max-height: max(11.5rem, calc(100svh - 21.5rem))` / `23rem` rules in `dream.css`. | Removed fixed `max-height` caps on `.dream-layout-intro .scene-narration` and `.scene-copy` so cards grow naturally and scroll smoothly with the page. |
| **Venue artwork hidden behind card on mobile** | Only full-screen background rendered, obscured by the question card on portrait screens. | Added `VenuePreviewShowcase` (`data-venue-preview-card="true"`, instant `unoptimized` load) above the Question Card while keeping full-screen `VenueEnvironment`. |
| **Transport empty purple gap & crude private-car map** | `.travel-environment-friends` used `background: transparent` + `padding-top: 46vh` while `private` used geometric SVG `travel-route-scene`. | Unified all 4 transport states inside a consistent `16:9` `.travel-environment` frame (`padding-top: 0`, pixel-identical heights across modes) and replaced the geometric road map with an illustrated twilight right-hand-drive `PrivateCarCabinIllustration`. |
| **Theme option grid orphan wrapping** | Flex-wrapped `<ol>` + separate `"ไม่เจาะจง"` button left an awkward orphan row. | Rebuilt `ThemeControls` with `.theme-option-grid` (`2×2` balanced grid + full-width `"ไม่เจาะจง"`) preserving editable suggestions and custom input. |
| **Final Dream Reveal poster clipped** | Inherited `.scene-narration` fixed height clipped `.dream-poster`. | Uncapped `.dream-poster-scene .scene-narration` & `.dream-poster` so the full poster and narration render unclipped (`internalClip=false`). |
| **iPhone status bar & Safari bottom chrome overlap** | Missing `viewportFit: "cover"` in `src/app/layout.tsx` and missing top/bottom `env(safe-area-inset-*)` padding. | Added `viewportFit: "cover"` in `layout.tsx` and `env(safe-area-inset-top/bottom)` across `opening.css`, `phase2.css`, and `dream.css`. |

---

## 4. Verification Summary (Honest Status)

| Check | Status | Notes |
|---|---|---|
| Unit & Component Tests (`npm test`) | **PASS** | 38/38 test files, 266/266 tests passing (including RED → GREEN tests for `story-dialogue`, `playback-controls`, `travel-scene` private cabin + `VenuePreviewShowcase`, `food-plate`, `party-interactions`). |
| TypeScript (`npm run typecheck`) | **PASS** | 0 errors. |
| ESLint (`npm run lint`) | **PASS** | 0 errors, 0 warnings. |
| Artifact Policy (`node --test tests/tooling/artifact-policy.test.cjs`) | **PASS** | 2/2 passing; zero screenshots inside repo. |
| Production Build (`npm run build`) | **PASS** | 13/13 static routes + proxy compiled cleanly. |
| Diff Hygiene (`git diff --check`) | **PASS** | Clean whitespace and formatting. |
| Integrated Multi-Viewport Mobile QA (Chromium `360×800`, `375×667`, `390×844`, `430×932` + Mobile WebKit `390×844`) | **PASS** | 0 horizontal overflows across 50 checks; `internalClip=false` on Departure & Dream Reveal; pixel-identical height across Transport modes; visual inspection caught & fixed `VenuePreviewShowcase` image decode and Phase 2 speed-pill styling. |
| Consolidated Production E2E (`npm run test:e2e`) | **NOT RUN** | Handed off to Codex for consolidated E2E after updating `dream.spec.ts` selectors (`ฉากที่ X` removal & `ต่อไป →`). |
| Physical iPhone Device Retest & Subjective Visual Acceptance | **NOT RUN** | Pending user retest on physical iPhone. |
