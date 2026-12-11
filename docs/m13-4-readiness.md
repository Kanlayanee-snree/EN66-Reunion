# M13.4 pre-backend readiness

Baseline: `visual-polish`, `b4a0659`, extensive pre-existing modified and untracked work. The repository contains no M13.1–M13.3 completion reports; their completion is unverified. This is not backend or launch approval.

## Question coverage

The implemented catalog has 29 IDs: 18 essential on `/start` and 11 optional through the postgame preference editor. Scene numbers below are 1-based. “Preview” lists related test/visual routes, not proof that the entire production question flow is exercised there. The editor is subject to the indicated condition. `optional` here is the routing classification; only artists and suggestions carry the catalog’s `optional` flag.

| ID | Scene | Purpose / prompt | Type | Main classification | Condition | /start | Postgame edit | Related QA preview |
|---|---:|---|---|---|---|---|---|---|
| `period` | 1 | ช่วงไหนสะดวกที่สุดสำหรับคุณ? | single | essential | — | yes | yes | planning |
| `days` | 1 | คุณสะดวกวันไหน? | multi | essential | — | yes | yes | planning |
| `venue` | 2 | คุณชอบสถานที่แบบไหน? | single | essential | — | yes | yes | travel |
| `area` | 2 | พื้นที่ใดเดินทางสะดวกสำหรับคุณ? | single | essential | — | yes | yes | travel |
| `transport` | 2 | คุณอยากเดินทางแบบไหน? | single | optional | — | no | yes | travel |
| `transport_needs` | 2 | คุณต้องการอะไรเป็นพิเศษสำหรับการเดินทาง? | multi | essential | — | yes | yes | not mapped |
| `theme` | 3 | คุณอยากให้งานมีธีมแบบไหน? | text | essential | — | yes | yes | theme |
| `dress` | 3 | ถ้างานเกิดขึ้นจริง คุณอยากให้แต่งตัวแบบไหน? | single | essential | — | yes | yes | not mapped |
| `atmosphere` | 3 | คุณอยากได้บรรยากาศแบบไหน? | single | optional | — | no | yes | not mapped |
| `food` | 4 | คุณอยากให้มีอาหารแบบไหน? | multi | essential | — | yes | yes | food |
| `drinks` | 4 | คุณชอบเครื่องดื่มแบบไหน? | multi | essential | — | yes | yes | food |
| `catering` | 4 | คุณชอบรูปแบบอาหารแบบไหน? | single | essential | — | yes | yes | not mapped |
| `diet` | 4 | คุณมีความต้องการด้านอาหารหรือไม่? | multi | essential | — | yes | yes | not mapped |
| `zones` | 5 | คุณอยากแวะโซนไหน? | multi | essential | — | yes | yes | zone |
| `facilities` | 5 | สิ่งอำนวยความสะดวกใดสำคัญสำหรับคุณ? | multi | optional | — | no | yes | not mapped |
| `genres` | 6 | คุณชอบดนตรีแนวไหน? เลือกได้สูงสุด 3 | multi | essential | — | yes | yes | concert |
| `performance` | 6 | คุณชอบการแสดงแบบไหน? | single | essential | — | yes | yes | concert |
| `artists` | 6 | ศิลปินในฝันของคุณสูงสุด 3 ชื่อ เรียงลำดับด้วยเครื่องหมายจุลภาค (ไม่บังคับ ไม่ใช่การจอง) | text | optional | — | no | yes | concert |
| `energy` | 7 | คุณอยากใช้ตั๋วพลังงานสูงสุด 3 ใบกับกิจกรรมใด? | multi | optional | — | no | yes | concert |
| `partner` | 7 | คุณอยากร่วมกิจกรรมกับใคร? | single | optional | — | no | yes | not mapped |
| `budget_comfort` | 8 | งบบัตรที่คุณสบายใจ (บาท) | single | essential | — | yes | yes | treasurer |
| `budget_max` | 8 | งบบัตรสูงสุดที่คุณรับได้ (บาท) | single | essential | — | yes | yes | treasurer |
| `extras` | 8 | คุณยอมรับค่าใช้จ่ายแยกแบบใดได้? | multi | optional | — | no | yes | not mapped |
| `priorities` | 8 | คุณอยากรักษาสิ่งใดไว้สูงสุด 3 อย่าง? | multi | optional | — | no | yes | treasurer |
| `artist_premium` | 8 | สำหรับศิลปินในฝันที่คุณระบุไว้ คุณยินดีจ่ายเพิ่มตามสมมติฐานหรือไม่? | single | optional | artist nomination | no | yes, conditional | not mapped |
| `closing` | 9 | คุณอยากปิดท้ายแบบไหน? | multi | optional | — | no | yes | not mapped |
| `attendance` | 10 | ถ้ามีงานจริง คุณมีแนวโน้มจะเข้าร่วมหรือไม่? | single | essential | — | yes | yes | not mapped |
| `conditions` | 10 | อะไรมีผลต่อการตัดสินใจของคุณ? เลือกได้สูงสุด 3 | multi | essential | — | yes | yes | not mapped |
| `suggestions` | 10 | คุณมีข้อเสนอแนะเพิ่มเติมไหม? (ไม่บังคับ) | text | optional | — | no | yes | not mapped |

