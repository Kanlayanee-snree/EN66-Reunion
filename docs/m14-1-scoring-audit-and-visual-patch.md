# EN66 — M14.1 Final Visual Consistency Patch & Personality Scoring Audit

- **Date:** 2026-12-09
- **Branch / Base:** `visual-polish` over `b4a0659` (all existing work, assets, and M14 verification fixes preserved; no scoring rules modified; no commit, push, merge, deploy, or backend implementation)

---

## 1. Visual Consistency & Runtime Fixes

| Area | Status | Root Cause & Implemented Fix | Modified / Created Files |
| --- | --- | --- | --- |
| **Scene 7 character continuity (narration + dialogue)** | **IMPLEMENTED & E2E VERIFIED** | M13.18 scoped the larger approved size (`bear: clamp(164px, 43vw, 218px)`, illustrated NPC `clamp(256px, 67vw, 340px)`, `bottom: calc(100dvh - 87%)`) only to `:has(.cinematic-spatial-stage[data-frame-kind="dialogue"])`, causing a visible +22% jump from Beat 0 (`narration`) to Beat 1 (`dialogue`). Unified both consecutive Scene 7 narrative frames under `.dream-screen[data-presentation-mode="narrative"] .scene-stage[data-composition="activities"][data-has-actors="true"]` so scale, horizontal positioning, and foot alignment remain identical across narration and dialogue while keeping question-mode sizes and all other scenes frozen. | [dream.css](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.css) |
| **Venue-matched RHD EV illustration (Scene 2)** | **IMPLEMENTED & E2E VERIFIED** | Installed owner-supplied venue-matched EV cabin artwork (`1024×576`, 16:9) as versioned asset `public/images/m12/travel-private-car-ev-m14-1.jpg` (retaining `travel-private-car.png`, `travel-private-car-m13-12.png`, and `travel-private-car-ev-m13-18.jpg`). Updated `resolveTravelVisual("รถส่วนตัว")` and `PrivateCarCabinIllustration` (`focalPosition: "center center"`) and aligned travel unit & E2E tests. | [travel-private-car-ev-m14-1.jpg](file:///Users/pangkanlayanee/Projects/en66-reunion/public/images/m12/travel-private-car-ev-m14-1.jpg), [travel-scene.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/travel-scene.tsx), [travel-scene.test.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/travel-scene.test.tsx), [m13-12-composition.test.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/m13-12-composition.test.tsx), [m13-18-final-patch.test.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/m13-18-final-patch.test.tsx), [m13-12-composition.spec.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/tests/e2e/m13-12-composition.spec.ts) |
| **Next.js dev `'1 Issue'` investigation** | **INVESTIGATED & FIXED** | Live Chromium walkthrough of `/` and `/start` → Scenes 1–7 against `next dev` (`127.0.0.1:3000`) recorded **0 console errors, 0 hydration warnings, and 0 page errors**. In Next.js 16 dev mode, LAN mobile playtesting (`http://<LAN-IP>:3000`) triggers Next.js's cross-origin dev warning when `allowedDevOrigins` is unset in [next.config.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/next.config.ts). Configured official `allowedDevOrigins: ["*.local", "192.168.*.*", "172.*.*.*", "10.*.*.*"]` without hiding the dev indicator or suppressing real errors. | [next.config.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/next.config.ts) |

---

## 2. Personality Scoring System Audit (Read-Only — No Scoring Code Modified)

### 2.1 Architecture & Selection Mechanism
- **Authoritative source files:**
  - Archetypes & persona scorer: [persona-catalog.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/persona-catalog.ts#L4-L51) (`personas`, `choices`, `scorePersonas`)
  - Behavior dimensions & final derivation: [dream.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.ts#L248-L258) (`dimensions`, `behaviorCues`, `scoreBehavior`), [dream.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.ts#L396-L403) (`deriveResult`), [dream.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.ts#L448-L482) (`shouldOfferEncounter`, `chooseEncounters`)
  - Initial encounter seed: [dream-game.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream-game.tsx#L45) (`useState(66)` — increments by `+1` only on replay)
- **Exact selection rule (`dream.ts:400-402`):**
  1. `scorePersonas(state, activeStoryRelationship(state)?.kind ?? null)` computes an integer `score` for all **12 personas** using ONLY `actions = [...state.story.moments, ...Object.values(state.story.zoneActions)]` and `state.story.relationship`.
  2. Filters to `score > 0`, sorts **deterministically** by descending `score`, and breaks ties strictly by **`personas` array order** (`foodie` > `music` > `social` > `chill` > `adventure` > `creativity` > `friendship` > `romance` > `leadership` > `sentimental` > `competitive` > `wildcard`).
  3. **No randomness** is used in persona selection. If all scores are `0`, `personaId` is `null` (unclassified).
- **Special weight / threshold rules (`persona-catalog.ts:37-49`):**
  - `romance`: `3` points if `relationship === "romance"`, else `0` (cannot earn points from any other action).
  - `friendship`: `evidence.length + 3` if `relationship === "friendship"`, else `evidence.length`.
  - `wildcard`: `0` unless **≥ 4** non-romance personas have `score > 0`, **≥ 4** distinct evidence strings exist, AND `max(active) <= 2 * min(active)` — in which case `wildcard.score = max(allScores) + 1` (guaranteed override win!).

### 2.2 Complete Scoring Matrix

#### A. Survey / Planning Questions (ALL 26 Questions — ZERO Personality Impact)
Every planning question in [dream.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.ts#L16-L43) writes only to `state.planning[question.id]`, which is **never read** by `scoreBehavior()` or `scorePersonas()`:

| Scene | Question IDs | Personality Contribution |
| --- | --- | --- |
| Scene 1 (0) | `period`, `days` | **0** (planning only) |
| Scene 2 (1) | `venue`, `area`, `transport`, `transport_needs` | **0** (planning only) |
| Scene 3 (2) | `theme`, `dress` | **0** (planning only) |
| Scene 4 (3) | `food`, `drinks`, `catering` | **0** (planning only) |
| Scene 5 (4) | `zones` (preference vote) | **0** (planning only) |
| Scene 6 (5) | `genres`, `performance`, `artists` | **0** (planning only) |
| Scene 7 (6) | `energy`, `partner` | **0** (planning only) |
| Scene 8 (7) | `budget_comfort`, `budget_max`, `extras`, `priorities`, `artist_premium` | **0** (planning only) |
| Scene 9 (8) | `closing` | **0** (planning only) |
| Scene 10 (9) | `attendance`, `conditions` | **0** (planning only) |
| Postgame | `suggestions` | **0** (planning only) |

#### B. Scene 5 Zone Actions (`zoneFriends`, [dream.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.ts#L319-L326))

| Zone (Friend) | Action Label | Persona Score (+1) | Notes / Gaps |
| --- | --- | --- | --- |
| Photobooth (พิม) | `ถ่ายภาพกับเพื่อน` | `creativity +1` | Also unlocks `lights` concert follow-up |
| Photobooth (พิม) | `ชมภาพก่อน` | `sentimental +1` | |
| Food Zone (ข้าว) | `แบ่งขนมกับเพื่อน` | `foodie +1` | Also unlocks `snack_concert` |
| Food Zone (ข้าว) | `ดูเมนูก่อน` | `foodie +1` | |
| Karaoke (โน้ต) | `ร้องเพลงกับเพื่อน` | `music +1` | Also unlocks `song` |
| Karaoke (โน้ต) | `นั่งฟังเพลง` | `music +1` | |
| Game Zone (ต้น) | `ช่วยต่อสะพาน` | `competitive +1` | Also unlocks `draft_concert` / `team` |
| Game Zone (ต้น) | `เชียร์ทีม` | **0 (UNMAPPED)** | Not present in any `choices[id]` array |
| Chill Zone (เมฆ) | `คุยเบา ๆ กับเพื่อน` | `friendship +1` | Also unlocks `volume` |
| Chill Zone (เมฆ) | `นั่งพักเงียบ ๆ` | `chill +1` | Also unlocks `memory` |
| Dance Floor (แพร) | `เต้นกับเพื่อน` | **0 (UNMAPPED)** | Not present in any `choices[id]` array |
| Dance Floor (แพร) | `ฟังเพลงอยู่ข้าง ๆ` | **0 (UNMAPPED)** | `choices.music` has `"ฟังอยู่ข้าง ๆ"` (typo/mismatch) |

#### C. Scene 7 Relationship Choice ([dream.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.ts#L337-L346))

| Choice Label | Persona Score | Special Condition |
| --- | --- | --- |
| `ชวนคุยกันแบบเพื่อน` (`friendship`) | **`friendship +3`** | Offered in Scene 7 if ≥1 zone action recorded |
| `ลองทำความรู้จักแบบพิเศษ` (`romance`) | **`romance +3`** | Only source of `romance` points in entire game |
| `อยู่เป็นเพื่อนกันเงียบ ๆ` (`quiet`) | **0** | No persona points |

#### D. Story Encounters ([dream.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.ts#L419-L446) & [persona-catalog.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/persona-catalog.ts#L21-L32))
- **Scene 2 (1):** `ride`: `ชวนไปด้วยกัน` (`social +1`), `นัดเจอกันที่งาน` (`0`); `map`: `ช่วยดูเส้นทางใหม่` (`adventure +1`), others (`0`); `shuttle`: `ชวนเพื่อนนั่งด้วย` (`social +1`), others (`0`); `rain`: all 3 (`0`).
- **Scene 3 (2) `entrance`:** `เพื่อนใหม่` (`social +1`), `อาหารก่อนเลย` (`foodie +1`), `เพื่อนเก่า`/`เพื่อนร่วมโปรเจกต์`/`คนที่เคยแอบชอบในจินตนาการ` (`0`).
- **Scene 4 (3):** `seat`: `ชวนมานั่งด้วยกัน` (`social +1`), `ขอพักเงียบ ๆ ก่อน` (`chill +1`); `dessert`: `ชวนเพื่อนลองชิม`/`เลือกของว่างอย่างอื่น` (`foodie +1`), `ถ่ายภาพขนม` (`creativity +1`); `menu`: `ช่วยดูเมนูด้วย`/`ขอบคุณและเลือกอาหาร` (`foodie +1`); `table`: `ร่วมโต๊ะด้วย` (`social +1`), `คุยกับเพื่อนเดิม` (`friendship +1`), `เลือกมุมเงียบ` (`chill +1`).
- **Scene 5 (4):** `photo`: `ถ่ายภาพกับเพื่อน` (`creativity +1`), `ขอชมก่อน` (`sentimental +1`), `แวะโซนอื่น` (`adventure +1`); `karaoke`: `ร้องกับเพื่อน`/`ช่วยเลือกเพลง`/`ฟังอยู่ข้าง ๆ` (`music +1`); `game`: `ช่วยต่อสะพาน` (`competitive +1`), `อ่านคู่มือให้เพื่อน` (`leadership +1`); `quiet`: `ชวนเพื่อนมาพัก` (`friendship +1`), `นั่งพักสักครู่` (`chill +1`), `สำรวจต่อ` (`adventure +1`).
- **Scene 6 (5):** `snack_concert`: `แบ่งขนมระหว่างฟังเพลง` (`foodie +1`), `ชวนข้าวคุยเรื่องเพลง` (`music +1`); `draft_concert`: `ช่วยต้นดูภาพสะพาน` (`leadership +1`); `dance_concert`: `ลองท่าเต้นกับแพร` (`competitive +1`), `ชวนแพรฟังเพลง`/`นั่งฟังใกล้ฟลอร์` (`music +1`); `song`: `ไปฟังกับเพื่อน`/`ฟังจากที่นั่ง` (`music +1`), `พักก่อน` (`chill +1`); `band`: `ลองเดาด้วยกัน` (`adventure +1`), `ชวนเพื่อนคุย` (`social +1`); `volume`: `ฟังเพลงต่อ` (`music +1`), `ขอพักเงียบ ๆ` (`chill +1`); `lights`: `ชวนเพื่อนถ่ายภาพ`/`ดูแสงไฟสักครู่` (`creativity +1`), `เดินไปหาที่นั่ง` (`adventure +1`).
- **Scene 7 (6):** `friend_mission`: `ช่วยประกอบด้วยกัน` (`competitive +1`), `ช่วยอ่านแบบให้เพื่อน` (`leadership +1`); `romance_mission`: all 3 choices (`0`); `partner`: `ร่วมกับเพื่อนเก่า` (`friendship +1`), `ร่วมกับเพื่อนใหม่` (`social +1`); `puzzle`: `ช่วยเพื่อนหาคำใบ้` (`competitive +1`), `ส่งกำลังใจให้ทีม` (`friendship +1`), `พักดูอยู่ข้าง ๆ` (`chill +1`); `team`: `ช่วยทีมต่างสาขา` (`leadership +1`), `ช่วยเพื่อนเก่า` (`friendship +1`); `memory`: `เล่าเรื่องกับเพื่อน`/`ฟังเรื่องของเพื่อน` (`sentimental +1`), `นั่งดูเงียบ ๆ` (`chill +1`).

### 2.3 Why Repeated Playthroughs Produce the Same Character
1. **Hardcoded initial seed (`encounterSeed = 66`):** Every fresh run receives the exact same encounter pool (`shouldOfferEncounter(66, scene)` offers Scenes 1, 2, 5, 6 and skips Scenes 3 & 4).
2. **`+3` dominance of `friendship` and `romance`:** A single relationship click in Scene 7 awards `+3`, overriding typical 1–2 point accumulations from other personas.
3. **`wildcard` auto-override (`max + 1`):** Exploring multiple zones/encounters across ≥4 categories triggers `wildcard` (`เป็ดทุกวงการ`) automatically with `max + 1`.
4. **Index-0 tie-breaking bias:** `foodie` (`หนูกินงบ`) sits at `personas[0]` and wins every 1–1 or 2–2 tie, while `leadership` (index 8), `sentimental` (index 9), and `competitive` (index 10) lose almost all ties.
5. **Unmapped zone actions:** `Dance Floor` (`เต้นกับเพื่อน`, `ฟังเพลงอยู่ข้าง ๆ`) and `Game Zone` (`เชียร์ทีม`) award `0` points.

### 2.4 Isolated Automated Simulation Results (Not Real Player Statistics)
Executed via [m14-1-scoring-audit.test.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/m14-1-scoring-audit.test.ts) (`N = 2,000` uniform-random valid runs per scenario; verified `0` unreachable personas and `0` impact from planning answers, answer edits, or replay reset):

| Persona | Scenario A: First Run (`seed=66`, 0–3 zones, random rel) | Scenario B: Varied Seeds (0–6 zones, random rel) | Scenario C: Varied Seeds (0–4 zones, no rel) |
| --- | --- | --- | --- |
| `friendship` (หมาเพื่อนเยอะ) | **506 (25.3%)** | **605 (30.3%)** | 55 (2.8%) |
| `romance` (ต่ายแอบใจเต้น) | **408 (20.4%)** | 230 (11.5%) | **0 (0.0%)** |
| `social` (หมึกทุกภาค) | 317 (15.9%) | 82 (4.1%) | 125 (6.3%) |
| `wildcard` (เป็ดทุกวงการ) | 286 (14.3%) | **647 (32.4%)** | **918 (45.9%)** |
| `adventure` (แรคคูนสายลุ้น) | 166 (8.3%) | 30 (1.5%) | 48 (2.4%) |
| `foodie` (หนูกินงบ) | 132 (6.6%) | 165 (8.3%) | 299 (15.0%) |
| `music` (แมวคอแตก) | 87 (4.4%) | 107 (5.4%) | 239 (12.0%) |
| `creativity` (กบสร้างคอนเทนต์) | 27 (1.4%) | 56 (2.8%) | 97 (4.9%) |
| `chill` (คาปิแบตหมด) | 24 (1.2%) | 58 (2.9%) | 140 (7.0%) |
| `sentimental` (แฮมสเตอร์นักสะสม) | **10 (0.5%)** | **9 (0.5%)** | 39 (2.0%) |
| `leadership` (จิ้งจอกนักวางแผน) | **6 (0.3%)** | **3 (0.2%)** | 21 (1.1%) |
| `competitive` (เพนกวินติดเกม) | **5 (0.25%)** | **4 (0.2%)** | 17 (0.9%) |
| `unclassified` (`null`) | 26 (1.3%) | 4 (0.2%) | 2 (0.1%) |

### 2.5 Recommendations for Owner Review (Not Implemented)
1. **Map missing zone actions:** Add `"เต้นกับเพื่อน"` (`social`/`adventure`/`music`), `"ฟังเพลงอยู่ข้าง ๆ"` (`music`), and `"เชียร์ทีม"` (`friendship`/`chill`) to `persona-catalog.ts`.
2. **Moderate Scene 7 relationship bonus:** Lower `friendship` / `romance` bonus from `+3` to `+1.5` or `+2` (or add a second `romance` source such as `romance_mission` choices) so relationship does not override the rest of the evening.
3. **Tighten `wildcard` threshold:** Require `active.length >= 5` or `max <= 1` so multi-zone explorers don't collapse into `wildcard` ~46% of the time.
4. **Fix tie-breaking bias:** Break ties by most recent decisive action or secondary behavior dimension rather than static `personas` array index (which currently favors `foodie` at index 0 and starves `leadership`/`sentimental`/`competitive`).
5. **Randomize or session-derive initial `encounterSeed`** (instead of hardcoded `66`) so repeat first-time runs encounter varied scenes.
