# EN66 — M13.7 Integration Contract (Gemini M13.7A ↔ Codex M13.7B)

**Purpose:** Coordinate parallel M13.7 edits between Gemini (narrative copy, visual presentation, assets, CSS) and Codex (question catalog, answer semantics, playback orchestration, progression) with zero conflicting interfaces.

---

## 1. File Ownership & Shared-File Protocol

| Area | Primary Owner | Notes |
|---|---|---|
| `src/features/story/story-dialogue.ts` | **Gemini** | All 10-scene narrative introductions, connective beats, speaker-separated lines, entrance→theme bridge, callbacks, and encounter replies. Preserves all exported function signatures (`sceneIntroductions`, `questionDialogue`, `responseDialogue`, `encounterReply`, `zoneActionReply`) plus optional structured beat helpers. |
| `src/features/story/dream.css`, `opening.css`, `phase2.css`, `src/app/layout.tsx` | **Gemini** | Safe areas (`viewportFit: "cover"`, `env(safe-area-inset-top/bottom)`), natural narration growth (removing fixed `max-height` clips), upper-screen compact speed overlay, responsive theme grid, unified transport framing, Dream Poster full visibility. |
| Visual components (`travel-scene.tsx`, `venue-planner.tsx`, `theme-controls.tsx`, `theme-stage.tsx`, `food-plate.tsx`, `party-interactions.tsx`, `optional-scene-visuals.tsx`, `scene-stage.tsx`) | **Gemini** | Illustrated private-car transport scene, mobile selected-venue preview card, balanced theme grid, Energy Tickets simplification (`คืนนี้อยากทำอะไรที่สุด?`), vegetarian removal from visible plate/menu + `อาหารจีน` sprite readiness, playback icon components. |
| `src/features/story/dream.ts`, `session.ts`, `pacing.ts`, `cinematic.ts` | **Codex** | Question catalog removal (`atmosphere`, `diet`, `facilities`), `food` catalog update (remove `อาหารมังสวิรัติ`; align banquet cuisines `อาหารไทย`, `อาหารนานาชาติ`, `อาหารจีน`, `ของหวาน`, `อาหารว่าง`), `energy` prompt copy alignment, playback state & auto-advance progression. |
| Shared UI containers (`dream-game.tsx`, `opening-game.tsx`, `phase2.tsx`) | **Coordinated** | Gemini updates UI labels (`ต่อไป →`, `ยืนยัน →`, icon-only pause/play with accessible Thai `aria-label`, upper-screen speed overlay, dressing-intro visible bear, removing visible `ฉากที่ X` prefix, removing `atmosphere`/`diet`/`facilities` visual mounts, and auto-advancing cleanly without a redundant `"พร้อมไปฉากต่อไปแล้ว"` interstitial). Codex verifies progression state machine, skip/edit/replay invariants, and consolidated E2E. |

---

## 2. Agreed Interface Contracts

### 2.1 Removed Questions (`atmosphere`, `diet`, `facilities`)
- Gemini removes visual presentation mounts for `atmosphere` (no `atmosphere` mood prop needed from `dream-game.tsx`), `diet`, and `facilities` (`FacilitiesStageVisual` unmounted from `dream-game.tsx`).
- Historical assets and unused exports are not deleted destructively unless cleanly decoupled; no decorative substitute cards or secondary forms are rendered.

### 2.2 Food Catalog & Adaptive Plate (`food-plate.tsx` ↔ `dream.ts`)
- Visible menu and `foodArt` exclude `อาหารมังสวิรัติ` (historical file `public/images/phase3/food-vegetarian.png` remains on disk untouched).
- `foodArt` supports banquet-relevant cuisines: `อาหารไทย`, `อาหารนานาชาติ`, `อาหารจีน` (`public/images/m12/food-chinese.png`), `ของหวาน`, and `อาหารว่าง`, keeping cuisine types strictly distinct from `catering` service formats (`บุฟเฟต์`, `โต๊ะจีน`, `ค็อกเทล`, `ซุ้มอาหาร`).
- `computeFoodPlateLayout(selected)` continues to work cleanly for 0–5 active dishes regardless of whether `dream.ts` has already switched from `อาหารมังสวิรัติ` to `อาหารจีน`.

### 2.3 Energy Tickets Simplification (`party-interactions.tsx` ↔ `dream.ts`)
- Player-facing heading/label: **`คืนนี้อยากทำอะไรที่สุด?`** with concise instruction (`เลือกกิจกรรมที่อยากทำได้สูงสุด 3 อย่าง · แตะซ้ำเพื่อเปลี่ยนใจได้`).
- Uses 3 visible ticket slots, selected activity names, clear remaining-capacity indicator (`เลือกแล้ว X / 3 · เหลือ Y ช่อง`), and reversible selections.
- Survey question ID (`energy`), `max: 3`, option strings, and exclusive `"นั่งพัก"` semantics remain unchanged.

### 2.4 Standardized Playback Controls & Labels
- **Pause / Resume:** Recognizable SVG Pause (`⏸`) / Play (`▶`) icons with accessible Thai `aria-label` (`หยุดชั่วคราว` / `เล่นต่อ`) and `aria-pressed={paused}` across `opening-game.tsx`, `phase2.tsx`, and `dream-game.tsx`.
- **Playback Speed:** Compact upper-screen overlay pill (`1×`, `1.5×`, `2×`) respecting `env(safe-area-inset-top)` — outside narration and question cards, never obstructing backgrounds, headers, or confirmation buttons.
- **Progression Labels:**
  - Narrative advancement: **`ต่อไป →`** (replaces `"เริ่มฉาก →"`, `"ข้อความถัดไป →"`, `"ไปต่อ →"`, `"ไปต่อ"`).
  - Answer confirmation: **`ยืนยัน →`**.
  - Normal gameplay kickers omit `"ฉากที่ X"` prefixes while keeping meaningful scene title, fictional time (`sceneClock`), and progress counter (`1 / 10`).
- **No Redundant Scene-Completion Interstitial:** When a scene's questions/encounters complete (`autoContinue`), advance directly to the next scene without stopping on a separate `"พร้อมไปฉากต่อไปแล้ว"` screen.

### 2.5 Structured Narrative Beats (`story-dialogue.ts` ↔ `dream-game.tsx`)
- `story-dialogue.ts` exports `sceneIntroBeats: readonly StoryBeat[][]` where each beat has `{ kind: "narration" | "dialogue"; speaker?: string; text: string }` so environmental narration and spoken dialogue render as distinct short paragraphs and speaker bubbles rather than one merged wall of text.
- `sceneIntroductions` continues to be exported as joined plain strings for backwards compatibility with `pacing.ts` and existing unit tests.
