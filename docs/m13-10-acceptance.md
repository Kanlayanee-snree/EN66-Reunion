# EN66 — M13.10 Final Cinematic UX & Interaction Refinement Acceptance Report

- **Date:** 2026-12-09
- **Branch / Base:** `visual-polish` over `b4a0659` (uncommitted working tree preserved; no commit/push/merge/deploy)
- **Scope:** Physical-iPhone playtest refinements on top of M13.9 Revised — three strict presentation modes, immersion-preserving copy, exact centered narrative controls, explicit Departure confirmation, cohesive anime line-art private-car & open-floor dressing room artwork, and Workshop Shirt (`เสื้อช็อป`) removal.

## 1. Summary of Implemented Refinements

1. **In-Story Immersion Cleanup ([dream.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.ts), [story-dialogue.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/story-dialogue.ts), [planning-board.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/planning-board.tsx), [venue-planner.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/venue-planner.tsx), [party-interactions.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/party-interactions.tsx), [concert-environment.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/concert-environment.tsx), [budget-desk.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/budget-desk.tsx)):**
   - Removed immersion-breaking `งานจำลอง`, `สมมติ`, `ยังไม่ได้จองจริง`, `ยังไม่มีเส้นทางหรือสถานที่จริง`, `ไม่ใช่เส้นทางจริง`, `ไม่มีวันที่จัดงานจริง`, `เมนูเครื่องดื่มสมมติ`, and `ตัวเลขเป็นช่วงสมมติ` disclaimers from Scenes 1–9 clocks, narration, dialogue, and inline previews.
   - Preserved Scene 10 Dream Reveal non-binding disclosure (`"เป็นเพียงการจำลองในความฝัน — วันจัดงาน สถานที่ ศิลปิน และราคาบัตรยังไม่ได้รับการยืนยัน"`), consent/privacy notices, and truthful synthetic sample-vote labels.
2. **Strict Three-Mode Presentation Architecture ([cinematic-beat-player.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/cinematic-beat-player.tsx), [dream-game.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream-game.tsx), [dream.css](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.css)):**
   - **Narrative Mode (`data-presentation-mode="narrative"`):** 20–25px borderless Thai narration centered in open canvas space; narration + directly related dialogue grouped into the same visual composition (while farewell montage replaces beats); 3-column `.narrative-control-bar` (`grid-template-columns: 1fr auto 1fr`) placing `แก้ไขคำตอบก่อนหน้า` left, Pause/Play icon at exact horizontal center (`0.00px` delta), and compact `ต่อไป →` right (`< 26%` width, `44px` hit targets, single row).
   - **Question Mode (`data-presentation-mode="question"`):** Question Card shown only for genuine decisions; option taps update draft + live visual preview only; single explicit `ยืนยัน →` commits; zero `ต่อไป →`, Pause/Play, or stale previous-answer reaction above the next question.
   - **Reaction Transition Mode (`data-presentation-mode="reaction"`):** Dismisses Question Card immediately on `ยืนยัน →`, keeps committed visual preview visible, displays transient floating animated reaction overlay (`2–4s` at `1×`, scaled by speed), renders zero `ต่อไป →` / `ยืนยัน →` / Pause / Edit buttons, and auto-advances once to the next question or next scene with zero control-only completion screen.
3. **Explicit Departure Confirmation ([dream-game.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream-game.tsx)):**
   - Scene 2 (`scene === 1`) Departure encounter (`map` river pin + encounter choices) highlights the selected draft option (`aria-pressed="true"`) and waits for explicit `ยืนยัน →`; removed `"ข้ามเรื่องนี้"`.
