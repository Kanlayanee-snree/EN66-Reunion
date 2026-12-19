# Overnight mission checklist

Current deployment checkpoint: owner-verified December13 Supabase synthetic database setup below. Older setup blockers/actions are historical; latest code publication and Vercel application staging remain pending.

## Immersive visual redesign update — 2026-12-02 (`visual-polish` over `6b388a4`)

- **Phase B (Unified UI & Guest Pass):** `COMPLETE` — scoped post-homepage typography/tokens, opening chat bubbles, gold-foil collectible Guest Pass with crest & filigree.
- **Phase C (Scene composition & layer separation):** `COMPLETE` — crisp sentence reveal, borderless atmospheric narration scrim, side-by-side `.scene-cast` floor alignment, contextual dialogue bubbles, full-bleed background without dark void.
- **Phase D (Bear poses, NPCs & foregrounds):** `COMPLETE` (with documented limitation: `ForegroundOcclusion` uses `xMidYMid slice` ambient star/bokeh framing rather than extracted foreground furniture cutouts from flattened PNGs) — 9 non-stand articulated `BearPose` states + 12 storybook `NpcSprite` illustrations.
- **Phase E (Ten distinct reactive scenes):** `COMPLETE` — scene-specific illustrated `WorldReactiveProps` (bedroom calendar, journey vehicle/venue, live theme stage lighting wash, dining dishes & drinks, zone scenes, genre concert beams, energy ticket stubs, treasurer calculator/receipt, farewell Polaroid thumbnails, dawn poster epilogue).
- **Phase F (Mini-stories & Thai copy):** `COMPLETE` — fixed `entranceCallback` double-text bug, enriched encounter setup bubbles, trimmed repetitive `"สมมติ"` in casual friend lines while preserving disclosures.
- **Phase G (Consolidated verification):** `PASS` — 171/171 unit tests, `typecheck`, `lint` (0 errors/0 warnings), `build`, `git diff --check`, and 36/38 production Chromium E2E (2 `E2E_MEASURE` skipped). Human playtesting & subjective visual acceptance remain pending.

Current scope is local Phase 2.1 and Phase 3; no backend or persistence. This is a continuation checklist, not evidence of completed acceptance. See `handoff.md` for earlier work and tests.

| Area | Current evidence and dependency | Status / remaining work |
| --- | --- | --- |
| Opening skip | Title and `/preview` skip exist; timer cleanup covered by existing browser tests | Existing behavior; regression required |
| Registration and avatar | Eleven majors and 400 programmatic avatar combinations exist. Experimental base-image arm occlusion inspected on five desktop outfits. | Garment tailoring and visual acceptance outstanding |
| Language and typography | Thai prompts partially updated; system fallback font | Full audit and licensed local font outstanding |
| Theme and artist | Editable, explicitly sample suggestions and conditional artist question | Whitespace and duplicates validated; keyboard-operable artist reordering added; browser verification outstanding |
| Specialized interactions | The food plate now uses five local illustrated food sprites. An illustrated venue floor plan opens six separate zone environments while keeping visits separate from preferences. The date-free day board, reversible Energy Tickets, venue styles, travel, artist ordering and three priority slots remain. | Four focused production paths passed, including all six zone backgrounds and preference isolation. Food hit-target, keyboard, reduced-motion and scene-scroll checks passed in four focused production paths. Deeper zone activities, concert, budget simulation and scene-specific layouts remain incomplete. |
| Narrative and encounters | Ten introductions, 21 minimal encounters, question lead-ins, question-specific replies and short encounter reactions. Entrance and ticket choices select contextual follow-ups. Visited zones offer editable fictional actions, each with a distinct response; the chosen action appears in the farewell and recap. | Model tests and four focused production browser paths pass, including the zone-specific quiet reply. Full scene transitions, richer relationship branches and callbacks remain incomplete. |
| Personality and results | Provisional eight-dimension pure score uses story moments, zone actions and Energy Ticket selections only; ties follow fixed order. Six approved names have provisional associations. Fictional relationship kind and greeting are derived without real identities. Six achievement eligibility flags are derived idempotently. | User acceptance of persona mapping, deeper relationship progression, a complete achievement catalog and aggregation semantics remain outstanding. |
| Cinematic environments | Existing backgrounds and bear renderer; opening and final bedroom use the approved empty bedroom. Original local exploration, entrance, cooperative activity, Treasurer and farewell backgrounds have been integrated and checked in focused production paths. | Clear-floor variants improve several party scenes. Ten-scene desktop and mobile contact sheets still show repeated panels and floating bear placement in other scenes; scene-specific integration, poses and coherent NPCs remain outstanding. The bedroom is reused at the beginning and end, so ten distinct source environments are not delivered. |
| Privacy | In-memory state; existing E2E checks storage and requests | Repeat checks on changed paths; no comprehensive security audit |
| Final QA | Timed no-scene-skip opening reached the ending on mobile and desktop; scene completion now auto-continues with pause/resume and optional manual advance. Focused mobile auto-continuation test passed. | The current consolidated suite passed 28 Chromium tests with two separate timing-only cases skipped, including timed complete paths on both viewports. Deeper branches, comprehensive keyboard/screen-reader review, interaction-state visual inspection and human review remain outstanding. |

