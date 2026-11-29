# EN66: คืนนี้มีเรื่อง

Mobile-first interactive comedy adventure and reunion-preference research project for Engineering cohort 66. Phase 2 adds a local, in-memory registration, dressing room and fictional Guest Pass. Information entered is not persisted or sent to a backend.

Phase 1.1 adds a five-scene local cinematic opening with fictional submission, chat and branching narrative choices. Use the controls to advance, complete text, or skip a scene; the opening continues to the local registration flow.

Phase 1.2 plays passive story beats and chat automatically. Pause/resume, 1×/1.5×/2× speed, manual advance, and safe skipping are available; required actions and choices remain interactive. Text appears immediately and no playback progress is saved.

Continue from the opening boundary to the registration attachment. The approved eleven-major catalog is used; Lucky Draw terms are unconfirmed. Refreshing the page discards the in-memory registration and avatar.

The current Phase 3 draft continues from the Guest Pass into ten fictional scenes and an in-memory planning catalog. Use “ข้ามบทนำ ไปออกแบบงานเลย” on the title screen or “ข้ามบทนำ” during the opening to begin at registration. “ข้ามฉาก” remains a separate, gated scene-skip action. Theme and artist suggestions are explicitly labeled sample data and populate editable inputs; they are not real peer rankings. This is a partial implementation: specialized interactions, encounter depth, artwork integration and results contracts remain unfinished. Refresh clears all state; the replay control starts a fresh fictional story while keeping the current name, avatar and in-session planning answers; planning questions are not repeated.

The current provisional short path retains 18 essential planning prompts and keeps 11 additional prompts out of the main sequence; they are available in an explicit post-game preference editor without inventing answers. It also shows a fictional poster before the real-attendance question; the requested replay hub and preference editor remain unfinished. The local draft supports editing the previous answer in the current scene, a date-free planning board, an illustrated food plate, artist nomination ordering, six fictional zone visits independent of zone preferences, and reversible Energy Ticket selections. Its behavioral scores are provisional and are not psychological results. See the [mission checklist](docs/mission-checklist.md) for what remains incomplete.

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
