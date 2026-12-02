# EN66: คืนนี้มีเรื่อง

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
