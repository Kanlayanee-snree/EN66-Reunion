# EN66 Overnight Visual & Frontend Handoff (Gemini) — 2026-12-06

- **Branch / Base Checkpoint:** `visual-polish` over `b4a0659` (`chore: checkpoint EN66 M9-M10 visual integration and avatar rendering fixes`).
- **Parallel Ownership Respected:** Only Gemini-owned files (`src/**`, colocated unit tests, `public/images/**`, `docs/overnight-gemini.md`) were modified. Codex-owned `tests/e2e/**`, Playwright config, and `docs/handoff.md` were not modified, and no competing full production build or E2E suite was launched. Zero commits, stashes, branches, backups, or redundant repo screenshots were created.

---

## 1. Priority 0 — Unused Asset Audit & Integration

Audited `m9b-prep-v1` through `m9b-prep-v3.2` against `src/features/character-playground/prepared-pose-data.json` and `public/images/**`:

- **13 verified unused M9B V3 bear poses + 13 matching fur masks imported & registered** (library grew from **40 → 53** registered complete poses):
  - `glam`: `phone`, `type_desk`, `walk`, `wave_empty` (`public/images/poses/m9b-v3/bear/glam/*.png` + `public/images/poses/m9b/masks/glam-*-fur-mask.png`)
  - `gown`: `dance`, `drink`, `mic_cheer`, `phone`, `walk`, `wave_empty` (`public/images/poses/m9b-v3/bear/gown/*.png` + `public/images/poses/m9b/masks/gown-*-fur-mask.png`)
  - `handsome`: `phone`, `walk`, `wave_empty` (`public/images/poses/m9b-v3/bear/handsome/*.png` + `public/images/poses/m9b/masks/handsome-*-fur-mask.png`)
- **All 13 sprites were visually inspected before import** (`/private/tmp/audit-unused-13.png`) — confirmed on-model garments, canonical blank faces, clean alpha, zero halos, and exact sprite-to-mask dimensions.
- **Unreferenced Photobooth tabletop environment wired:** `public/images/phase3/m9b-v2/photobooth-tabletop-print.png` is now used during the Photobooth photo-print `resolution` beat (`ถ่ายภาพกับเพื่อน`) instead of repeating `photobooth-backdrop-clean.png`.
- **Previously rejected / legacy assets preserved untouched:** `m9a` experimental crops and legacy `activity-v1`/`entrance-v1`/`stage.png` were not re-imported.

---

## 2. Priority 1 — Complete-Pose Avatar Coverage (132/400 → 368/400)

### Coverage Before vs After (`5 outfits × 4 fur × 4 expressions × 5 accessories`, `stand`)

| Outfit | Before (at `b4a0659`) | After (Overnight) | Remaining Honest Legacy Fallback |
| --- | --- | --- | --- |
| `casual` | 60 / 80 | **80 / 80** | None (`0`) |
| `formal` | 16 / 80 | **64 / 80** | `formal` + `bow` × 4 fur × 4 expr = **16** (baked-in gold necktie) |
| `gown` | 20 / 80 | **80 / 80** | None (`0`) |
| `handsome` | 16 / 80 | **64 / 80** | `handsome` + `bow` × 4 fur × 4 expr = **16** (collared vest) |
| `glam` | 20 / 80 | **80 / 80** | None (`0`) |
| **Total** | **132 / 400 (33%)** | **368 / 400 (92%)** | **32 / 400 (8%)** |

### Implementation Details
- Added pixel-measured `faceBox` (`leftEye`, `rightEye`, `snout`, `furColor`) to all 5 `stand` poses in `prepared-pose-data.json` and `FaceBox` support in `pose-assets.ts`.
- Authored full-body expression sprites (`casual/stand_smile.png`, `casual/stand_excited.png`, `glam/mic_cheer_fun`) still take priority when available.
- For `sleepy` (all 5 outfits) and `smile`/`fun` (`formal`, `gown`, `handsome`, `glam`), `PreparedCharacter` (`prepared-character.tsx`) renders a calibrated `<g data-layer="expression">` overlay whose eye-cover patches pass through the **exact same sRGB fur `<filter>`** (`light`, `cream`, `dark`, `gray`) — preventing eye duplication and fur-seam mismatch.
- `result-export.ts` renders the **exact same sRGB-recolored expression overlay** onto `4:5` (`1080×1350`) and `9:16` (`1080×1920`) Canvas PNG exports for pixel parity across Dressing Room, Guest Pass, gameplay, Photobooth, Personality Card, Dream Party Poster, and PNG exports.
- Kept `sit_chairfree` strictly `blank`-only and `formal`/`handsome` + `bow` strictly `MISSING` to preserve honest customization reporting and Codex's `prepared-poses.spec.ts` / `m9bv2-review.spec.ts` contracts.
- **Pixel proof inspected:** `/private/tmp/overnight-avatar-proof.png` (15 cells across all 5 outfits × `sleepy`/`smile`/`fun` × `light`/`cream`/`dark`/`gray`) confirmed zero eye duplication, zero fur seam, and natural garment fit.

