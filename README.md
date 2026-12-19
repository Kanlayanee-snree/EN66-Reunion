# EN66: คืนนี้มีเรื่อง

## เดโมสำหรับเพื่อน (ไม่ใช้ฐานข้อมูล)

รัน `npm run demo` เพื่อสร้าง production build แยกใน `.next-demo` และเปิดเฉพาะ `127.0.0.1:3116` (หากพอร์ตไม่ว่าง จะเลือก 3117–3120 และแจ้งพอร์ตจริง) ใช้ชื่อสมมติเท่านั้น ข้อมูลเกมอยู่ในหน่วยความจำของแท็บและหายเมื่อรีเฟรช ไม่มี Lucky Draw หรือการเก็บเลขนักศึกษา เส้นทาง API, ผู้จัดงาน, หน้า privacy แบบเชื่อมต่อ และ QA ถูกปิดในโหมดนี้ ตัวอย่างสถิติในเกมเป็นข้อมูลสมมติ ดู [ขั้นตอน Tunnel สำหรับเจ้าของ](docs/supabase-vercel-runbook-th.md#เดโมผ่าน-cloudflare-tunnel-ทำภายหลังด้วยตัวเอง) ก่อนเปิดให้เพื่อนใช้ ห้ามใช้เดโมเป็นหลักฐานว่าพร้อมเปิดรับข้อมูลจริง

โหมดนี้แยกจากการตั้งค่า Supabase และไม่ต้องมี `DATABASE_URL` หรือ credential ใด ๆ ระบบไม่เปิด tunnel ให้เอง โปรดดู [handoff](docs/handoff.md) สำหรับสถานะการตรวจล่าสุด

Mobile-first interactive comedy adventure and reunion-preference research project for Engineering cohort 66. Phase 2 adds a local, in-memory registration, dressing room and fictional Guest Pass. Information entered is not persisted or sent to a backend.

Phase 1.1 adds a five-scene local cinematic opening with fictional submission, chat and branching narrative choices. Use the controls to advance, complete text, or skip a scene; the opening continues to the local registration flow.

Phase 1.2 plays passive story beats and chat automatically. Pause/resume, 1×/1.5×/2× speed, manual advance, and safe skipping are available; required actions and choices remain interactive. Text appears immediately and no playback progress is saved.

Continue from the opening boundary to the registration attachment. The approved eleven-major catalog is used; Lucky Draw terms are unconfirmed. Refreshing the page discards the in-memory registration and avatar.

The current Phase 3 draft continues from the Guest Pass into ten fictional scenes and an in-memory planning catalog. Use “ข้ามบทนำ ไปออกแบบงานเลย” on the title screen or “ข้ามบทนำ” during the opening to begin at registration. “ข้ามฉาก” remains a separate, gated scene-skip action. Theme and artist suggestions are explicitly labeled sample data and populate editable inputs; they are not real peer rankings. This is a partial implementation: specialized interactions, encounter depth, artwork integration and results contracts remain unfinished. Refresh clears all state; the replay control starts a fresh fictional story while keeping the current name, avatar and in-session planning answers; planning questions are not repeated.

The current provisional short path retains 18 essential planning prompts and keeps 11 additional prompts out of the main sequence; they are available in an explicit post-game preference editor without inventing answers. It also shows a fictional poster before the real-attendance question; the requested replay hub and preference editor remain unfinished. After the trial story, the in-memory hub offers a provisional persona preview, Memory Book, avatar adjustment, free exploration, preference editing, and replay. Completed memories, the current avatar, free-roam visits, and edited preferences survive replay in the same session but disappear on refresh. The full narrative, artwork, and results remain incomplete.

The local draft supports editing the previous answer in the current scene, a date-free planning board, an illustrated food plate, artist nomination ordering, six fictional zone visits independent of zone preferences, and reversible Energy Ticket selections. Its behavioral scores are provisional and are not psychological results. See the [mission checklist](docs/mission-checklist.md) for what remains incomplete.

## Start

```sh
npm install
npm run dev
```

Open http://localhost:3000.

## Checks

```sh
npm test
npm run typecheck
npm run lint
npm run build
npm run test:e2e
```

Playwright needs its browser binary installed separately when absent: `npx playwright install chromium`.

See [product requirements](docs/product-requirements.md), [game design](docs/game-design.md), [architecture](docs/architecture.md), [art direction](docs/art-direction.md), [backlog](docs/backlog.md), and [handoff](docs/handoff.md).

The local post-game menu includes an in-memory Memory Book, provisional Personality Card, avatar editing and separate Free Roam. Six fictional zone friends have action-dependent text callbacks; the illustrated cast, complete scene compositions and final results remain work in progress. Refresh clears the session.

Results update (2026-12-01): the Personality Card now explains fictional actions behind its deterministic result, with no planning answers used for scoring. The Memory Book includes a Night Recap and per-run memories. The private poster has a separate share preview containing only the avatar and fictional persona; players can capture that preview manually. No automatic export or upload is implemented. The results and persona mapping require human review.

Update (2026-12-02): the share view now downloads privacy-limited local PNG cards and posters. The hub also offers optional fictional friend connections and random encounters; their achievements remain in the current session and never alter saved planning preferences. Refresh clears all session information. No external upload is used.

Personality update (2026-12-02): twelve approved fictional personas use recorded fictional actions, with explicit romance opt-in, a diversity-gated wildcard and deterministic ties. Completed-run persona discoveries appear in the session Memory Book. The card, collection and local privacy-limited PNG exports reuse the same local mascot sheet and customized bear. Refresh clears discoveries; human playtesting and visual acceptance remain outstanding.

### Local player API and private organizer preview

Synthetic local persistence and the organizer area now use the Next server and PostgreSQL. Copy placeholder settings from `.env.example`; never point tests/previews at real participant data. The current local allowlist is `127.0.0.1:55489/en66_m162_test`. Start the existing production build with `EN66_LOCAL_PERSISTENCE=1`, `EN66_LOCAL_ORIGIN=http://127.0.0.1:3195` and its test `DATABASE_URL`, then `npm run start -- --hostname 127.0.0.1 --port 3195`. `/organizer` requires a separately bootstrapped organizer; player cookies grant no organizer access. The bootstrap script reads the synthetic passphrase from stdin, requires a `synthetic-*` username and explicit role, and refuses duplicate accounts.

See [master implementation and operations](docs/master-release-readiness.md) for API permissions, frozen public statistics, retention, safe backup/restore, environment and Thai deployment instructions. Production collection remains disabled; the privacy notice is a draft. Verification status and exact continuation point are in [handoff](docs/handoff.md).


### M19.2 privacy update

Ordinary display names stay in page memory; refresh resumes as “คุณ”. Voluntary Lucky Draw identity is held separately and can be withdrawn at `/privacy`; planning answers and replay survive withdrawal. Organizer Planning Analytics exposes safe aggregate tables/CSV only, with a restricted category-review tool and separate Lucky Draw Management. Survey row browsing/export is removed at the API level. Retention atomically preserves an immutable privacy-filtered aggregate snapshot before deleting pseudonymous records.

Production remains disabled and now additionally requires the approved `EN66_DATA_POLICY_VERSION=m19.2`; see [current data inventory, API contracts, evidence and deployment gates](docs/master-release-readiness.md) and [Thai notice draft](docs/privacy-notice-draft.md). Migrations010–012 were verified only on new synthetic databases; do not run the new schema against an old database or migrate a non-test database without authorization. Existing original databases and artwork are preserved.


Supabase PostgreSQL synthetic staging (Prisma6, existing Next.js backend): see [Thai Supabase→Vercel runbook](docs/supabase-vercel-runbook-th.md) and [.env.supabase.example](.env.supabase.example). Local PostgreSQL17/16 compatibility is verified; managed Supabase/Vercel and public production readiness are not. Production collection remains disabled for this provider; no Supabase client Auth/Data API integration is used.