Next: deepen the concert, budget and narrative mechanics and replace the repeated shared layout with scene-specific compositions; finish avatar fit, environmental placement and NPC artwork. The farewell callback and current-scene answer editing were exercised in Chromium; reopening a comfortable budget clears the maximum and reopening artist nominations clears dependent artist premium. The score rules are provisional keyword-based defaults, not approved persona definitions or psychological claims. Do not mark Phase 3 complete while any objective item remains open.

## Master mission checkpoint

- Implemented locally: provisional 18 essential / 11 skippable prompts; scene-derived fictional clock; skippable encounters; four derived farewell variations; basic privacy-limited poster; replay that preserves an independent copy of planning data and skips its prompts.
- Incomplete: optional prompts still each require a skip; no post-game preference editor, session collection, Memory Book, avatar recustomization, free roam, replay mini-games or complete personality card. Scene-specific compositions, coherent recurring NPC art, richer branching, garment fit, deeper concert and Treasurer scenes, and broader visual accessibility review remain open. No human playtesting has occurred.
- Next: implement session-level collection and explicit preference editing before expanding replay encounters. Record the final verification result in the handoff.

Current consolidated verification: 77 unit tests, typecheck, lint, build and 28 production Chromium tests passed; two separate timing-only tests were skipped. Poster bounds and representative skip/replay paths passed, but complete mission acceptance remains open.

## Continuation: preference access

- PASS (focused): optional prompts no longer interrupt the main path; the post-game editor validates explicit changes and retains unanswered optional answers as absent. Two focused production Chromium paths exercised editing and replay; consolidated verification passed 80 unit tests, typecheck, lint, build, and 28 production Chromium tests, with two optional timing-only tests skipped.
- Incomplete: visual scene redesign, richer concert and Treasurer gameplay, character fit and NPCs, full endings/results, collection, free roam and the post-game hub remain open. The existing editor does not establish human completion time or visual acceptance.

## Local-baseline continuation

- The concert now has a stage-focused composition and reduced-motion-aware light reveal; the Treasurer budget uses a receipt and decorative calculator. Both retain original answer semantics. The floating bear was hidden in these two scenes rather than redrawn. This is partial art direction, not completion of the remaining scene-specific work.
- Seven provisional farewell variants now cover photo, snack, teamwork, dance, song, an optional imagined connection, and a quiet fallback. Tests exercise deterministic tie order and exclusion of budget and attendance. The complete encounter catalog, NPC identities, results, Memory Book, free roam, avatar recustomization and hub remain open.

## Hub continuation in progress

- Added a session-only Memory Book of completed fictional runs, a basic derived persona preview, a hub, avatar recustomization, and Free Roam through the existing six-zone map. Free Roam has a separate empty planning state and hides preference-voting controls. Completed memories and edited preferences survive in-session replay; refresh clears everything. Free-roam visits now remain in their separate in-memory state across replay.
- The concert interaction is now a separate board with one stage artwork instead of an embedded duplicate. This does not complete the cinematic redesign or add a fictional performer. Party Glam renderer instances now have unique gradient IDs; final garment fit is not approved.
- Still open: coherent recurring NPCs, richer relationships, full endings/persona and achievement catalog, layered character placement, a more immersive hub and scene layouts, mini-games and subjective visual/gameplay review. A consolidated production regression is running.

Current hub regression: 88 unit tests, typecheck, lint, build and 28 production Chromium tests passed; two optional timing-only cases skipped. A focused two-viewport rerun also passed after checking Memory Book, Free Roam, replay, avatar selection and saved preference isolation. The Memory Book displays separate Free Roam actions and keeps them through replay. This does not complete the overall mission; prioritize scene-specific storytelling, coherent NPCs and garment fit next.

Latest narrative slice: fictional photography friend พิม has distinct concert and farewell callbacks for photo versus preview, with no callback for visiting alone. This adds one character thread, not the required complete cast. Latest consolidated verification passed 89 unit tests, typecheck, lint, build and 28 production Chromium tests (two optional timing-only cases skipped). The main scene architecture, wider cast, deeper endings, remaining achievements and mini-games remain open.

Additional callback slice: ข้าว (Food Zone) and โน้ต (Karaoke) have distinct active/quiet concert and farewell reactions. The normal mobile path verified listening quietly without a Photobooth action; the latest full regression passed 90 unit tests, typecheck, lint, build and 28 Chromium checks, with two optional timing-only cases skipped. These are text-only fictional identities and do not complete the visual cast or relationship model.

Concert art update: the intro uses the original empty stage and the next beat shows a separate generated variant with a fictional emcee integrated into the venue. Focused mobile and desktop browser checks passed and both compositions were inspected. The character is flattened and the remaining dialogue/interaction layout and complete concert experience are still open; user acceptance is pending.

