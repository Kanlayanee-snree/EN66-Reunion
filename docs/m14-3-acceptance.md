# M14.3 — Final Persona Identity, Compatibility, and Personality Scoring V2.1 Acceptance Report

**Date:** 2026-12-09\
**Repository:** `/Users/pangkanlayanee/Projects/en66-reunion`\
**Branch:** `visual-polish` (base `HEAD = b4a0659`, all existing dirty work preserved)\
**Verdict:** **GO FOR M15 BACKEND ARCHITECTURE** (physical iPhone Safari spot-check of the redesigned result card remains `NOT RUN (PENDING)`)

---

## 1. Approved Persona Collection & Compatibility Matrix

All 12 existing stable persona IDs (`foodie`, `music`, `social`, `chill`, `adventure`, `creativity`, `friendship`, `romance`, `leadership`, `sentimental`, `competitive`, `wildcard`), animal identities, and original sprite sheet grid order (`public/images/m9/persona-portraits-v1.png`) are preserved unchanged in [persona-catalog.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/persona-catalog.ts).

| ID | Animal | Approved Gender-Neutral Name | Tagline | Traits | Signature Quote | Like-Minded (`คู่หูรู้ใจ`) | Complementary (`คู่หูเติมเต็ม`) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `foodie` | Mouse | นักล่าบุฟเฟต์ | งานจะจบได้ แต่ของกินต้องไม่เหลือ | สบาย ๆ · มีน้ำใจ · รักความอร่อย | แกกินอันนี้ยัง อร่อยมาก! | `chill` (สายชิลแบต 1%) | `adventure` (ตัวเปิดประจำแก๊ง) |
| `music` | Cat | นักร้องที่ไม่ได้รับเชิญ | เกรดไม่รู้ แต่เนื้อเพลงจำได้ทุกท่อน | มีแพสชัน · สนุกสนาน · กล้าแสดงออก | เพลงนี้ของฉัน! | `creativity` (ครีเอเตอร์ประจำรุ่น) | `chill` (สายชิลแบต 1%) |
| `social` | Octopus | ดาวกระจายทุกโต๊ะ | มี Connection มากกว่าหน่วยกิต | เข้ากับคนง่าย · เปิดกว้าง · ช่างพูด | อ้าว แกก็รู้จักคนนี้เหรอ! | `friendship` (เดอะแบกประจำแก๊ง) | `chill` (สายชิลแบต 1%) |
| `chill` | Capybara | สายชิลแบต 1% | มาปาร์ตี้ แต่ขอมีที่นั่งก่อน | ใจเย็น · รักพื้นที่ส่วนตัว · เข้าใจคนอื่น | พวกแกไปเลย เดี๋ยวเฝ้าโต๊ะให้ | `foodie` (นักล่าบุฟเฟต์) | `social` (ดาวกระจายทุกโต๊ะ) |
| `adventure` | Raccoon | ตัวเปิดประจำแก๊ง | สมัครก่อน อ่านกติกาทีหลัง | กล้าลอง · กระตือรือร้น · รักอิสระ | ลองก่อน ค่อยคิดทีหลัง! | `wildcard` (ตัวละครลับประจำงาน) | `leadership` (CEO แห่งโต๊ะจีน) |
| `creativity` | Frog | ครีเอเตอร์ประจำรุ่น | ทุกคนจะได้กินเมื่อถ่ายรูปเสร็จ | สร้างสรรค์ · ช่างสังเกต · มีสไตล์ | แป๊บนะ ขอถ่ายก่อน! | `music` (นักร้องที่ไม่ได้รับเชิญ) | `sentimental` (คลังประวัติศาสตร์ประจำรุ่น) |
| `friendship` | Dog | เดอะแบกประจำแก๊ง | คืนนี้ไม่ต้องดีที่สุด แค่ครบทีมก็พอ | จริงใจ · ห่วงใย · พึ่งพาได้ | แกโอเคปะ มากับฉันนี่ | `social` (ดาวกระจายทุกโต๊ะ) | `sentimental` (คลังประวัติศาสตร์ประจำรุ่น) |
| `romance` | Rabbit | นักแอบชอบมืออาชีพ | ไม่ได้แอบมอง แค่หันไปทางนั้นบ่อย | อ่อนโยน · ละเอียดอ่อน · โรแมนติก | เอ่อ...วันนี้ดูดีนะ | `sentimental` (คลังประวัติศาสตร์ประจำรุ่น) | `social` (ดาวกระจายทุกโต๊ะ) |
| `leadership` | Lion | CEO แห่งโต๊ะจีน | ไม่ได้อยากเป็นหัวหน้า แต่ไม่มีใครทำ | มั่นใจ · มีความรับผิดชอบ · เด็ดขาด | เดี๋ยวฉันจัดการเอง | `competitive` (ตัวตึงสายเกม) | `adventure` (ตัวเปิดประจำแก๊ง) |
| `sentimental` | Hamster | คลังประวัติศาสตร์ประจำรุ่น | ทุกคนลืมเรื่องนั้นแล้ว ยกเว้นคุณ | ใส่ใจ · ช่างจดจำ · อบอุ่น | จำตอนปีหนึ่งได้ปะ... | `romance` (นักแอบชอบมืออาชีพ) | `creativity` (ครีเอเตอร์ประจำรุ่น) |
| `competitive` | Tiger | ตัวตึงสายเกม | ไม่ได้จริงจัง แค่ไม่ชอบแพ้ | มุ่งมั่น · คล่องแคล่ว · รักการแข่งขัน | อีกรอบ! เมื่อกี้ยังไม่นับ! | `leadership` (CEO แห่งโต๊ะจีน) | `chill` (สายชิลแบต 1%) |
| `wildcard` | Fox | ตัวละครลับประจำงาน | ไม่รู้จะมาไหม แต่ถ้ามาคือมีเรื่อง | คาดเดาไม่ได้ · ฉลาด · มีเอกลักษณ์ | เดี๋ยวดูอีกทีนะ | `adventure` (ตัวเปิดประจำแก๊ง) | `leadership` (CEO แห่งโต๊ะจีน) |