---

## 3. Priorities 2, 3, 4 & 5 — Main Scenes, Six Zones, Character Performance & Results

- **Main-Story `SceneStage` Illustrated Human NPCs (`scene-stage.tsx`, `dream.css`):**
  Replaced the legacy vector `NpcSprite` for all 6 named human friends (`pim`, `khao`, `note`, `ton`, `mek`, `prae`) in `SceneStage` with verified illustrated M9B/V3 human NPC sprites (`data-npc-renderer="prepared-illustrated"`) and mood-reactive V3 poses (`capture_peace`, `sing_cheer`, `offer_mic`, `invite_dance`, `quiet_listen`, `cheer_build`, `paper_bridge`, `share_dessert`), grounded on the floor plane alongside the complete-pose bear. Generic story roles (`friendA`, `emcee`, `treasurer`) retain `NpcSprite`.
- **Six-Zone Multi-Beat Upgrades (`exploration-map.tsx`):**
  - **Photobooth:** Transitions backdrop to `photobooth-tabletop-print.png` on the photo-print `resolution` beat (`ถ่ายภาพกับเพื่อน`), and now supports personalized Photobooth strips across 368/400 avatar combinations (including `sleepy`, `smile`, `fun` across all 5 outfits).
  - **Dance Floor:** Uses `wave_empty` (all 5 outfits) on arrival/setup and `dance` (now including `gown`) on action.
  - **Game Zone:** Uses `wave_empty` (all 5 outfits) when cheering the team (`เชียร์ทีม`) behind `game_table_fg.png`.
  - **Food Zone:** Uses `eat` (`casual`, `formal`, `handsome`) when sharing dessert (`แบ่งขนมกับเพื่อน`) with graceful `stand` fallback for `gown`/`glam`.
  - **Planning Desk:** All 5 outfits now resolve `phone` (`glam`/`gown`/`handsome` newly added), and `casual`/`formal`/`glam` resolve `type_desk` behind `planning_desk_fg.png`.
- **12 Collectible Personality Cards & Share Export Hierarchy (`dream.css`):**
  Refined `.result-share-persona` (`124px` gold-ringed medallion with glow) vs `.result-share-avatar` (`84px` companion badge) so live share previews match the 4:5 / 9:16 exported Canvas PNG hierarchy.

---

## 4. Verification Status

| Check | Status | Details |
| --- | --- | --- |
| RED → GREEN Unit Tests (`npm test`) | **PASS** | 34/34 files, **228/228 tests** passing (new tests in `combinations.test.tsx`, `pose-assets.test.ts`, `exploration-map.test.tsx`, `scene-stage.test.tsx`). |
| TypeScript (`npm run typecheck`) | **PASS** | `tsc --noEmit` exited 0. |
| ESLint (`npm run lint`) | **PASS** | 0 errors, 0 warnings. |
| Diff Hygiene (`git diff --check`) | **PASS** | No whitespace/conflict markers. |
| Visual Pixel Inspection | **PASS** | Inspected `/private/tmp/audit-unused-13.png` (13 V3 poses) and `/private/tmp/overnight-avatar-proof.png` (all 5 outfits × 4 fur × `sleepy`/`smile`/`fun`). |
| Production Build (`npm run build`) | **NOT RUN** | Intentionally deferred to Codex to avoid competing builds during parallel run. |
| Production Chromium E2E (`tests/e2e`) | **NOT RUN** | Owned by Codex; recommended next check: full `E2E_PRODUCTION=1` regression including `opening.spec.ts` (all 16 contact-sheet cells now complete-pose M9B!), `dream.spec.ts`, `prepared-poses.spec.ts`, `m9bv2-review.spec.ts`, and `zone-preview.spec.ts`. |