Latest emcee build: 90 unit tests, typecheck, lint, build and 28 production Chromium checks passed; two optional timing-only cases skipped. Fresh contact sheets confirm remaining scene repetition and floating characters.

Treasurer art update: the new separate scene variant places a fictional Treasurer behind the desk; the previous asset is retained. Both focused browser paths passed and both crops were inspected. This adds character context but does not complete the Treasurer gameplay or independent character reactions.

## Menu and fictional-friend continuation, 2026-11-29

- Partial: the post-game hub now has illustrated menu cards using existing artwork; the separate provisional Personality Card shows derived traits and fictional moments. Memory Book records six fictional friends with statuses derived from each completed run. Six additional achievements reflect actual zone actions, including quiet alternatives.
- Partial: six friends have action-dependent concert and farewell text, but there are no independent animated NPC sprites, full romance or cooperative routes, complete ending catalog, or scene-specific cinematic architecture. A generated photographer sprite was rejected for its halo; clean transparent consistent character layers remain needed. Garment fit, mini-games and user acceptance remain open.
- The existing energy-ticket achievement flags still reflect optional preference state rather than a separate replay-only gameplay ledger. Do not treat the present result or achievement system as complete.
- Consolidated regression: 96 unit tests, typecheck, lint, production build and 28 production Chromium checks passed; two optional timing-only cases skipped. Fresh contact sheets confirm the unresolved shared-panel and floating-character defects. The automated recordings exist; only representative frames were inspected.

## Scene and isolation continuation, 2026-11-30

- Fixed: team and quiet achievements use fictional Game Zone and Chill Zone actions, not optional Energy planning answers. A replay starts with neither achievement and previous run snapshots remain intact. Scene-six encounters no longer require the optional Energy answer; their team/quiet context derives from fictional zone actions.
- Partial: `SceneStage` separates actor/environment from the interaction surface for entrance and dining only. First mobile and desktop captures were reviewed; a dining placement over the foreground table was adjusted. The shared dialogue panel persists, the remaining scenes have not been migrated, and visual acceptance is pending.
- Still open: scene-specific narrative and interactions across all scenes, natural garment fit and occlusion, consistent transparent NPC assets, expanded relationship and romance routes, complete results/endings and optional mini-games. The previously documented image-generation halo limitation remains; no new failed variants were integrated.
- Verification: 99 unit tests, typecheck, lint, build and 28 production Chromium checks passed; two optional timing-only checks skipped. Fresh desktop/mobile contact sheets were inspected. The fixed desktop dining actor is on the floor; full scene and visual acceptance remain open.

## Scene-stage migration continuation, 2026-11-30

- Partial: all ten scenes select an explicit stage composition, and introductory narration is now rendered within the stage while choices use the existing interaction surface. Scenes with unsuitable or flattened character art omit the additional standing bear. This removes the universal aside dependency but does not resolve repetitive captions, foreground occlusion, natural garment fit, or complete scene-specific interactions.
- Partial: a fictional friend selected by in-run zone interaction can refer to that interaction during the mission, with shared and quiet alternatives; replay clears the context. Complete relationship progression, romance, cooperative gameplay, endings and optional mini-games remain open.
- A focused desktop concert run failed because the interaction surface covered the stage. A dedicated desktop concert stage area was restored; the consolidated production browser suite must verify the fix. Visual acceptance and human playtesting remain outstanding.
- Final verification: 102 unit tests, typecheck, lint, build and 28 production Chromium checks passed; two optional timing-only checks skipped. A desktop dining overlap was reproduced by a new bounding-box assertion and corrected. The final mobile and desktop contact sheets were inspected and still show repetitive caption treatment and incomplete character integration.

## Gameplay continuation, 2026-11-30

- Narrative PARTIAL: scene-six choices now yield a collaborative or quiet-support mission memory in the farewell and per-run Memory Book. The six friends have contextual callbacks, but complete relationships, optional romance and cooperative gameplay remain unfinished.
- Results/replay PARTIAL: replay can explore the fictional zone map without the preference-voting controls or writes to the original response. A focused production desktop path selected Food Zone on replay, observed ข้าว's mission callback and a different ending, and verified the prior preferences. Full personality and results remain provisional.
- Mini-games NOT IMPLEMENTED: higher-priority narrative/results work remains incomplete. Visual polish remains incomplete; no new NPC artwork was generated.
- Consolidated regression: 104 unit tests, typecheck, lint, build and 28 production Chromium checks passed; two optional timing-only checks skipped. Fresh mobile/desktop exploration screenshots show duplicate artwork and incomplete character grounding. Human playtesting remains NOT RUN.

## Narrative continuation, 2026-11-30