- **24 Unique Curated Explanations:** Every `likeMinded` and `complementary` entry has a distinct, humorous Thai explanation tailored to the pair. Compatibility is purely curated entertainment and has **0** effect on personality scoring.

---

## 2. Final Result Card & Companion Section Redesign

Scoped strictly to [personality-card.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/personality-card.tsx) and the M14.3 section of [dream.css](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.css) (all 10 story scenes, questionnaire controls, artwork, and avatar editor remain frozen):

1. **Main Collectible Card (`.persona-result-card`):**
   - Exact visual order: `✦ EN66 · คืนรวมรุ่น ✦` branding → `คืนนี้คุณคือ...` → prominent framed `PersonaPortrait` (with companion bear avatar badge) → approved persona name (`<ThaiText>`) → tagline → 2–3 sentence Thai personality description → 3 pill trait chips (`.persona-trait-chip`) → dedicated signature quote panel (`.persona-quote-panel`).
   - Preserves neutral fallback (`คืนในแบบของคุณ`) when no personality evidence exists, evidence transparency (`อีกมุมของคุณ`, `เพราะคุณเลือกในเรื่อง`, expandable `ดูที่มาจากการเลือกของคุณ`), and entertainment disclaimer (`บุคลิกจากเรื่องสมมติเพื่อความบันเทิง · ไม่ใช่แบบทดสอบทางจิตวิทยา`).
2. **Separate Companion Section (`.persona-compat-section`):**
   - Heading: `✦ คู่หูที่เข้ากับคุณ ✦`
   - Two distinct companion cards: `คู่หูรู้ใจ` (`data-compat-kind="like-minded"`) and `คู่หูเติมเต็ม` (`data-compat-kind="complementary"`), each displaying the companion's `PersonaPortrait`, role badge, approved Thai name, and unique explanation.
   - Closing share prompt: `แล้วเพื่อนของคุณเป็นตัวละครอะไรกันนะ?`
