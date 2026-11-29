# Architecture

## Scene-driven continuation

`FoodPlate` renders locally stored illustrated category sprites in stable positions on a CSS plate, with keyboard-accessible add/remove buttons bound to the existing food draft. `ExplorationMap` renders a fictional floor plan and six zone-specific backgrounds; it receives visit history and explicit preferences separately and invokes the existing `visitZone` and `chooseZoneAction` model functions. It does not add question IDs or persist state. `DreamGame` changes the environment for an active zone and restores the map on return; scene and question changes reset scroll, while zone navigation brings the zone or map into view within the available scroll range. Existing pacing, eligibility, answers and scoring remain owned by their prior modules. These changes do not add network transmission or storage.

`PlanningBoard` presents the existing period and day options on a date-free desk board. `EnergyTickets` renders three reusable slots and activity stations against the existing energy draft; removing a slot and choosing another station updates the same answer, while rest is exclusive and uses no slot. No new planning questions or separate counters are stored.

## Phase-0 shape

Next.js App Router + TypeScript + Tailwind CSS, organized as a modular monolith:

- `src/app`: routes and global UI shell
- `src/features/story`: content, survey rules, navigation, future scoring
- `src/features/avatar`: reusable avatar configuration
- `src/components`: reusable presentational UI and marked placeholder assets
- `tests/e2e`: browser behavior

Only dependencies required now are installed. Motion, Zustand, Zod, Supabase/PostgreSQL, SVG/Canvas avatar rendering, and Recharts are planned—not installed or used yet.

## Phase 1 opening

Phase 1.1 adds `cinematic.ts`, a typed scene/beat model with gated actions, choice responses and a bounded scene skip. `opening-game.tsx` renders in-memory state, grapheme-safe Thai reveals and CSS scene composition. The original Phase 1 content remains in place for reference. No choice is persisted.

Phase 1.2 policy: render passive beats immediately and schedule a length-aware advance through `pacing.ts`; pause preserves remaining time, speed scales it, and timers are cancelled on transitions/unmount. Actions, choices and end beats do not auto-advance. Both scene and chat skipping stop at gates. The chat panel derives ordered history from the current story position; it follows the latest message only while the reader is near the bottom. This policy can be reused by future chapters without storage.

Phase 2: `registration/registration.ts` owns validation and pass-safe identity projection; `registration/phase2.tsx` keeps the draft and avatar in component memory only. `avatar/config.ts` defines independent choices, while `avatar-renderer.tsx` composes the local bear body with outfit, expression and accessory SVG layers and is reused on the pass. No form action, backend, browser storage, or analytics is used. Configuration is intended for future gameplay, personality cards, posters, mini-games and projector mode; none is implemented here. Outfit state is separate from survey responses. The Phase 2 dialogue uses the same length-aware delay function, but its pause currently restarts the current line's delay on resume.

Phase 3 draft: `story/dream.ts` owns typed question definitions, eligibility, answer validation, seeded encounter selection, and separate planning, personality and story maps. `dream-game.tsx` renders the local sequence and receives only the registered display name and avatar, never ID digits. The user can reset the dream state while retaining name/avatar; refresh clears the entire prototype. Result derivation is a preliminary data contract only. Scene introductions use the shared autoplay controller with pause, resume, speed and manual advance; questions and encounters remain gated. Specialized interactions are not yet implemented.

`src/features/story/opening.ts` holds scene content and pure bounded progression; `opening-game.tsx` renders local in-memory state, with styles isolated to the opening. The existing `/preview` route hosts the sequence. Character PNGs are independent of the room background. No storage, external service, or identity collection is involved. Current scene-to-pose mapping is presentation logic and can later move into scene definitions as the narrative grows.

## Future safeguards (not implemented)

Personal identity data must be separated from pseudonymous survey analytics. Add authentication, authorization, RLS, server-side validation, a retention/deletion policy, and duplicate-response prevention before collecting information. Private Mystery Pass codes and personal data must never appear on share cards. Connection missions should be asynchronous, not permanent WebSocket connections. The 800-concurrent-user target is unverified until load tested.

Deployment is planned for a private GitHub repository, Vercel Hobby where eligible, and Supabase Free; no resource was created in Phase 0.
# Phase 3 completion update

`src/features/story/dream.ts` owns questions, local sample suggestions, separate planning/story/personality state, deterministic encounters and a preliminary future-result shape. `PopularityRanking` distinguishes sample items from a future respondent-count source; no respondent source is connected. `dream-game.tsx` renders selectable suggestions into editable text inputs. No backend, persistence or aggregate computation is implemented. The future-result shape and scene interactions are partial and must be expanded before calling Phase 3 complete.

The opening header has separate scene-skip and full-opening navigation. The latter cancels the pacer and any fictional upload timer before navigating to `/start`, which mounts registration directly; normal component cleanup cancels remaining effects.

The current provisional `scoreBehavior` derives eight signals only from fictional story moments and selected Energy Ticket activities. It does not read registration, financial, dietary, travel, or attendance fields. Fixed dimension order resolves ties; scores are derived rather than maintained as a second mutable counter. A provisional association maps the leading dimension to one of the six approved persona names; this mapping still needs user acceptance, and the food-related persona is never based on financial capacity. `visitZone` records fictional exploration separately and idempotently; the normalized preference answer is still collected once. Future result/aggregate types are only local contracts and produce no respondent counts or network traffic.

Future aggregate denominators must count eligible consenting respondents with a valid answer to the specific question, not all visits or all selected options. Each respondent can contribute at most once per option. Ranked nomination scores require a separately approved weighting rule; no weighting or real ranking is calculated here. Public-facing contracts must exclude the Lucky Draw suffix and unnecessary registration identifiers. The Dream Party Poster transition belongs before the real-attendance reveal; the full poster and board remain later-phase work.

`planningSnapshot` is a local-only typed projection of known planning question IDs. It distinguishes single, multiple, ranked, free-text, budget-band, explicit uncertainty and skipped values; it does not include registration or unknown IDs. It neither aggregates nor transmits answers. Free text is still untrusted and may contain personal information, so it requires privacy review and an approved policy before any future sharing.


## Master mission continuation, 2026-11-29

`sceneClock` maps the scene index to fictional time, independent of real elapsed time, zone visits, or answer editing. `questionImportance` and `nextQuestion` classify the existing catalog and omit explicitly skipped optional prompts from the active run without creating an answer. Skip IDs are ephemeral UI state. Replay now makes an independent copy of the existing planning response, resets fictional story state, increments its encounter seed, and suppresses question and editing controls; there is still no session collection or edit-preferences model. `deriveEnding` derives four provisional farewell variations from selected fictional zone actions, with a documented fixed priority and quiet fallback; financial and attendance fields are not inputs. `DreamPoster` receives only name, avatar configuration, and the fictional theme, and appears before the real-attendance question. No export or persistence is implemented.

## Optional preferences and explicit editing

`nextQuestion` now selects essential questions only. Unanswered optional questions remain absent from `planning`, so skipping them cannot become an invented vote. `PreferenceEditor` offers the catalog after the adventure; `updatePlanningAnswer` validates a candidate against the authoritative model before replacing an answer. Invalid budget combinations are rejected without discarding either band. A changed artist list clears the dependent artist-premium answer with a prior explanation. The editor changes only planning data, not story history, and replay continues to bypass planning prompts. This does not provide persistent storage or a complete post-game hub.
