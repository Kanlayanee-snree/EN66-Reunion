# EN66 — M14.2 Personality Scoring V2 & Backend Readiness Handoff

- **Date:** 2026-12-09
- **Branch / Base:** `visual-polish` over `b4a0659` (visual design frozen; zero UI redesigns, zero artwork changes, zero database/API implementation; all existing work and assets preserved)
- **Backend Readiness Verdict:** **GO FOR M15 BACKEND IMPLEMENTATION**

---

## 1. Personality Scoring V2 Architecture (`scoringVersion: "v2.0"`)

Centralized in [src/features/story/persona-scoring-v2.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/persona-scoring-v2.ts) and wired into [persona-catalog.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/persona-catalog.ts), [dream.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream.ts), [session.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/session.ts), [dream-game.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream-game.tsx), and [postgame-hub.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/postgame-hub.tsx).

### 1.1 Four Normalized Evidence Groups
| Group ID | Base Weight | Min Denominator | Inputs & Deduplication |
| --- | ---: | ---: | --- |
| `personalityAnswers` | **40%** (`0.40`) | `6` | `partner`, `closing`, `performance`, and unvisited `zones` preferences (deduplicated against `zoneActions` so the same zone is never counted twice). |
| `selectedActivities` | **20%** (`0.20`) | `4` | Scene 7 `energy` Energy Ticket selections (deduplicated). |
| `zoneActions` | **20%** (`0.20`) | `4` | All 12 Scene 5 `zone::action` pairs, including newly mapped `Dance Floor::เต้นกับเพื่อน`, `Dance Floor::ฟังเพลงอยู่ข้าง ๆ`, and `Game Zone::เชียร์ทีม`. |
| `encountersAndRelationship` | **20%** (`0.20`) | `4` | Deduplicated Scene 2–7 encounter choices (including newly mapped Scene 3 `entrance` and `romance_mission` choices) + bounded Scene 7 `relationship` (`+2`, removing V1's dominant `+3` flat bonus). |

**Strictly Excluded (Zero Personality Weight):** `period`, `days`, `venue`, `area`, `transport`, `transport_needs`, `theme`, `dress`, `food`, `drinks`, `catering`, `genres`, `artists`, `budget_comfort`, `budget_max`, `extras`, `priorities`, `artist_premium`, `attendance`, `conditions`, `suggestions`, `name`, `major`, `digits`.

### 1.2 Exact Normalization, Wildcard, Missing-Evidence & Tie-Break Formula
- **Missing / skipped groups:** If a group has raw total $T_g = 0$, it is marked `active: false` with `effectiveWeight = 0` (never treated as negative evidence, never divides by zero). Active group weights re-normalize so $\sum_{g \in \text{active}} \tilde{w}_g = 1$.
- **Per-group bounded share:** For each active group $g$ and persona $p$, $D_g = \max(T_g, \text{minDenominator}_g)$ and:
  $$S_p = \text{round}_2\!\left(100 \times \sum_{g : T_g > 0} \tilde{w}_g \cdot \frac{r_{g,p}}{D_g}\right)$$
- **Primary / secondary weights:** Primary `+2`, secondary `+1` (`SCORING_V2_CONFIG`).
- **Insufficient-evidence policy:** If `activeGroupCount === 0`, `selectedPersonaId = null` and `insufficientEvidence = true` (never fabricates a persona).
- **Balanced Wildcard rule:** Qualifies only when ≥5 non-wildcard personas have `score > 0`, ≥3 evidence groups are active, ≥6 distinct evidence items exist, AND the 4th-ranked non-wildcard persona is within 82% of the leader (`top4[3].score >= top4[0].score * 0.82`), granting `round2(topScore * 1.05)`.
- **Deterministic tie-breaking (eliminating static array order):**
  1. Highest normalized V2 `score`
  2. Most independent active evidence groups (`groupCount`)
  3. Most distinct evidence items (`evidence.length`)
  4. Deterministic session-seeded hash `seededTieRank(seed, personaId)` among genuinely tied candidates
- **Per-playthrough seeding:** `generatePlaythroughSeed()` replaces hardcoded `66` in [dream-game.tsx](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/dream-game.tsx), keeping encounters & tie-breaking stable within one playthrough and generating a fresh seed on replay.

### 1.3 Versioned Result Contract (`ScoringV2Result`)
Exposed on `deriveResult(state, seed).scoring`:
- `scoringVersion: "v2.0"`, `seed`, `selectedPersonaId`, `secondaryPersonaIds`, `insufficientEvidence`, `tieBreakMethod`, `tiedCandidates`, `activeGroupCount`, `groups` (weights, effectiveWeights, rawTotals, denominators, evidenceCounts), and `personaScores` (score, rawScore, groupCount, groupBreakdown, evidence).

---

## 2. 24,000-Run V1 vs V2 Simulation Comparison (Not Real Player Statistics)

Executed via [m14-1-scoring-audit.test.ts](file:///Users/pangkanlayanee/Projects/en66-reunion/src/features/story/m14-1-scoring-audit.test.ts) using fixed LCG seed `20261209` across 4 scenarios (`N = 24,000` total runs; all **12 / 12** personas reached in V2; logistical-only sessions remain `null`):

| Persona | `full_varied_seeds` (8,000) V1 → **V2** | `first_run_0_to_3_zones` (6,000) V1 → **V2** | `no_relationship` (5,000) V1 → **V2** | `story_only_skipped_answers` (5,000) V1 → **V2** |
| --- | ---: | ---: | ---: | ---: |
| `wildcard` | 2,739 (34.2%) → **406 (5.1%)** | 1,162 (19.4%) → **289 (4.8%)** | 2,183 (43.7%) → **254 (5.1%)** | 1,328 (26.6%) → **0 (0.0%)** |
| `friendship` | 2,194 (27.4%) → **1,170 (14.6%)** | 1,566 (26.1%) → **798 (13.3%)** | 128 (2.6%) → **534 (10.7%)** | 1,319 (26.4%) → **1,255 (25.1%)** |
| `romance` | 970 (12.1%) → **7 (0.1%)** | 1,059 (17.7%) → **4 (0.1%)** | 0 (0.0%) → **0 (0.0%)** | 726 (14.5%) → **99 (2.0%)** |
| `music` | 521 (6.5%) → **1,612 (20.2%)** | 497 (8.3%) → **1,256 (20.9%)** | 655 (13.1%) → **1,033 (20.7%)** | 386 (7.7%) → **663 (13.3%)** |
| `chill` | 259 (3.2%) → **1,623 (20.3%)** | 281 (4.7%) → **1,153 (19.2%)** | 378 (7.6%) → **1,018 (20.4%)** | 209 (4.2%) → **1,411 (28.2%)** |
| `sentimental` | 42 (0.5%) → **1,321 (16.5%)** | 48 (0.8%) → **978 (16.3%)** | 103 (2.1%) → **915 (18.3%)** | 31 (0.6%) → **328 (6.6%)** |
| `adventure` | 120 (1.5%) → **1,096 (13.7%)** | 158 (2.6%) → **830 (13.8%)** | 137 (2.7%) → **714 (14.3%)** | 91 (1.8%) → **196 (3.9%)** |
| `creativity` | 213 (2.7%) → **286 (3.6%)** | 220 (3.7%) → **259 (4.3%)** | 305 (6.1%) → **186 (3.7%)** | 154 (3.1%) → **266 (5.3%)** |
| `social` | 301 (3.8%) → **234 (2.9%)** | 400 (6.7%) → **174 (2.9%)** | 361 (7.2%) → **152 (3.0%)** | 259 (5.2%) → **116 (2.3%)** |
| `competitive` | 20 (0.25%) → **124 (1.55%)** | 24 (0.4%) → **162 (2.7%)** | 40 (0.8%) → **91 (1.8%)** | 23 (0.46%) → **204 (4.1%)** |
| `leadership` | 13 (0.16%) → **113 (1.4%)** | 19 (0.3%) → **83 (1.4%)** | 42 (0.8%) → **87 (1.7%)** | 15 (0.3%) → **124 (2.5%)** |
| `foodie` | 607 (7.6%) → **8 (0.1%)** | 561 (9.4%) → **14 (0.2%)** | 659 (13.2%) → **16 (0.3%)** | 453 (9.1%) → **338 (6.8%)** |
| `unclassified` | 1 → **0** | 5 → **0** | 9 → **0** | 6 → **0** |

*Key insight:* V2 eliminated the V1 `wildcard` (34%→5%) and `+3` `friendship`/`romance` hijacks and boosted `sentimental`, `adventure`, `leadership`, and `competitive` by 6×–30×. Under uniform-random full-answer simulation, `foodie` and `romance` are intentionally rarer unless the player chooses food/romance signals consistently (verified reachable in both dedicated unit paths and `story_only_skipped_answers`).

---

## 3. Backend-Readiness Inventory & Trust Boundaries (For M15)

| Domain | Frontend Contract | Persistence | Server-Validation & Trust Boundary |
| --- | --- | --- | --- |
| **Registration & Lucky Draw PII** | `Registration` (`name`, `major`, `luckyDraw`, `digits`) | Persist `name`+`major` on session; isolate `digits` in restricted Lucky Draw table | Re-validate `displayNameValid`, `provisionalMajors` enum, and 4-digit regex server-side; enforce RBAC so general analytics never query `digits`. |
| **Survey Catalog & Raw Answers** | `questions` (26 active IDs + `catalogVersion`), `planningSnapshot(state)` | Persist normalized answers + raw custom text (`theme`, `dress`, `artists`, `suggestions`) | Re-validate option membership, `max` limits, exclusive options (`นั่งพัก`), unique ranked `artists` (≤3), `budgetValid`, and conditional `artist_premium` server-side; reject retired keys. |
| **Avatar & Collectibles** | `AvatarConfig` (`fur`, `outfit`, `expression`, `accessory`), `AdventureSession` (`runs`, `photos`, `personas`) | Optional session/profile persistence; `currentRunPhotos` is transient per run | Validate enum IDs; never trust client-submitted achievement/persona lists without server recomputation. |
| **Scoring Snapshots** | `ScoringV2Result` (`scoringVersion: "v2.0"`, `seed`, `groups`, `personaScores`) | Persist `scoringVersion`, `seed`, and recomputed snapshot per completed run | Recompute V2 scoring server-side from raw answers + behavioral events (`zoneActions`, `encounterChoices`, `relationship`) using the stored `seed` so results are tamper-evident and reproducible. |
| **Consent & Session Lifecycle** | Explicit consent flag + opaque `sessionId` + `runId` | Idempotent `PUT /api/sessions/:id/answers`; replay creates new `runId` without overwriting planning answers | Enforce rate limits, consent version timestamp, retention TTL, and duplicate-respondent policy before production launch. |