3. **Visual Inspection Evidence (Stored Outside Repo):**
   - Mobile (`390×844`): `/Users/pangkanlayanee/.gemini/antigravity/brain/495407b8-63f1-4626-89b6-7dfc34a90baf/en66-m14-3-result-card-mobile-390.png`
   - Desktop (`1280×900`): `/Users/pangkanlayanee/.gemini/antigravity/brain/495407b8-63f1-4626-89b6-7dfc34a90baf/en66-m14-3-result-card-desktop-1280.png`
   - Confirmed: clean vertical visual hierarchy, zero mid-word Thai line breaks, zero horizontal overflow across `375×667`, `390×844`, `430×932`, and `1280×900`, crisp 1-column mobile stack and 2-column desktop companion grid.

---

## 3. Questionnaire Count Discrepancy Resolution (25 vs 26)

Audited `questions` in [dream.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.ts):
- **Total registered questions:** **`26`** (`questions.length === 26`).
- **Breakdown:**
  - **`24` unconditional in-story questions** across Scenes 0–9 (`period`, `days`, `venue`, `area`, `transport`, `transport_needs`, `who`, `dress`, `theme`, `catering`, `food`, `drink`, `zones`, `concert`, `genre`, `artists`, `energy`, `partner`, `budget_comfort`, `budget_max`, `extras`, `priorities`, `closing`, `attendance`).
  - **`1` conditional in-story question** (`artist_premium`, eligible only when `artists` has at least one nominated artist → **`24` or `25`** in-story questions per run).
  - **`1` optional postgame free-text question** (`suggestions`, editable in `PostgameHub` → `PreferenceEditor`).

---

## 4. Personality Scoring V2.1 (`scoringVersion: "v2.1"`)

Implemented in [persona-scoring-v2.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/persona-scoring-v2.ts) and wired into `deriveResult` in [dream.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.ts). Historical `evaluatePersonalityV2` (`scoringVersion: "v2.0"`) and `scorePersonasV1` remain completely untouched for audit reproducibility.

### 4.1 Evidence Groups & Weights (`SCORING_V21_CONFIG`)

| Group Key | Weight | Denominator Cap | Contributing Signals |
| --- | --- | --- | --- |
| `personalityPreferences` | **30%** (`0.30`) | `10` | V2.0 signals (`who`, `food`, `drink`, `zones`, `concert`, `partner`, `closing`) **+** V2.1 expansion (`theme` presets, expressive `dress` presets, `catering` serving format, `genre` capped `+1`/genre max `3`) |
| `selectedActivities` | **20%** (`0.20`) | `6` | Scene 7 Energy Ticket selections (`energy`) |
| `zoneActions` | **20%** (`0.20`) | `6` | All 12 Scene 5 zone actions across 6 zones |
| `encountersAndRelationship` | **20%** (`0.20`) | `6` | Random story encounters (`moments`) + Scene 3/5/7 relationship intent |
| `eventPriorities` | **10%** (`0.10`) | `4` | Scene 8 `priorities` (non-logistical value priorities only; `สถานที่` excluded) |