- Partial: interacted fictional friends can be selected for an explicit friendship, light romance or quiet follow-up, or skipped. The first two routes lead to different optional missions and endings; quiet/skip retain the regular seeded encounter. Relationship state resets on replay and when its source action is edited; it ignores planning constraints.
- Still incomplete: the complete contextual encounter and choice-consequence catalog, deeper multi-step character development and broader narrative rewrite. No user playtesting has been performed. Final automated verification is in progress.
- Final narrative continuation checks: 111 unit tests, typecheck, lint, build, and four production Chromium normal/skip paths passed; two autoplay paths were skipped in this targeted final run. Friendship, romance, friend selection, replay reset, route collection and planning isolation are covered, but the full encounter and narrative requirements remain incomplete.

## Contextual narrative continuation, 2026-11-30

- Partial: all current encounter choices have distinct immediate replies. Some earlier encounter decisions select related later encounters, and all six fictional friends have a possible concert follow-up that can be acknowledged by an explicitly selected mission. A changed source action clears dependent concert and mission records.
- The full approved narrative milestone is not complete: many catalog decisions still do not produce individually authored downstream branches, and full relationship/ending coverage across every route has not been proven. No human playtesting was performed. Consolidated checks are running.
- Final checks: 129 unit tests, typecheck, lint, build, and 28 full production Chromium checks passed; two optional timing-only checks skipped. The implemented branches pass, but downstream consequences and complete character arcs remain partial.

## Bounded narrative acceptance, 2026-12-01

- Implemented for verification: six fictional friend arcs, choice-specific immediate replies and authored next-beat continuations for the current catalog, event-ID disambiguation, optional relationship/mission routes, session arc snapshots, dependent-state invalidation and narrative-aware reading time.
- Focused checks cover each friend, quiet/friendship/romance/skip, catalog consequence coverage, explicit mission eligibility, seed variation, replay reset, planning isolation and session retention. Full production Chromium regression is running. Human playtesting and subjective narrative acceptance remain outstanding.

## Narrative acceptance verification, 2026-12-01

- Ready for human narrative playtesting: six bounded fictional friend arcs, 26 catalog entries with authored immediate and next-beat consequences, explicit relationship routes, optional mission/independent alternatives, per-run arc collection, seeded replay and edit invalidation. Four skippable opportunities reconcile the prior approximate 4–7 total and 2–4 optional targets.
- Final automated verification: 149 unit tests, typecheck, lint, build and 28 full production Chromium checks passed; two optional timing-only checks skipped. Human playtesting and subjective Thai narrative acceptance are NOT RUN. Other visual and post-game milestones remain outside this acceptance.

## Personality and results continuation, 2026-12-01

- Implemented: fictional-action-only scoring and evidence, deterministic six-persona mapping and tie order, food-first and quiet secret endings, a current-run Night Recap, and a privacy-limited avatar/persona share preview. The private poster, completed-run Memory Book and replay state are reused. No planning input is scored.
- Partial: the visual results remain built from existing assets; share preview supports manual screen capture, not automatic image download. Existing persona mappings are design heuristics pending user acceptance. Subjective visual acceptance and human playtesting remain outstanding. Final production browser regression and screenshot inspection are tracked in the handoff.
- Final checks: 154 unit tests, typecheck, lint, production build and 28 production Chromium tests passed; two timing-only tests skipped. Mobile and desktop results screenshots were inspected. See handoff for the command, evidence and limits.

## Local results export and optional activities, 2026-12-02

- Implemented: privacy-limited local PNG downloads for both result types; optional fictional Connection and Random Encounter activities with deterministic variation, action feedback and idempotent session achievements. They do not mutate planning or previous runs.
- Pending decision: the documented requirements name six initial personas. The referenced twelve-persona proposal was not found in the available EN66 materials; additional categories and associations require the source proposal and user approval.
- Verification and visual evidence are recorded in the latest handoff. Human playtesting and final visual acceptance remain outstanding.

## Twelve personas and visual review, 2026-12-02

- Implemented: approved twelve persona IDs and names, explicit fictional-action scoring, opt-in-only romance, diversity-gated wildcard, deterministic ties, evidence-backed primary and up to two secondary personas, deduplicated completed-run collection, local mascot artwork and privacy-limited PNG support. The previous six-persona restriction is superseded. Model reachability includes seeded encounter eligibility.
- Partial: fresh ten-scene contact sheets still show repetitive dialogue-card presentation and limited character grounding; all five existing garments have not been redesigned. One image-generated test garment had a halo and could not be safely registered to the approved layered bear, so it was not integrated. The original bear and existing outfits remain in place. Final artwork, experience quality, and human playtesting remain unapproved.
- Verification and screenshot paths are recorded in the latest handoff. Firefox/WebKit are not installed locally; no browser engine or dependency was installed.

## Garment contours and grounding, 2026-12-02

- PARTIAL: the existing shared avatar renderer now documents its coordinate template and uses curved forearm masks for all five outfits. A browser assertion exposed a gap between the contact shadow and the visible feet; the shadow is repositioned and the two focused production Chromium paths passed. The same renderer is used by dressing, Guest Pass, gameplay, results and PNG export.
## Immersive visual adventure redesign (`visual-polish`), 2026-12-02