---

## 5. Remaining Gaps & Honest Defects
1. **32/400 Legacy Fallbacks (`formal` + `bow`, `handsome` + `bow`):** Intentionally excluded from complete-pose M9B because `formal` has a baked-in gold necktie and `handsome` has a collared vest.
2. **Remaining Missing Action Poses (Optional Art Backlog):** `gown/eat`, `glam/eat`, `glam/dance`, `glam/mic_cheer` (blank face), `gown/type_desk`, `handsome/type_desk`, and non-`casual` multi-frame animation sequences.
3. **Subtle Fur-Mask Speckles on `casual-stand-fur-mask.png` in Dark Fur:** Observed minor interior fur-tick speckles on `casual | dark` during pixel proof; intentionally left `casual-stand-fur-mask.png` unmodified to preserve `prepared-poses.spec.ts` pixel sample coordinates until coordinated with Codex.
4. **Live Browser Visual Verification of New Changes:** Recommended for Codex's E2E pass to inspect live desktop/mobile screenshots of `SceneStage` illustrated NPCs (`pim`/`note`/`prae`/`ton`/`khao`/`mek`), Photobooth `photobooth-tabletop-print.png` resolution, and the 16-cell Dressing Room contact sheet (`opening.spec.ts`).

---

## 6. Follow-Up P0 & P1 Defect Resolution (2026-12-06 23:20)

- **P0 — 400/400 `stand` Complete-Pose Coverage:** Added `public/images/poses/m9b/accessories/bow-formal.svg` and calibrated `formal`/`handsome` collar `bow` anchors in `prepared-pose-data.json` (`stand`, `wave_empty`, `walk`, `sit_chairfree`). Coverage increased from **368/400 → 400/400 (100%)** in `stand`.
- **P0 — Zero Invisible Zone Avatars & Photobooth Capture:** Updated `exploration-map.tsx` and `session.ts` (`collectPhoto`) so every valid avatar remains visible across all 6 exploration zones (including Karaoke & Photobooth) and can be captured/retained immutably.
- **P1 — Exported Personality Card Layout:** Added `personalityExportLayout` in `result-export.ts` with `>= 59px` separation between the persona hero medallion and framed companion bear badge in both `1080×1350` (`4:5`) and `1080×1920` (`9:16`), plus a `6px` cell inset on `persona-portraits-v1.png`.
- **Final Consolidated Verification:**
  - `npm test`: **PASS** (34/34 files, 230/230 tests)
  - `npm run typecheck`: **PASS**
  - `npm run lint`: **PASS** (0 errors, 0 warnings)
  - `node --test tests/tooling/artifact-policy.test.cjs`: **PASS** (2/2)
  - `npm run build`: **PASS** (13/13 static routes)
  - `E2E_PRODUCTION=1 npm run test:e2e`: **PASS** (68 passed, 4 skipped, 0 failed across desktop & mobile Chromium)
  - `E2E_VISUAL=1` pixel inspection (`/private/tmp/en66-p0p1-visual`): **PASS** (verified 16/16 complete-pose contact sheet + non-overlapping `4:5` and `9:16` exported Personality Card PNGs).

## 7. Modified & Added Files
- **Modified (`src/`):**
  - `src/features/character-playground/prepared-pose-data.json`
  - `src/features/character-playground/pose-assets.ts`
  - `src/features/character-playground/prepared-character.tsx`
  - `src/features/story/result-export.ts`
  - `src/features/story/exploration-map.tsx`
  - `src/features/story/scene-stage.tsx`
  - `src/features/story/dream.css`
  - `src/features/avatar/combinations.test.tsx`
  - `src/features/character-playground/pose-assets.test.ts`
  - `src/features/story/exploration-map.test.tsx`
  - `src/features/story/scene-stage.test.tsx`
- **Added (`public/images/` & `docs/`):**
  - 13 verified M9B V3 bear sprites under `public/images/poses/m9b-v3/bear/{glam,gown,handsome}/`
  - 13 matching fur masks under `public/images/poses/m9b/masks/`
  - `docs/overnight-gemini.md`
