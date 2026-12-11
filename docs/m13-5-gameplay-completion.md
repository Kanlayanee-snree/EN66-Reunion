# M13.5B gameplay integration contract

Work is in progress. Shared-file ownership: correctness integration owns `dream.ts`, `dream-game.tsx`, `session.ts` and their behavioral tests; visual presentation owns scene components and styles. Preserve concurrent changes and communicate interface changes before editing shared files. No direct Gemini communication channel is available in this session; this document is the local integration notice.

The 29 catalog IDs retain their existing types and values. Eighteen remain essential. The main story additionally offers the ten named optional IDs, with artist premium conditional on a nominated artist; suggestions remains in postgame. Optional skipping must not invent a selected answer. On replay planning stays immutable unless explicitly edited; current fictional state and current-run photos reset, while session photo collection stays immutable and deduplicated by avatar appearance. Scene presentation may consume current-run photos, whereas Memory Book consumes session photos.

## Published integration interface

`AdventureSession.photos` remains the cumulative deduplicated Memory Book; `AdventureSession.currentRunPhotos` is the current story run. `collectPhoto(session, avatar, inRun = true)` records immutable avatar copies in the collection and, unless `inRun` is false (Free Roam), the current run. `beginReplay(session)` clears only `currentRunPhotos`. Pass `currentRunPhotos` to the existing `FarewellGallery.photos` prop; the postgame Memory Book retains `photos`. `DreamState.planning` remains `Record<string,string[]>`: a missing key is unanswered, an empty array is explicitly skipped, and nonempty values retain their approved semantics. `planningSnapshot` marks artist premium not applicable only once the artist question was explicitly answered/skipped without a nomination. The `nextQuestion` signature is unchanged; it includes all catalog IDs except postgame-only suggestions, subject to eligibility, existing answers and skips. `questionImportance` remains the source of optional/essential labels and skip control. No changes to visual component props are required.

## Question coverage matrix

Main access follows catalog order; optional questions are explicitly skippable. The editor contains all IDs, including postgame-only suggestions. Preview labels identify related isolated tools, not proof of the full question flow.

| ID | Scene | Purpose / prompt | Type | Main classification | Condition | /start | Postgame edit | Related QA preview |
|---|---:|---|---|---|---|---|---|---|
| `period` | 1 | ช่วงไหนสะดวกที่สุดสำหรับคุณ? | single | essential | — | yes | yes | planning |
| `days` | 1 | คุณสะดวกวันไหน? | multi | essential | — | yes | yes | planning |
| `venue` | 2 | คุณชอบสถานที่แบบไหน? | single | essential | — | yes | yes | travel |
| `area` | 2 | พื้นที่ใดเดินทางสะดวกสำหรับคุณ? | single | essential | — | yes | yes | travel |
| `transport` | 2 | คุณอยากเดินทางแบบไหน? | single | optional | — | yes (skippable) | yes | travel |
| `transport_needs` | 2 | คุณต้องการอะไรเป็นพิเศษสำหรับการเดินทาง? | multi | essential | — | yes | yes | not mapped |
| `theme` | 3 | คุณอยากให้งานมีธีมแบบไหน? | text | essential | — | yes | yes | theme |
| `dress` | 3 | ถ้างานเกิดขึ้นจริง คุณอยากให้แต่งตัวแบบไหน? | single | essential | — | yes | yes | not mapped |
| `atmosphere` | 3 | คุณอยากได้บรรยากาศแบบไหน? | single | optional | — | yes (skippable) | yes | not mapped |
| `food` | 4 | คุณอยากให้มีอาหารแบบไหน? | multi | essential | — | yes | yes | food |
| `drinks` | 4 | คุณชอบเครื่องดื่มแบบไหน? | multi | essential | — | yes | yes | food |
| `catering` | 4 | คุณชอบรูปแบบอาหารแบบไหน? | single | essential | — | yes | yes | not mapped |
| `diet` | 4 | คุณมีความต้องการด้านอาหารหรือไม่? | multi | essential | — | yes | yes | not mapped |
| `zones` | 5 | คุณอยากแวะโซนไหน? | multi | essential | — | yes | yes | zone |
| `facilities` | 5 | สิ่งอำนวยความสะดวกใดสำคัญสำหรับคุณ? | multi | optional | — | yes (skippable) | yes | not mapped |
| `genres` | 6 | คุณชอบดนตรีแนวไหน? เลือกได้สูงสุด 3 | multi | essential | — | yes | yes | concert |
| `performance` | 6 | คุณชอบการแสดงแบบไหน? | single | essential | — | yes | yes | concert |
| `artists` | 6 | ศิลปินในฝันของคุณสูงสุด 3 ชื่อ เรียงลำดับด้วยเครื่องหมายจุลภาค (ไม่บังคับ ไม่ใช่การจอง) | text | optional | — | yes (skippable) | yes | concert |
| `energy` | 7 | คุณอยากใช้ตั๋วพลังงานสูงสุด 3 ใบกับกิจกรรมใด? | multi | optional | — | yes (skippable) | yes | concert |
| `partner` | 7 | คุณอยากร่วมกิจกรรมกับใคร? | single | optional | — | yes (skippable) | yes | not mapped |
| `budget_comfort` | 8 | งบบัตรที่คุณสบายใจ (บาท) | single | essential | — | yes | yes | treasurer |
| `budget_max` | 8 | งบบัตรสูงสุดที่คุณรับได้ (บาท) | single | essential | — | yes | yes | treasurer |
| `extras` | 8 | คุณยอมรับค่าใช้จ่ายแยกแบบใดได้? | multi | optional | — | yes (skippable) | yes | not mapped |
| `priorities` | 8 | คุณอยากรักษาสิ่งใดไว้สูงสุด 3 อย่าง? | multi | optional | — | yes (skippable) | yes | treasurer |
| `artist_premium` | 8 | สำหรับศิลปินในฝันที่คุณระบุไว้ คุณยินดีจ่ายเพิ่มตามสมมติฐานหรือไม่? | single | optional | artist nomination | conditional| yes, conditional | not mapped |
| `closing` | 9 | คุณอยากปิดท้ายแบบไหน? | multi | optional | — | yes (skippable) | yes | not mapped |
| `attendance` | 10 | ถ้ามีงานจริง คุณมีแนวโน้มจะเข้าร่วมหรือไม่? | single | essential | — | yes | yes | not mapped |
| `conditions` | 10 | อะไรมีผลต่อการตัดสินใจของคุณ? เลือกได้สูงสุด 3 | multi | essential | — | yes | yes | not mapped |
| `suggestions` | 10 | คุณมีข้อเสนอแนะเพิ่มเติมไหม? (ไม่บังคับ) | text | optional | — | no | yes | not mapped |