- **COMPLETE (code & automated Chromium verification):** Scoped design system (`en66-theme.css`) preserving `/` typography; Opening Chat with `NpcAvatar` badges, animated typing dots, and cropped empty panels; Collectible notched Guest Pass ticket; `AvatarRenderer` 5-layer outfits + `BearPose` (`pose-props`) across all 400 combinations; `NpcSprite`/`NpcAvatar` reusable cast (`npc-sprites.tsx`); live `ThemeStageOverlay` & `ThemePreviewCard` (`theme-stage.tsx`); world-reactive props (`journey`, `drinks` serving bar, `concert-lights` equalizer, `energy-booths`, `farewell-memories`, live Treasurer LCD); non-blocking `.encounter-resolution` and `.zone-resolution` mini-story conclusions; all 36 Chromium E2E tests (34 passed, 2 optional timing-only skipped) and 171 Vitest unit tests passed.
- **PARTIAL (pending human acceptance / source-art constraints):** Natural Thai copywriting retained test-locked and disclosure-required labels (`สมมติ` / `จินตนาการ` / `จำลอง`) where required by privacy boundaries and existing specs; flattened emcee (`concert-emcee-v1.png`) and Treasurer (`treasurer-v2.png`) remain baked into their venue backgrounds alongside `NpcSprite` overlays; subjective visual & playtest acceptance remains pending.
- **NOT RUN:** Human playtesting, Firefox/WebKit export testing (binaries not installed locally).

## Visual regression corrections, 2026-12-02

- Scene caption reading and playback, map hotspot positioning, and checkpoint homepage font stack: browser regression coverage added; see latest handoff for actual verification.
- Deferred visual backlog: furniture occlusion in flattened scene artwork and independently posed NPC assets. Human visual acceptance and playtesting remain outstanding.

## Scene-by-scene Game Design V1

- PARTIAL: Scene 1 period/day board is a separate interactive environment layer; selection and validation reuse the existing planning state. Actual seated, articulated, customizable bear, desk occlusion, notification/chat sequence and compact desktop/mobile composition remain outstanding.
- NOT IMPLEMENTED in this continuation: Scenes 2–10 V1 compositions, scene-specific character performances, six multi-beat exploration encounters, visual-object interactions and motion evidence. Existing immersive output was rejected and must not be treated as completion.
- NOT RUN: human visual acceptance and playtesting. See the latest handoff for test status and concrete artwork needs.

## Pose-based continuation

- PARTIAL: typed pose availability and independent frame-timing controller; no approved authored action frames or integration with story state yet.
- PARTIAL: Scene 3 removes the duplicate theme card while retaining stage signage/decorations. Scene 4 moves its existing plate and menu into the environmental stage, preserving answer semantics and accessible removal; it is still a long interim composition with rejected character sprites and no authored eating or drinking poses.
- BLOCKED on appropriate artwork: selected-outfit complete action poses, validated fur-only masks, consistent human poses and scene-specific foregrounds. The first generated candidate was rejected; see pose-asset-inventory.md.
- NOT STARTED in this continuation: full six-zone state progression, other approved scene transitions, direct scene preview, ticket movement and production character-frame integration. Human visual acceptance remains NOT RUN.

## Scene interactions continuation

- PARTIAL Scene 5: all six zones have guarded multi-beat state, action-specific preliminary overlays, explicit return, and an isolated `/zone-preview`. Existing action values, visit/vote separation and replay model are reused. Dance Floor has an optional-response choice before resolution. Art and rich activity requirements remain incomplete: photo uses the same venue image rather than a character photograph; effects are schematic, karaoke/game/food do not yet demonstrate full object interactions, and no final pose artwork is present.
- NOT IMPLEMENTED in this continuation: V1 completion for Scenes 1–4 and 6–10, ticket/receipt motion, all-scene preview, full character-free cinematic compositions and motion recordings.

## M2 food and beverage continuation

- PARTIAL: plate and a new beverage illustration render outside the question card; source-to-destination food movement, reversible answer state, keyed beverage filling and reduced-motion handling are implemented. `/food-preview` allows direct inspection without registration.
- OPEN: visual treatment is still simplified; the mobile beverage layout scrolls and does not yet meet the requested polished counter composition. Food serving options still use cards and the transfer is an overlay while the selected item is already visible on the plate. Confirm animation, final story behavior and screenshot evidence in the latest handoff. Selected-outfit eating/drinking artwork remains pending.

## M3 travel and venue continuation

- PARTIAL: venue choice controls are separate from the full-scene local venue illustration; selected answer drives the image and a short existing-pacing arrival effect. `/travel-preview` exercises the same catalog and controls.
- PARTIAL: public transport reuses the approved interior; private/friends use a schematic fictional route with a distinct car or paired markers. Original seated pose and dedicated private/friends vehicle art are not available. The existing interactive area map is in the stage rather than the question card; user visual acceptance is NOT RUN.

