# EN66 — M13.18 Final Visual Patch Before Backend Development

- **Date:** 2026-12-09
- **Branch / Base:** `visual-polish` over `b4a0659` (all approved M13.17 visual compositions, assets, and working tree preserved; no commit, push, merge, deploy, build, test, or server execution)
- **Visual Acceptance Status:** **NOT RUN (PENDING PHYSICAL iPHONE SAFARI REVIEW)**

## 1. Scope & Status

| Requirement | Status | Details | Modified / Created Files |
| --- | --- | --- | --- |
| **Scene 7 dialogue-only character enlargement (+20–25%)** | **IMPLEMENTED (`NOT RUN`)** | Scoped strictly via `:has(.cinematic-spatial-stage[data-frame-kind="dialogue"])` on `.dream-screen[data-presentation-mode="narrative"] .scene-stage[data-composition="activities"][data-has-actors="true"]`. Enlarged bear (`clamp(164px, 43vw, 218px)`, +22%) and human NPC (`clamp(256px, 67vw, 340px)` illustrated / `clamp(266px, 70vw, 350px)` stylized, +22%), keeping dialogue above their heads (`padding-top: clamp(0.45rem, 2.2dvh, 1.15rem)`) and both characters grounded on the foreground floor (`bottom: calc(100dvh - 87%)`) clear of furniture, dialogue, and the shared footer. Question-mode sizes and all other scenes remain frozen. | [dream.css](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.css) |
| **Scene 2 private-car EV illustration replacement** | **IMPLEMENTED (`NOT RUN`)** | Installed the owner-supplied modern right-hand-drive EV cabin illustration (`1024×576`, 16:9) as versioned asset `public/images/m12/travel-private-car-ev-m13-18.jpg`, retaining original `travel-private-car.png` and `travel-private-car-m13-12.png`. Updated authoritative `resolveTravelVisual("รถส่วนตัว")` and `PrivateCarCabinIllustration` in [travel-scene.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/travel-scene.tsx) (`focalPosition: "center center"`) and aligned travel unit/E2E tests. | [travel-private-car-ev-m13-18.jpg](file:///Users/pangkanlayanee/Projects/en66-reunion/public/images/m12/travel-private-car-ev-m13-18.jpg), [travel-scene.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/travel-scene.tsx), [travel-scene.test.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/travel-scene.test.tsx), [m13-12-composition.test.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/m13-12-composition.test.tsx), [m13-12-composition.spec.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/tests/e2e/m13-12-composition.spec.ts) |
| **Targeted regression tests (RED–GREEN–REFACTOR)** | **IMPLEMENTED (`NOT RUN`)** | Added unit & mobile E2E regression tests targeting Scene 7 dialogue-only frame structure and Scene 2 private-car visual mapping. | [m13-18-final-patch.test.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/m13-18-final-patch.test.tsx), [m13-18-final-patch.spec.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/tests/e2e/m13-18-final-patch.spec.ts) |

## 2. Verification Status

- `git diff --check`: **PASS**
- Unit tests (RED & GREEN), `typecheck`, `lint`, `build`, Playwright E2E: **NOT RUN** (deferred to consolidated verification pass)
- Physical iPhone Safari visual acceptance: **NOT RUN (PENDING OWNER REVIEW)**
- Dressing-room artwork: untouched (frozen per M13.18 scope)