Replay exposes `replayQuestion(scene, energyDone)` for a new optional Energy Ticket interaction. Its temporary selection is kept in component state and never calls `answerQuestion`; skipping it does not modify the retained survey preference. `skipOptionalQuestion` records an explicit empty selection only for an eligible optional question and invalidates artist premium when artists are skipped. The M13.5A stage components are wired into the playable scene; their visual acceptance remains separate from automated assertions.

## M14 implications

The 29 stable question IDs and the explicit local answer states inform a versioned future survey contract, but a browser run seed, four-digit Lucky Draw suffix, and fictional run are not respondent identity. Registration and consent must remain separately controlled from survey answers, with an approved identity scheme, idempotent submissions, retention, access controls and moderation decided before any backend work. Current state remains in memory and no submission exists.

## Verification and remaining risks

Final source/test/asset fingerprint: `f76128e78787433d0a120804eb7db0484c278c2721c8673cacc7ba2cae90cc8a` using the same sorted path/NUL/binary-digest procedure recorded in M13.4 handoff. Documentation excluded. `npm test -- --reporter=dot`: PASS 254 tests in 36 files; `npm run typecheck`, `npm run lint`, `npm run build`, `git diff --check`, and `node --test tests/tooling/artifact-policy.test.cjs` (2/2): PASS. `EN66_ENABLE_QA=1 E2E_PRODUCTION=1 npx playwright test`: PASS 70, SKIP 4 timing-only, in desktop and mobile Chromium. Release-mode Next server checks PASS for eight 404 QA routes and public `/preview` and `/start` in desktop and mobile Chromium.

For each viewport, `EN66_ENABLE_QA=1 E2E_PRODUCTION=1 E2E_ESSENTIAL_ONLY=1 E2E_MOBILE_VIEWPORT=<width>x<height> npx playwright test tests/e2e/dream.spec.ts -g 'skip opening to complete' --project mobile-chrome`: 360×800, 375×667 and 390×844 PASS. 430×932 FAIL at farewell playback visibility: after `scrollIntoViewIfNeeded`, button bottom 932.296875 exceeds viewport bottom 932 CSS px. Trace and screenshot: `/var/folders/zq/zwtvcvr136z66grdhyld4z900000gn/T/en66-playwright/506da9dc-2dcc-4564-ae3c-aec3731e201f/`. The check was not relaxed. The 430 path did not finish; investigate fractional scroll geometry in M13.6 with presentation ownership. All four runs are emulations, not physical devices.

Focused development browser failures revealed two old assertions about unreachable optional content; updated expectations now assert the reachable energy/partner ordering and the selected priority callback. Focused retest PASS; those earlier runs remain FAIL. A focused screenshot-free 360×800 dev run also passed. Earlier Gemini component-only contact sheet is recorded in the M13.5A handoff; integrated scene captures were not visually inspected in this batch. WebKit (not installed), physical-device testing, human playtesting and subjective artwork acceptance NOT RUN. No full security audit claimed.

Unverified coverage: a browser journey where *every* encounter is skipped, repeated replay with new photos in the actual browser, complete full-optional paths on all four portrait sizes, and all possible avatar combinations in the browser. Unit/model tests cover routing independent of encounter choices, two replay photo resets, all 400 snapshot configurations, and artist nomination eligibility. The optional unanswered/skipped distinction is local session state; future persistence needs its own reviewed schema and consent decisions. No backend or deployment is implemented.