## M4 entrance and live theme designer

- PARTIAL: existing theme suggestions and custom input now drive separate scene decorations over the selected venue; the local theme preview reuses the scene, venue mapping, and input controls.
- OUTSTANDING: actual story entrance remains static; no exterior-to-interior transition or distinct story confirmation reveal has been implemented. The decoration treatment remains provisional pending visual review. M3 travel gaps remain open.

## M5 concert and Energy Tickets

- PARTIAL: scene-level concert lighting, fictional ranked artist screen, and ticket wallet with reversible position-based visual flights use existing answer state. Local preview: `/concert-preview`.
- OUTSTANDING: physical concert entrance and stage-reveal sequence, genre-specific environmental compositions, full station artwork and compact mobile layout. Subjective visual acceptance remains pending.
- User feedback for later integration: character and exploration designs are rejected; food/drink motion is accepted at preview level; travel interaction is provisionally accepted. These do not imply whole-scene acceptance.

## M6 treasurer, farewell and ticket continuation

- PARTIAL: one visible ticket in flight; budget display and a confirmed note outside the question panel; an in-memory gallery distinguishes recorded visits, activities, encounters and achievements.
- OUTSTANDING: authored calculator/receipt integration with the background, fully sequenced farewell presentation, character-specific memory artwork and final mobile visual polish. Scene artwork remains subject to user review.

## M7 planning and stabilization

- PARTIAL: existing date-free period/day answers drive the scene calendar and a confirmation stamp; an in-memory direct preview provides selection, editing and transition to travel. An intro notification is visual only.
- PARTIAL: focused-ticket keyboard target remains visible without a second filled ticket; pause or skip reveals farewell memories and retains visibility on resume. Full assistive-technology review is still needed.
- OUTSTANDING: an integrated EN66 planning-chat sequence and authored desk/phone composition; separate seated character and foreground layers are unavailable. The existing accepted opening chat remains at `/preview`.
- M8–M9: use `docs/pose-asset-inventory.md` for the consolidated M1–M7 artwork backlog and the user's rejected/accepted preview feedback.

## M9A asset preparation

- PARTIAL: 15 complete bear and six complete human candidate PNGs, transparent and locally matted, are available in the playground contact sheet. All are EXPERIMENTAL pending detailed artwork review.
- PARTIAL: friends-carpool uses the reviewed static arrival image; desktop visibility improved, while mobile crops/obscures the friends. No stool-baked bear is placed on a car seat.
- OUTSTANDING: validated fur/expression masks, accessory anchors and overlays, chair-free poses, believable NPC scene integration, and personalized Photobooth composition. The current Photobooth explicitly states the matching image is unavailable.

M9D.2 PARTIAL: existing Karaoke and Dance Floor choices select separate authored poses and lighting in the shared environment, with explicit unavailable art when a requested action pose does not resolve. Existing choice IDs and callbacks remain in use. Verified action-frame animation, coordinated NPC reaction, distinct resolution compositions, full desktop/mobile art review, and user visual approval remain open; see handoff.

- M9D.3 Game/Chill: PARTIAL. Existing story choices have distinct presentation modes and resolution text; real compatible activity poses, foreground table/chair, and demonstrated grounded interaction are outstanding. User visual approval and complete motion evidence remain pending.

- M9D.4 Food Zone: PARTIAL. Existing choice flow and separate planning state preserved; choice-specific resolution text added, duplicate floating dessert overlays removed. Matched activity/reaction poses, separated table and grounded prop interactions, sequential action animation, and visual review remain outstanding.

- M9 V3 integration: PARTIAL. Seven NPC poses and narrowly compatible casual singing/dancing clips integrated; full pose/customization matrix, dynamic pause, all-zone composition, actual recorded-motion review, and human approval remain outstanding. See the V3.1 request in the asset inventory.

- M9 V3.1: PARTIAL. Game/Chill/shuttle registered foregrounds, selected V3 party stills and zone-player pause integration implemented; validate actual shuttle composition and playback. Planning foreground, additional fur/accessory validation and comprehensive animation coverage remain open. Consolidated V3.2 source-art request is in the asset inventory.

- M9E main-story integration: PARTIAL. Registered planning desk and a standing appearance-preserving fallback implemented; mobile and desktop actual calendar screenshots inspected. Mobile scrolling and repeated room artwork remain. Public-shuttle actual-game verification, further main-scene compositions, animation integration and human review remain outstanding. Personality Card and social-export redesign stay in M10.

## M13.4 readiness (in progress)

- [x] Catalog inventoried; 29 versus PRD's unsupported 30 recorded without adding a question.
- [x] In-memory validated registration contract and Unicode name validation; consent clearing retained.
- [x] Default-off QA-route proxy; normal `/preview` opening remains accessible.
- [x] Snapshot distinguishes uncertainty, decline, none and no preference; ambiguous budget value retained.
- [ ] Product decision on optional placement, missing PRD count and historical photo replay retention.
- [ ] Final mobile/device, privacy, deployment and human acceptance evidence; see `m13-4-readiness.md` and handoff for actual results.