The PRD asserts 30 but its numbered historical outline contains only 18 broad questions and no enumerated 30-ID catalog; the maintained question catalog enumerates 29. Therefore a specific missing thirtieth ID cannot be established from available evidence. Do not invent one. Historical exclusions (e.g. organizing-interest question) require product reconciliation.

`nextQuestion` deliberately filters to essential IDs, making all 11 optional answers absent rather than votes; this matches the provisional catalog continuation but remains a product decision. In scene 7, both energy and partner are optional, so after any encounter gate clears there is no pending main question and `canAutoContinue` advances. Energy Ticket planning is available via the editor; the main encounter is a separate fictional action. A proposed, unimplemented flow is to offer contextual, skippable optional choices at transport, entrance, exploration, concert, energy, budget and farewell, with artist premium only after nomination; retain all 18 essentials and request product approval before changing placement or scoring.

## Session, semantics and privacy

Phase 2 now transfers a validated in-memory `PlayerSession` containing registration to DreamGame; the Guest Pass sees only name and major, and the result exporter remains independently allowlisted. No persistence is introduced. `startReplay` copies planning and creates fresh fictional state. The existing session collection intentionally retains historical photos and run achievements; this differs from an instruction to reset run-specific photos: there is no per-run photo store, so historical collection retention should be resolved before changing behavior.

Names are limited to 80 Unicode code points after trimming and reject controls and directional/zero-width abuse while allowing ordinary Thai, emoji and joiners. `planningSnapshot` distinguishes no-preference, uncertainty, declined, none, and explicit empty optional answers; unanswered values remain absent. `unsure` budget is labeled both uncertain and unwilling to answer in the UI, so the snapshot preserves that ambiguity rather than guessing. Actual skipped optional prompts in the main route are not persisted as a skip record. Budget error already describes the lower-bound rule and unsure option. `team_activity`/`paper_bridge` and `quiet_break`/`quiet_corner` have identical fictional-action conditions; intent is ambiguous, no rewards changed.

## Release and future architecture

Eight internal routes are protected by server-side Next proxy unless `EN66_ENABLE_QA=1` is set in the running server. `/preview` is the real homepage opening and remains public. This requires a Next server that executes proxy; static file hosting or a CDN bypassing it is not supported without an equivalent origin/edge deny rule. QA flag must never be enabled on a public release. No CSP or security headers were added without verified production deployment requirements; configure and validate CSP, TLS, caching, frame and referrer policies at the eventual hosting boundary.

Proposed backend design only: separate registration/consent from survey/gameplay under strict access controls. Use distinct opaque respondent ID, run ID, submission ID and independently generated encounter seed. A seed and four-digit suffix are neither identity nor authentication. Proposed `survey.v1` payload: `{catalogVersion, submissionId, respondentRef, answers: [{questionId, state, value?}]}` with state distinguishing unanswered, skipped, uncertain, declined, no-preference, none and selected; typed values depend on catalog question type. Identity/registration data is a separately controlled record; linked records are pseudonymous, not anonymous. Stable submission ID and an idempotency key must support retries with server-side uniqueness and conflict detection. This is a proposal, not implemented.

M14 decisions: identity and authorization, duplicate/revision policy and idempotency lifetime, consent and withdrawal, collection/retention/deletion of ID suffix, free-text moderation, least-privilege access and deployment controls. No backend, identity, persistence or submission is authorized here.

## Verification

See handoff for actual results and limitations. No physical device, subjective approval or human playtest is claimed.

Focused verification on the final production build: release server with `EN66_ENABLE_QA` unset returned 404 for all eight QA routes and 200 for `/preview` and `/start` in 390×844 and 1440×900 Chromium. With QA enabled, the route spec is included in the consolidated suite. Registration at 360×800, 375×667, 390×844 and 430×932 had no document horizontal overflow and its enabled primary action could be scrolled into view. These are emulated viewport checks, not full-game visual, keyboard, touch-target or physical-device certification. Mobile WebKit is not installed in the local Playwright browser cache; NOT RUN.

Final verification: unit 239/239, typecheck, lint, production build, diff check and artifact-policy 2/2 PASS; QA-enabled production Chromium 70 PASS / 4 SKIP. Release-route browser checks PASS as stated above. Detailed commands, fingerprint and the interrupted pre-final run are recorded in `handoff.md`. Full four-viewport gameplay, WebKit, physical devices, human playtesting and complete security review remain NOT RUN.