4. **Cohesive Private-Car & Open-Floor Dressing Room Artwork ([travel-private-car.png](file:///Users/pangkanlayanee/Projects/en66-reunion/public/images/m12/travel-private-car.png), [dressing-room-v2.png](file:///Users/pangkanlayanee/Projects/en66-reunion/public/images/m12/dressing-room-v2.png), [phase2.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/registration/phase2.tsx), [phase2.css](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/registration/phase2.css)):**
   - Replaced `travel-private-car.png` (`1376×768`) with cohesive anime line-art matching `travel.png` and `friends-carpool-arrival-m9a.jpg`.
   - Generated `dressing-room-v2.png` (`1376×768`) with a wide open wooden floor plane across the lower third and grounded the bear on the floor in both `dressing-intro` (`pose="stand"`) and `closing` (`pose="wave"`, reflecting the player's customized avatar).
5. **Workshop Shirt (`เสื้อช็อป`) Removed ([dream.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.ts), [party-interactions.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/party-interactions.tsx), [phase3-question-catalog.md](file:///Users/pangkanlayanee/Projects/en66-reunion/docs/phase3-question-catalog.md)):**
   - Removed `"เสื้อช็อป"` from active `dress` options (5 active options: `กาลา`, `สมาร์ตแคชชวล`, `ย้อนยุค`, `แฟนซี`, `ตามสบาย`); stale sessions containing `"เสื้อช็อป"` are quarantined via `hasActiveAnswer`. Active catalog remains 26 questions with 4 painted food categories (`อาหารไทย`, `อาหารนานาชาติ`, `ของหวาน`, `อาหารว่าง`).

## 2. Multi-Viewport Geometry & Presentation Verification

Tested against production LAN server `http://192.168.1.34:3021/` (QA routes disabled):

| Engine | Viewport | Horizontal Overflow | Pause Center Delta | Next Width Ratio | Hit Target (px) | Same Row | Question Mode Clean | Reaction Mode Clean |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Chromium | `360×800` | `false` | `0.00px` | `0.258` | `44×44` | `true` | `true` | `true` |
| Chromium | `375×667` | `false` | `0.00px` | `0.245` | `44×44` | `true` | `true` | `true` |
| Chromium | `390×844` | `false` | `0.00px` | `0.234` | `44×44` | `true` | `true` | `true` |
| Chromium | `430×932` | `false` | `0.00px` | `0.208` | `44×44` | `true` | `true` | `true` |
| Mobile WebKit | `390×844` | `false` | `0.00px` | `0.234` | `44×44` | `true` | `true` | `true` |

## 3. Visual & Motion Evidence (Stored Outside Repository)

- Mobile Storyboard Contact Sheet (`390×844`, 10 panels): `/Users/pangkanlayanee/.gemini/antigravity/brain/495407b8-63f1-4626-89b6-7dfc34a90baf/en66-m13-10-storyboard.png`
- Normal-Speed (`1×`) Food-to-Drinks Motion Walkthrough Video: `/Users/pangkanlayanee/.gemini/antigravity/brain/495407b8-63f1-4626-89b6-7dfc34a90baf/m13-10-motion-previews/en66-m13-10-food-to-drinks.webm`
- 3-Way Transport Style Comparison: `/Users/pangkanlayanee/.gemini/antigravity/brain/495407b8-63f1-4626-89b6-7dfc34a90baf/en66-m13-10-transport-comparison.png`
- Dressing Room Before/After Comparison: `/Users/pangkanlayanee/.gemini/antigravity/brain/495407b8-63f1-4626-89b6-7dfc34a90baf/en66-m13-10-dressing-comparison.png`

## 4. Automated Checks & Honest Gaps

- `npm test`: **PASS** (40/40 files, 270/270 tests)
- `npm run typecheck`: **PASS**
- `npm run lint`: **PASS** (0 errors, 0 warnings)
- `node --test tests/tooling/artifact-policy.test.cjs`: **PASS** (2/2)
- `git diff --check`: **PASS**
- `npm run build`: **PASS** (13/13 static routes)
- Production Playwright E2E (`EN66_ENABLE_QA=1 E2E_PRODUCTION=1 npx playwright test`): **PASS** (74/74 active passing across mobile & desktop Chromium, 4 timing-only skipped)
- Production LAN Server (`http://192.168.1.34:3021/`): **PASS** (`/` → `200`, `/food-preview` → `404`, `/character-playground` → `404`)
- Physical iPhone playtest & real-human reading-pace timing: **NOT RUN** (ready for user verification at `http://192.168.1.34:3021/`)