## M13.5B implementation in progress

- Implemented: approved 29-ID routing, optional skips, conditional artist premium, current-run versus cumulative photos, and isolated replay tickets.
- In verification: production browser paths, four portrait sizes, release and QA configurations, integration with concurrent visual work, and consolidated final checks. See `m13-5-gameplay-completion.md` and the handoff for results.

## M13.6 verification

- Integrated M13.6A CSS addresses farewell visibility; strict viewport bounds, hit target, touch and keyboard checks retained.
- Browser coverage added for skipped encounters and questions, artist-premium invalidation, postgame suggestions and repeated replay photo ownership/deduplication.
- Physical-device pilot, human reading-time evidence and subjective visual acceptance remain open. See `m13-6-mobile-acceptance.md` for final checks and actual results.

## M13.7B catalog revision (in progress)

- Retired `diet`, `facilities`, `atmosphere`; 26 active IDs and Chinese cuisine added without remapping legacy values.
- In verification: no optional skip controls, passive auto-progression, pause/speed and replay behavior, browser/device coverage, concurrent narrative integration. See `m13-7-gameplay-revision.md` for final results.

## M16.2 local player integration (2026-12-10)

- Implemented local registration/session API, transactional draft and finalization integration, replay isolation, recovery and synthetic notice. Production data collection remains disabled.
- Aggregate single-response suppression is implemented; cross-time differencing remains unresolved. M17 readiness is NO-GO until a reviewed safe publication policy and outstanding acceptance checks are satisfied.
- Browser/device evidence, unresolved privacy and operational gates, and exact verification results: [M16.2](m16-2-completion.md) and the latest handoff. Human playtesting and physical device acceptance remain outstanding.

## Master implementation M16.2–M19.0 (2026-12-10)

- PASS local organizer access, analytics/filters, participant inspection, private exports, review and scenario tools; desktop/mobile browser checks include role isolation and readable horizontally scrolling participant tables.
- PASS single frozen public publication, retention/closure guard, rollback and nine-migration backup/restore drill. Separate production activation/bootstrap/retention contracts are prepared but disabled; actual privacy approval/credentials and production execution remain owner gates.
- Implemented security headers, shared-instance rate counters, readiness, environment validation and deployment/runbook/CI preparation. Real cloud provisioning and production collection remain disabled.
- PASS consolidated unit371/5 gated skips, build/typecheck/lint/schema/artifact/diff, affected Chromium regressions and final6-case production smoke; WebKit TLS4/4. Load500/800/1000 passed; final1000-user run rejected99 cross-owner probes with0 failures. Evidence and historical failures are retained in `master-release-readiness.md`.
- NO-GO public production: audit7 affected packages requires security disposition; owner notice/hosting/credentials/retention scheduling and human/physical-device acceptance remain unresolved. No deployment, real-data collection or production deletion performed.


## M19.2 — privacy/data minimization (2026-12-11)

- PASS ordinary display name stays client-only; no survey profile name, browser recovery uses “คุณ”; voluntary draw name/major/0042 registry separate and draw-role restricted.
- PASS own-session withdrawal/tombstone, explicit verified prize-completion dry-run/deletion, idempotence, transactional rollback and unchanged accepted survey totals.
- PASS no organizer participant-answer browsing, filters/cross-tabs or row survey CSV; category-only review queue has no participant links/counts.
- PASS immutable all-question/major/persona marginal snapshot with whole-table small/complement/rank suppression and reviewed custom categories, atomically created before cascading personal-data deletion; aggregate UI/CSV available afterward.
- PASS fresh12-migration schema, actual9→12 SQL preservation fixture, least-privilege operator and post-deletion restore. Unit374/10 gated skips, focused privacy/operator2, upgrade1, final category6; mobile/desktop production Chromium12+2 gated journeys and final organizer2; build/typecheck/lint/schema/artifact/diff PASS.
- Staging code ready for authorized synthetic rehearsal; remote staging NOT RUN. Production NO-GO: owner notice/legal details, cancellation/indefinite-postponement policy, external backup/export deletion/scheduler and pre-existing security findings remain gates. No production collection/migration/deletion/deployment. See current master report and handoff for exact evidence.


M19.2 closure (2026-12-11): PASS corrective migration013 preserving001–012 checksums; PASS28 actual PostgreSQL UTC/Bangkok/Los_Angeles deadline cases and combined52 affected tests; PASS current typecheck/lint/schema/diff. Existing application build/browser evidence reused; no full E2E/load rerun. Local privacy scope CLOSED. Synthetic staging requires013+updated grants; actual staging NOT RUN, production NO-GO with unchanged owner/privacy/security gates.


## Final privacy/security release gate — 2026-12-11

