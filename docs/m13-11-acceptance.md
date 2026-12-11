# EN66 — M13.11 Narrative Presentation & Visual Cleanup Report

- **Date:** 2026-12-09
- **Branch / Base:** `visual-polish` over `b4a0659` (all prior uncommitted/untracked work preserved; no commit, push, merge, deploy, or server changes)
- **Execution Constraint:** Per M13.11 Section 17, **no application execution, build, typecheck, lint, unit test, Playwright E2E, or server restart was executed**. All runtime and automated checks are explicitly reported as **NOT RUN** pending the owner's manual verification pass on port `3000` and physical iPhone.

## 1. Root Causes Identified

1. **Nested Rectangular Dialogue Cards & Malformed Food Speaker Layout:** `DreamGame`, `CinematicBeatPlayer`, and `Phase2` rendered separate ad-hoc `.character-speech`, `.spatial-dialogue-bubble`, `.reaction-floating-overlay`, and `.phase2-dialogue` containers with rectangular borders and inconsistent avatar/name alignment.
2. **Accumulated Narration + Dialogue in One Frame:** M13.10's `CinematicBeatPlayer` sliced `beats.slice(0, safeIndex + 1)`, causing narration and spoken dialogue to accumulate inside the same visible container.
3. **Half-Screen Backgrounds Leaving Flat Purple Void:** Mobile CSS rules in `dream.css` (`background-size: 100% 100%, auto 345px` and `100% 100%, 100% auto`) and `.m3-venue`/`.m4-theme`/`.travel-environment-friends` constrained scene backgrounds to the top portion of portrait phones.
4. **Dressing-Room Artwork & Bear Grounding:** M13.10 swapped `.phase2-dressing` to `/images/m12/dressing-room-v2.png` and left `.phase2` grid-centered, causing the bear to float near window height instead of standing on the lower floor plane.
5. **Empty Food Plate Text Off-Center:** `.food-empty` inherited `max-width: 60%` without centering margins over `.food-plate-adaptive`'s `inset: 0` grid.
6. **Repetitive Treasurer Reactions & Slow Reaction Pacing:** `responseDialogue` emitted identical `"เหรัญญิก: โอเคเลย ขอบคุณที่ช่วยกันกะงบตามความสบายใจนะ"` across all budget questions with `2–4s` timers.
7. **Non-Editable Dress Code & Residual Fictional Disclaimers:** `dress` was `type: "single"` without custom text support, and residual `"สมมติ"`/`"อวตาร"`/`"งานจริง"` wording remained in `BudgetDesk`, `story-dialogue.ts`, `party-interactions.tsx`, `dream.ts`, and `phase2.tsx`.

## 2. Implemented Changes (IMPLEMENTED — Runtime Verification NOT RUN)

| Area | Status | Modified / Created Files |
| --- | --- | --- |
| Shared `SpeechBubble` component (avatar beside group, aligned speaker name, visible tail, 17–20px Thai text, no outer card) | **IMPLEMENTED** | [speech-bubble.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/speech-bubble.tsx), [en66-theme.css](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/shared/en66-theme.css), [dream-game.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream-game.tsx), [cinematic-beat-player.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/cinematic-beat-player.tsx), [phase2.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/registration/phase2.tsx) |
| Mutually exclusive Narration Frames vs Dialogue Frames + viewport/area centering | **IMPLEMENTED** | [cinematic-beat-player.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/cinematic-beat-player.tsx), [dream.css](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.css), [phase2.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/registration/phase2.tsx), [phase2.css](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/registration/phase2.css) |
| Compact 3-slot narrative controls (`←` icon-only left, exact-center Pause/Play, compact `ต่อไป →` right) & icon-only previous arrow on confirmation frames | **IMPLEMENTED** | [playback-controls.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/playback-controls.tsx), [cinematic-beat-player.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/cinematic-beat-player.tsx), [dream-game.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream-game.tsx), [en66-theme.css](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/shared/en66-theme.css), [dream.css](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.css) |
| Restored pre-M13.10 dressing-room artwork (`/images/phase2/dressing-room.png`; `dressing-room-v2.png` preserved unused on disk) & floor grounding | **IMPLEMENTED** | [phase2.css](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/registration/phase2.css), [dream.css](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.css) |
| Full-viewport `cover` backgrounds across all 10 scenes & intro frames (`100dvh`/`100svh`, safe-area aware) | **IMPLEMENTED** | [dream.css](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.css), [phase2.css](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/registration/phase2.css) |
| Faster reaction pacing (`1.5–2.5s` brief target, pause-aware) & non-repetitive Treasurer budget sequence | **IMPLEMENTED** | [story-dialogue.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/story-dialogue.ts), [dream-game.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream-game.tsx) |
| Editable event `dress` question (5 illustrated suggestions + custom input, `single` vs `text` projection, `เสื้อช็อป` quarantined) | **IMPLEMENTED** | [dream.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.ts), [party-interactions.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/party-interactions.tsx), [dream-game.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream-game.tsx), [preference-editor.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/preference-editor.tsx), [phase3-question-catalog.md](file:///Users/pangkanlayanee/Projects/en66-reunion/docs/phase3-question-catalog.md) |
| Food empty-plate centering & residual fictional disclaimer cleanup (Scene 10 Dream Reveal preserved) | **IMPLEMENTED** | [dream.css](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.css), [budget-desk.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/budget-desk.tsx), [party-interactions.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/party-interactions.tsx), [story-dialogue.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/story-dialogue.ts), [dream.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.ts), [phase2.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/registration/phase2.tsx) |
| Regression tests prepared (test-first) & existing test alignment | **IMPLEMENTED** | [m13-11-refinements.test.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/m13-11-refinements.test.tsx), [m13-11-refinements.spec.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/tests/e2e/m13-11-refinements.spec.ts), [cinematic-beat-player.test.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/cinematic-beat-player.test.tsx), [catalog-revision.test.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/catalog-revision.test.ts), [party-interactions.test.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/party-interactions.test.tsx), [dream.spec.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/tests/e2e/dream.spec.ts), [catalog-revision.spec.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/tests/e2e/catalog-revision.spec.ts) |

## 3. Data-Contract Implications

- `dress` (`scene: 2`) changed from `type: "single"` to `type: "text"` (max 120 chars) with exported `dressCodeSuggestions` (`["กาลา", "สมาร์ตแคชชวล", "ย้อนยุค", "แฟนซี", "ตามสบาย"]`).
- `planningSnapshot(state)` projects standard suggestions as `{ kind: "single", value }` (preserving backward-compatible identifiers) and custom user entries as `{ kind: "text", value }`.
- Retired `"เสื้อช็อป"` remains rejected by `answerQuestion` and quarantined by `hasActiveAnswer` / `planningSnapshot`.
- Event dress code remains completely independent from `AvatarConfig.outfit`.

## 4. Verification Status

- `git diff --check`: **PASS**
- `npm test` (Vitest unit tests): **NOT RUN**
- `npm run typecheck` (`tsc --noEmit`): **NOT RUN**
- `npm run lint` (ESLint): **NOT RUN**
- `npm run build` (Next.js production build): **NOT RUN**
- Playwright E2E (`tests/e2e/m13-11-refinements.spec.ts` + full suite): **NOT RUN**
- Physical iPhone Safari playtest on port `3000`: **NOT RUN**