- **Missing-Evidence Policy:** Skipped or empty groups are excluded from `activeWeightSum`; remaining active groups re-normalize by `groupWeight / activeWeightSum`, guaranteeing zero `NaN` and never penalizing skipped optional answers.
- **V2.1 New Signal Mappings (Semantic, Bounded):**
  - `theme` (presets only; custom free text excluded from scoring): `Y2K / 2000s` → `sentimental +2, creativity +1`; `Neon / Glow Party` → `music +2, adventure +1`; `Prom Night` → `romance +2, sentimental +1`; `Black & Gold` → `leadership +2, creativity +1`; `Casual / ชิล ๆ` → `chill +2, friendship +1`; `Retro` → `sentimental +2, creativity +1`; `ชุดนักศึกษา / ชุดช็อป` → `friendship +2, sentimental +1`.
  - `dress` (expressive presets only): `ใส่เต็มตามธีม` → `creativity +2, adventure +1`; `เสื้อช็อป / กลิ่นอายวิศวะ` → `friendship +2, sentimental +1`; `แต่งสบาย ๆ แต่ยังดูดี` → `chill +2`; `ตามเพื่อนในกลุ่ม` → `friendship +2, social +1`.
  - `catering`: `บุฟเฟต์` → `foodie +2, adventure +1`; `โต๊ะจีน` → `friendship +2, leadership +1`; `ค็อกเทล / เดินหยิบกินง่าย` → `social +2, creativity +1`; `ซุ้มอาหาร` → `foodie +2, adventure +1`.
  - `genre` (capped `+1`/genre, max `3` genres): `ป๊อป / ฮิตติดหู` → `social +1`; `ร็อก / อินดี้` → `music +1`; `เพลงยุค 2000s / 90s` → `sentimental +1`; `EDM / ปาร์ตี้` → `adventure +1`; `อะคูสติก / ชิล ๆ` → `chill +1`; `ลูกทุ่ง / หมอลำ` → `friendship +1`.
  - `priorities` (dedicated `eventPriorities` 10% group; `สถานที่` excluded as logistical): `อาหาร` → `foodie +2`; `เครื่องดื่ม` → `social +1, chill +1`; `ศิลปิน / ดนตรี` → `music +2`; `กิจกรรม` → `competitive +1, adventure +1`; `ความสะดวก` → `chill +2`.
- **Strictly Excluded Logistical / Financial / Sensitive Questions (0 Personality Impact):**
  - `period`, `days`, `venue`, `area`, `transport`, `transport_needs`, `artists`, `budget_comfort`, `budget_max`, `extras`, `artist_premium`, `attendance`, `suggestions`, plus `priorities: "สถานที่"`, custom free-text `theme`, and all PII (`name`, `major`, `studentId`).

---

## 5. Synthetic 24,000-Run Simulation Comparison (V2.0 vs V2.1)

Executed via `src/features/story/m14-1-scoring-audit.test.ts` (deterministic seeded synthetic runs; **not real player statistics**):

| Persona ID | V2.0 `full_varied_seeds` (N=8,000) | V2.1 `full_varied_seeds` (N=8,000) | V2.0 `first_run_0_to_3_zones` (N=6,000) | V2.1 `first_run_0_to_3_zones` (N=6,000) | V2.1 `story_only_skipped_answers` (N=5,000) |
| --- | --- | --- | --- | --- | --- |
| `foodie` | 10 (0.13%) | **124 (1.55%)** | 21 (0.35%) | **165 (2.75%)** | 340 (6.80%) |
| `music` | 1,616 (20.20%) | **1,303 (16.29%)** | 1,269 (21.15%) | **1,031 (17.18%)** | 582 (11.64%) |
| `social` | 225 (2.81%) | **208 (2.60%)** | 168 (2.80%) | **156 (2.60%)** | 122 (2.44%) |
| `chill` | 1,659 (20.74%) | **1,335 (16.69%)** | 1,213 (20.22%) | **918 (15.30%)** | 1,410 (28.20%) |
| `adventure` | 1,118 (13.98%) | **1,105 (13.81%)** | 829 (13.82%) | **811 (13.52%)** | 216 (4.32%) |
| `creativity` | 292 (3.65%) | **475 (5.94%)** | 224 (3.73%) | **427 (7.12%)** | 310 (6.20%) |
| `friendship` | 1,153 (14.41%) | **1,120 (14.00%)** | 829 (13.82%) | **782 (13.03%)** | 1,300 (26.00%) |
| `romance` | 6 (0.08%) | **0 (0.00%)* ** | 0 (0.00%) | **0 (0.00%)* ** | 91 (1.82%) |
| `leadership` | 97 (1.21%) | **69 (0.86%)** | 92 (1.53%) | **54 (0.90%)** | 118 (2.36%) |
| `sentimental` | 1,289 (16.11%) | **1,394 (17.43%)** | 919 (15.32%) | **1,034 (17.23%)** | 327 (6.54%) |
| `competitive` | 134 (1.68%) | **332 (4.15%)** | 158 (2.63%) | **309 (5.15%)** | 184 (3.68%) |
| `wildcard` | 401 (5.01%) | **535 (6.69%)** | 278 (4.63%) | **313 (5.22%)** | 0 (0.00%) |
| **Unclassified** | 0 | 0 | 0 | 0 | 0 |