- Implemented approved cancellation30-day and indefinite-postponement6-calendar-month caps, immutable original facts, earliest pinned deadline, collection pause/closure, admin-only lifecycle configuration and existing atomic anonymous snapshot/deletion.
- Implemented Thai draft/summary/full-notice access, supplied responsible contact, separate acknowledgement and voluntary draw consent. Legal controller/basis/provider/transfers/rights process and external erasure remain owner decisions.
- Verified scoped effect3.22.1 override against Prisma6 config loading and CLI; remaining six audit findings are NOT cleared. Major tooling/Prisma remediation requires approval. No production activation.
- Final exact test, browser, restoration and readiness evidence: current final-gate section in master-release-readiness.md and handoff. Earlier cancellation/postponement owner-decision placeholders are superseded; other unresolved legal/security gates remain.


## Supabase PostgreSQL compatibility — 2026-12-12

- PASS local provider/project/role/TLS/pooler/environment/marker guards; separate migration/runtime/bootstrap/retention contracts; synthetic preview only, no production bypass.
- PASS unchanged14-migration replay and3/3 real database/in-process integration cases on each local17.11/16.15 fixture, including RLS/API-denial/withdrawal/retention rollback/idempotence/analytics. PASS57 affected unit cases, typecheck/lint/schema/generate/artifact2/build/diff; gated suites recorded separately.
- Delivered scoped SQL/default privileges/RLS/function grants, safe env example and Thai manual runbook. Actual Supabase17.12/Vercel/pooler/browser/provider verification NOT RUN; existing6 unresolved audit findings and legal/operational gates remain. No production collection, cloud credentials/connections/migrations/roles or deployment.
- Current verification commands, failures corrected and owner actions: first Supabase section of master-release-readiness.md. Stop after this compatibility scope.


Supabase resume closure: final exact-project/UUID permission SQL applied through COMMIT on localPG17.11/16.15; PASS3 focused RLS/API/manual-SQL identity checks per engine. Full destructive journeys reused, not rerun on closed fixtures. Build current runtime/source comparison112 files PASS; typecheck/lint/diff PASS. Detailed evidence/runbook order and current handoff updated. Ready for owner manual synthetic setup; cloud/production remain unverified/disabled.


## Supabase execute recovery — 2026-12-12

> Historical: cloud migration/permissions/bootstrap pending labels in this checkpoint are superseded by owner-provided December13 PASS evidence; retain original local test results.

- FIXED confirmed Prisma6 root-export CLI resolution failure; focused RED/GREEN and phase-safe diagnostics, partial-history refusal and checksum verification implemented.
- PASS63 affected regressions on macOS and Linux22.19 ARM64; actual new local PostgreSQL17 strict-TLS14-migration dry-run/execute/repeat and independent schema/ownership/constraints verification. PASS local permission preparation, typecheck/lint/schema/artifacts/build/diff;20 gated skips not claimed passed.
- BLOCKED authorized cloud14-migration execution: no inherited DATABASE_URL, no secret/history search or remote connection. Exact owner command uses existing verified environment in Thai runbook section8. Cloud permissions/bootstrap/Vercel remain separately unauthorized, production NO-GO and previous security/legal/privacy/operational gates unchanged.


## Owner-verified Supabase synthetic setup — 2026-12-13

- PASS (OWNER-PROVIDED CLOUD EVIDENCE): managed PostgreSQL17.12 session pooler and strict TLS via Linux ARM64/Node22.19.0/Prisma6.19.3; migration exit0,14 complete/matching checksums,0 unresolved,19 correctly owned tables,9 EN66 functions.
- PASS (OWNER-PROVIDED): permissions committed, RLS19/18 backend policies, tested API privileges denied, runtime Participant read allowed and migration-history read denied; Data API disabled and0 publication-table memberships in public/en66_private.
- PASS (OWNER-PROVIDED): bootstrap exit0; independent SQL confirmed exactly1 synthetic-admin/admin account. Organizer login is NOT RUN.
- SUPERSEDED: missing-agent-credential/empty-public/no-ledger blocker and next actions to migrate/apply permissions/bootstrap. Historical evidence retained; no new agent cloud test or application-test rerun.
- NEXT: review and publish latest code via owner-authorized Git workflow; then configure Vercel SYNTHETIC staging and perform cloud verification. Transaction-pooler runtime behavior and Vercel deployment remain NOT RUN.
- Production NO-GO unchanged: security/dependency findings, legal/privacy acceptance, backup/export erasure and retention scheduling remain open; production collection disabled. This task changes documentation only, with consistency/diff/preservation checks.
# Database-free friends demo — 2026-12-13

- [x] Dedicated `feat/database-free-demo` branch from current verified code lineage; pre-existing Git work retained.
- [x] Explicit memory-only demo mode, inherited database-credential isolation, server-side route denial, fictional names, no Lucky Draw/student-ID input, separate production build and loopback launcher.
- [x] Existing V2.1 scoring, story, results, PNG export and replay reused; connected mode remains gated by the existing environment rules.
- [ ] Owner opens a tunnel only after reviewing the demo and the Thai manual instructions; production remains NO-GO.