\* **Note on `romance`:** Under uniform random sampling where all 12 personas receive random answers across 5 groups, `romance` is intentionally not triggered by unrelated choices (0% false positives when non-romantic). In `story_only_skipped_answers` (`91 / 5,000 = 1.82%`) and targeted romantic playthroughs (`who: "คนพิเศษ"` + `partner: "คนพิเศษ / คู่ใจ"` + `theme: "Prom Night"` + `relationship: "romance"`, verified in `m14-3-persona-and-scoring-v21.test.tsx`), `romance` is cleanly and deterministically reached. All 12 personas are reachable across the 24,000-run suite.

**Key V2.1 Improvements over V2.0:**
- `foodie` improved **12.4×** (`0.13% → 1.55%` in full runs; `0.35% → 2.75%` in 0–3 zones) after incorporating `catering` and `priorities: "อาหาร"`.
- `competitive` improved **2.5×** (`1.68% → 4.15%`).
- `creativity` improved **1.6×** (`3.65% → 5.94%`).
- Top-heavy dominance of `music` (`20.2% → 16.3%`) and `chill` (`20.7% → 16.7%`) decreased cleanly.

---

## 6. Backend Contract Readiness (M15 Handoff)

- **Stable Persona Identifiers:** Backend should persist `personaId` (`PersonaId | null`), `scoringVersion` (`"v2.1"`), `playthroughSeed` (`number`), and `scoreSnapshot` (`Record<PersonaId, number>`). Display names, taglines, traits, quotes, and curated compatibility pairs (`likeMindedId`, `complementaryId`) remain presentation metadata derived from `personaId` so copy updates never invalidate stored records.
- **Survey Isolation:** All 26 survey answers in `planningSnapshot()` remain raw, unmodified organizer inputs. Logistical/financial fields remain strictly excluded from personality scoring, and PII (`name`, `major`, `studentId`) remains outside survey analytics and shareable exports.

---

## 7. Verification Matrix

| Check | Command / Scope | Status | Evidence |
| --- | --- | --- | --- |
| RED Baseline | `npx vitest run src/features/story/m14-3-persona-and-scoring-v21.test.tsx` (pre-implementation) | **PASS (RED confirmed)** | 3 expected failures before implementation |
| Full Unit Suite + 24k Simulations | `npm test` | **PASS** | **51 / 51** files, **328 / 328** tests passed |
| TypeScript Typecheck | `npm run typecheck` | **PASS** | 0 errors |
| ESLint | `npm run lint` | **PASS** | 0 errors, 0 warnings |
| Production Build | `npm run build` | **PASS** | Next.js 16.1.6, 13 / 13 static pages |
| Production E2E Suite | `E2E_PRODUCTION=1 npx playwright test artifact-policy m14-3-persona-result-card m14-1-consistency-and-dev-check catalog-revision phase3-completion --project=mobile-chrome` | **PASS** | 6 / 6 tests passed (`375×667`, `390×844`, `430×932`, `1280×900` zero overflow + visual inspection) |
| Patch Hygiene | `git diff --check` | **PASS** | Verified after doc updates |
| Physical iPhone Safari Review | Real device spot-check of redesigned result card | **NOT RUN (PENDING)** | Requires owner's physical iPhone |

---

## 8. Final Verdict

**GO FOR M15 BACKEND ARCHITECTURE.** All M14.3 persona identity, compatibility, collectible result card, and Scoring V2.1 requirements are implemented and verified with zero regressions.
