# Architecture

## Immersive presentation layer — 2026-12-02

- `SceneStage` (`src/features/story/scene-stage.tsx`) renders `.scene-atmosphere`, `ThemeStageOverlay` (Scene 3), illustrated `WorldReactiveProps` (bedroom calendar, journey vehicle/venue SVG, dining dishes/drinks, concert genre spotlight indicator, energy ticket stubs, farewell visited-zone `<Image>` Polaroids), horizontal floor-aligned `.scene-cast` (`.scene-actor` + `.scene-npc`), and `xMidYMid slice` `ForegroundOcclusion` without altering game state or scoring contracts.
- `entranceCallback` (`src/features/story/dream.ts`) avoids appending `"ในจินตนาการ"` when the fictional person label already ends with `"ในจินตนาการ"`.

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

## Farewell variants and scene presentation

`deriveEnding` remains a pure provisional projection of fictional story actions. Tie order is Photobooth photo, shared Food Zone snack, Game Zone bridge, Dance Floor dance, Karaoke singing, an imagined-person greeting, then the quiet fallback. Financial, diet, transport, identity and attendance fields do not determine the ending. Concert and Treasurer treatments reuse the existing answer components and validation; the reveal and calculator are decorative and make no real booking or cost claim.

## Session hub continuation

`AdventureSession` stores only per-run fictional ending, catalog-selected moments, visited-zone names, and derived achievement IDs. A run ID makes collection idempotent; planning answers and registration fields are not copied into it. `PostgameHub` reuses the preference editor and avatar renderer. Its free-roam state is a separate `DreamState` initialized with empty planning and the map hides voting controls, so zone actions cannot update the saved response. Free-roam visits survive switching hub views and replay because their separate state is held above the hub. Completed-run memories and a separately displayed Free Roam visit/action history survive replay in the parent component and disappear on refresh. Avatar adjustments affect the current in-memory avatar and do not update event dress-code answers. The persona preview uses the existing provisional scoring; it is not a psychological assessment. The hub is a foundation, not the full requested narrative results or achievement catalog.

`zoneFriendCallback` derives the fictional photography friend's concert and farewell lines from the recorded Photobooth action. Visiting without choosing an action generates no callback; changing the action changes the callback. It reads no planning or registration data and adds no survey answer. A wider NPC relationship model remains open.

The same fictional callback projection also recognizes Food Zone and Karaoke actions, with Photobooth → Food Zone → Karaoke as a provisional precedence when several are present. It uses action IDs already stored in fictional story state. Free Roam has a distinct state, so its actions do not retroactively rewrite the completed main-story ending or planning response.

The concert's existing empty stage remains visible during its introductory beat. After that beat, a scene-state class selects a separate locally generated stage variant with a fictional emcee. No new question or booking state is created, and reduced motion does not block the transition. The performer is baked into the variant rather than a reusable character layer.

The Treasurer scene uses a separate locally generated variant of the existing desk background with a fictional Treasurer integrated behind it. This image is presentational and adds no character identity, budget calculation, new answer, or storage. Budget controls retain the existing normalized band validation.

### Fictional zone friends and session memories

The six zone friends are catalogued alongside their allowed fictional actions. `deriveFriendships` derives an unmet, met, shared or quiet status from the current run's visits and actions; it does not consume registration or planning answers. Concert and farewell callbacks use the first applicable action in a fixed priority order. `collectRun` snapshots the resulting fictional friend statuses and earned achievement identifiers for the in-memory Memory Book. Free Roam remains a separate state and replay begins a new story while retaining a copy of planning answers. This is a small deterministic relationship model, not a complete romance or branching NPC system. The two team/rest achievement flags and the six additional zone-action flags derive from fictional actions and do not use budgets or attendance.

### Staged scene slice and fictional achievement isolation (2026-11-30)

The entrance and dining scenes now render `SceneStage` as a sibling of the existing interaction surface. Each composition places the avatar in its own grounded environmental region, rather than making the avatar aside a fixed-width column in every scene. The shared question, encounter and pacing logic remains in `DreamGame`. This is an initial two-scene slice: other scenes still use the previous layout and the shared interaction card remains. The stage uses the existing character renderer and approved background assets; it does not supply foreground occlusion or new NPC sprites.

`team_activity` and `quiet_break` now derive from the run's Game Zone bridge action and Chill Zone rest action, respectively; optional Energy preferences no longer award either. A new replay starts with empty fictional actions while retaining independent planning answers, and completed session snapshots keep their original achievements. The scene-six cooperative encounter no longer requires an optional Energy preference; its contextual team/rest variant derives from the same fictional actions. These achievement IDs describe the qualifying zone actions, not actual Energy Ticket expenditure. Other personality scoring and planning models have not been changed.

### Scene-stage migration, 2026-11-30

The ten scene IDs now map to explicit stage compositions. `SceneStage` is used for each scene rather than falling back to the old universal aside. During introductions the narration and playback controls render inside the environmental stage; encounters, questions, validation and controls remain in the existing separate interaction surface. Concert and Treasurer use their existing flattened character artwork without another avatar overlay; bedroom, journey and reveal also omit the separate standing avatar as a clean fallback. Entrance, dining, exploration, activities and farewell use the existing layered bear. This is a structural migration, not proof of ten polished distinct scenes: captions still share styling, foreground art is flattened, and character grounding and garment fit remain unresolved.

The existing zone-friend callback now also has a mission beat, selected deterministically from this run's fictional zone actions with a quiet alternative. A replay starts without such a callback until a new fictional interaction occurs. It does not use optional preferences or real identities. This does not implement the complete relationship, romance or cooperative mission systems.

### Replay exploration and mission memories, 2026-11-30

During replay, the scene-five exploration map is available without zone-preference voting. It writes only the current fictional `story.visitedZones` and `story.zoneActions`; the copied planning answers are unchanged. The player can leave the map without selecting a zone. Scene autoplay is gated while the optional map is open. Existing concert, mission, farewell and ending derivations consume those new run actions, so a replay can produce a different result.

`deriveMission` projects the recorded scene-six fictional encounter into a collaborative or supportive memory, optionally associated with the first interacted fictional zone friend. A skipped encounter yields no memory. `collectRun` retains that projection in the in-memory session; replay clears the fictional encounter. It does not read budget, attendance or other planning values. This is a small progression slice, not a complete romance, relationship or cooperative gameplay system.

### Explicit fictional relationship routes

`story.relationship` contains only a catalog friend ID and an explicitly selected friendship, romance or quiet route. `chooseRelationship` accepts only a friend with a recorded fictional zone action; editing that action invalidates the dependent route. `startReplay` resets the route with the rest of story state, without altering copied planning answers. `chooseEncounters` excludes the two relationship missions from its normal seeded pool and selects one only after the corresponding opt-in. The scene-six controller pauses automatic progression while the optional follow-up is open. The route contributes to mission memory and a distinct friendship or romance ending, without financial, travel, diet or attendance inputs. This is not yet the full approved narrative catalog.

Results correction, 2026-12-01: `scoreBehavior` now reads fictional moments and zone actions only; the earlier Energy preference input described above has been removed. `deriveResult` includes matching fictional evidence for its primary signal. `deriveEnding` adds independent food and quiet exploration outcomes without reading planning. `ResultSharePreview` has an allowlisted avatar/persona interface; unlike the private `DreamPoster`, it cannot receive identity or free-text preferences. Sharing is an on-device preview for manual capture, not an image export or network submission. `PostgameHub` shows a current-run Night Recap and separate in-memory run collection; the poster-before-attendance flow is unchanged.

2026-12-02: `result-export.ts` draws the existing same-origin bear base and serialized SVG layers onto a browser canvas with a fixed allowlist of fictional labels, then downloads PNG blobs locally. It does not accept name, major or planning text. `session.ts` validates activity choices against existing fictional catalogs, appends optional activity memories separately from `runs`, and awards deduplicated session achievements. `OptionalActivity` does not receive `DreamState`; it cannot edit planning or run memories. `collectRun` carries the separate collection across replay, and refresh clears it. The poster-before-attendance sequence is unchanged.

The session collection snapshots the validated fictional relationship independently of the mission, so skipping the mission does not erase the chosen route. The mission recorder rejects route-specific choices without the corresponding explicit route; shared quiet choices remain available through ordinary eligible encounters. The snapshot remains local and contains only catalog IDs and the fictional route kind.

### Contextual continuity and invalidation

Catalog replies are keyed by encounter and exact choice. `chooseEncounters` can select a later optional event based on earlier fictional encounter choices and zone actions; route-gated missions remain outside the ordinary seeded pool. The three new concert follow-ups are gated by their corresponding zone action. `deriveFriendships` exposes a concert-follow-up signal only when the player has a matching zone action and recorded concert choice. A later opted-in mission may reference that follow-up. Revising its source action clears the dependent concert choice, its recorded moment, and any dependent mission; revising the relationship also invalidates its mission. Planning preferences are not used to determine these transitions. The system does not yet provide a fully authored branching screenplay for every possible sequence.

### Bounded narrative resolution

`deriveFriendArc` projects each interacted fictional friend into a per-run resolution, reflecting only an actual zone action, matching concert follow-up, optional mission and explicit relationship selection. The selected friend takes precedence over an earlier catalog friend for later mission/farewell callbacks. `collectRun` snapshots the derived arcs; replay clears story state while retaining prior session snapshots and independent planning data. The scene-five selection uses the first interacted zone when no earlier contextual decision takes precedence.

`encounterIds` records the actual catalog event alongside each fictional choice. `deriveEncounterConsequence` supplies an authored next-scene continuation for every catalog choice; identical quiet labels in different missions use event-specific continuations. The recorder validates the selected event and its route eligibility. Source-action or route edits clear dependent encounter IDs, choices and moments. Additional visible narrative is included in the scene-reading timer without truncating long passages, subject to player controls.

Entrance callbacks that describe a conversation require a recorded fictional greeting. Partner/mission callbacks and the recap's cooperation projection derive from recorded fictional encounter choices, rather than the optional planning partner preference. Skipping an encounter therefore does not invent a conversation or completed mission, and preference editing does not rewrite fictional history.

`shouldOfferEncounter` reconciles the documented approximate 4–7 total and 2–4 optional targets at four skippable opportunities per run. Entrance, concert and mission remain available; a deterministic seed selects one additional travel, dining or exploration encounter. `chooseEncounters` retains the full candidate catalog and contextual rules, while the controller offers only eligible opportunities. Replay changes the seed and retains planning isolation.

Approved twelve-persona update 2026-12-02: `persona-catalog.ts` defines stable IDs, names, descriptions and explicit fictional-action scoring. `deriveResult` retains the legacy eight-signal compatibility projection but derives its primary and secondary personas from catalog scores and a validated explicit relationship; no planning input is read. `collectRun` snapshots the resulting ID and deduplicates the session discovery list. Existing run snapshots are not recalculated when replaying. `PersonalityCard` and Memory Book use a local twelve-portrait sheet; PNG export renders the selected mascot and layered bear without passing identity or planning text.

Visual continuation, 2026-12-02: `AvatarRenderer` now exposes the existing 1024×1536 bear coordinate template and separates `garment-front`, `forearms`, `garment-sleeves`, `face-accessories`, and optional `pose-props` (`BearPose`) layers. All consumers, including local PNG export, reuse those same SVG layers. `SceneStage` renders per-scene `atmosphere`, `foreground`, `ThemeStageOverlay` (`theme-stage.tsx`), `WorldReactiveProps`, and independent `NpcSprite` (`npc-sprites.tsx`) layers alongside `DreamGame`'s themed `.dream-card` and `SentenceReveal`, while preserving all game state, scoring, and privacy boundaries. `en66-theme.css` scopes shared UI tokens to `.cinema`, `.phase2`, and `.dream-screen` so `/` retains its approved typography.

### Caption accessibility regression fix, 2026-12-02

Scene narration uses a keyboard-focusable, independently scrollable text region and a non-scrolling playback row; the stage still owns scene positioning and the existing pacer owns cancellation, pause and speed. Intro reading time scales with all visible Thai graphemes without the prior 14-second ceiling; manual advancement remains available. Hotspot hover, focus, active and reduced-motion states preserve the map's centering transform. Homepage typography uses the checkpoint stack; the newer Thai stack is scoped to registration and dream screens.

### Scene-by-scene V1 continuation

The approved V1 brief supersedes earlier claims of visual completion. `SceneStage` exposes an optional world-object slot, currently used for the existing date-free period/day planning board. Its controls use the existing selection, validation and editing state; the question surface remains a sibling. This is a partial Scene 1 slice, not a completed environment-first architecture. The seated articulated bear, desk occlusion, opening chat sequence, other scene-specific visual interactions and exploration encounter state progression are not implemented by this change.

### Character playground prototype

`/character-playground` is an isolated local preview; it reuses the existing avatar and human sprites without changing gameplay state or export. `character-playground/rig.ts` records the existing 1024×1536 bear and 280×410 human coordinate spaces and the human shoulder pivot, and explicitly marks unsupported clips unavailable. The only experimental animation is the existing human raised arm rotating about that pivot and a separately grouped eye layer. The bear's raster body and static outfit overlays cannot yet deform as one articulated character; the full rig, prop attachment and pose-specific garment pipeline remain unimplemented. See `character-animation.md`.

The playground now also includes an isolated authored SVG `modular-bear.tsx` (300×450, independent articulated groups), side by side with the existing raster `AvatarRenderer`. Scoped CSS supplies experimental sit and wave clips. Casual and formal are implemented as part-attached proof-of-concept vector garments; other outfits remain unsupported. No production story or export consumer uses the experimental renderer.

### Pose-based continuation

`pose-assets.ts` resolves the original standing composite as approved and records missing pose/outfit combinations without substituting another outfit; the rejected modular experiment is labeled in the playground. `pose-player.ts` provides a local-only frame preloader and independent cancellable playback controller. It has no scene integration or authored animation assets yet. During food selection the existing `FoodPlate` is passed into the `SceneStage` world-object slot, while validation and confirmation retain their existing state. Theme input now updates only the existing environmental stage decoration/sign, without a second question-card preview. Neither change establishes a complete V1 scene.

### Zone interaction continuation

`zone-flow.ts` models arrival → setup → choice → consequence → resolution for each existing `zoneActions` entry. `ExplorationMap` owns an ephemeral per-visit draft; `chooseZoneAction` is called only when the player saves a consequence, preserving existing validation and relationship invalidation. Returning early discards the draft. Exploration in `DreamGame` renders through the existing stage world-object slot, suppresses unavailable pose actors, and keeps voting separate from visits. `/zone-preview` uses the same component and local `DreamState` without registration or persistence. The zone overlays are preliminary: they are not a substitute for authored scene interactions or final art.

### Food and beverage interaction continuation

`FoodPlate` retains the existing answer draft while a short-lived keyed overlay moves the selected local image between the clicked source and destination. A later click replaces the pending overlay; answer updates remain synchronous and reduced motion bypasses transfer. `BeverageCounter` resolves the last selected drink into a local vector glass and keyed fill animation; the answer remains the existing multi-selection. Both are rendered in the environmental world slot while the question card retains choices/confirmation. No eating or drinking character pose is substituted. `/food-preview` reuses those components and question definitions with local temporary state.

### M3 travel and venue continuation

`VenuePlanner` retains the existing options and answer callbacks but no longer embeds venue/travel previews or selected-answer summaries. `VenueEnvironment` maps the four actual private venue choices to their existing local illustrations on the scene background; an undecided answer has no invented location. During the existing scene-one-to-scene-two auto-continue, the selected venue remains on the environment plane for a short CSS arrival treatment. `TravelEnvironment` uses the existing transport interior only for public transport and uses a fictional route illustration with a car or paired markers for private travel or going with friends. The latter two are schematic; no vehicle service or real route is implied. Scene state, validation and question ordering are unchanged. The existing interactive area map renders in the stage world-object layer outside the question card; its controls still write the same area draft. `/travel-preview` uses the same components and question catalog with isolated in-memory draft state.

### M4 theme-design continuation

`ThemeStageOverlay` now adds theme-specific room objects over the existing scene stage; the theme question uses `VenueEnvironment` with the previously selected venue. `ThemeControls` shares the same sample suggestions and editable input between the story and `/theme-preview`, which holds state only in memory. Theme render state derives synchronously from the current text; custom text does not select a fabricated image. This is an intermediate implementation: the entrance is still the original static scene, and no separate post-confirmation decoration reveal was added to the story flow.

### M5 concert and ticket continuation

The existing concert question answers drive `ConcertEnvironment` in the `SceneStage` world slot; artist input is read for the fictional stage screen without creating a second answer. The existing `EnergyTickets` answer control now renders in the world slot. Its visual flight uses viewport source and destination coordinates and a disposable animation; `toggleSelection` remains the synchronous authority, including the existing exclusive rest option and three-ticket limit. Flight state is cancelled on replacement/unmount and bypassed for reduced motion. `/concert-preview` shares these components and the question catalog in memory. This is a partial visual implementation, not an animated concert entrance or authored station map.

### M6 treasurer and farewell continuation

The Energy Ticket flight tracks the option and direction; its allocated wallet rendering is suppressed while that ticket flies, and station selection no longer renders a second ticket icon. Allocation remains synchronous in the existing state. `BudgetDesk` in the scene world slot reads existing budget drafts and confirmed values; a receipt is shown only when both confirmed bands pass `budgetValid`, and reopening the first answer removes the dependent maximum. `FarewellGallery` projects visits, recorded zone actions, encounters and eligible fictional achievements from the current `DreamState`; it distinguishes visits from activity choices and deduplicates visits. Its CSS reveal respects pause, speed and reduced motion without adding progression timers. The preview is isolated at `/treasurer-preview`.

### M7 planning and playback continuation

`PlanningBoard` remains bound to the existing period/day question definitions and `DreamState`; confirmed days are rendered read-only with a local stamp during the existing passive scene transition. A fictional `PlanningNotification` appears during the original narrated introduction without adding a question or timer. `/planning-preview` reuses the board, question model and travel environment, and links to the existing `/preview` opening for its accepted chat. The planning scene itself does not yet contain that chat sequence. Farewell gallery reveals all recorded items on pause or manual scene advance and retains that state on resume; reduced motion remains immediate. This uses the existing narration pacer, adds no gallery timers and does not alter memory eligibility.

### M9A asset candidates and truthful scene fallback

`pose-assets.ts` catalogs 15 experimental complete-pose bear candidates and six experimental human candidates with original sheet provenance, normalized canvas sizes and baseline. It explicitly marks unverified eye/head/ear/neck/hand/contact anchors and fur/expression masks unavailable. `resolveReviewedPose` returns MISSING when selected customization cannot be represented; the original `resolvePose` and gameplay avatar renderer remain intact. The playground reads the manifest; no new persistence or runtime image service is used. `TravelEnvironment` uses the reviewed local friends-carpool artwork as a static arrival view, while the unapproved private-car source is not integrated. A Photobooth completion now states that a matching personalized photo is unavailable instead of presenting an empty venue image as the result. The actual personalized composition and NPC scene integration are still unimplemented.

M9A.2: the existing pose manifest/resolver also exposes experimental Gemini M9B complete images. The playground's isolated prepared preview retains the selected avatar configuration and reports unsupported combinations rather than substituting it. Its experimental wave/walk preview reuses `createFramePlayer`, local frame preloading and cancellation; it is not connected to game state or exports. Prepared anchor data is provisional, not evidence of validated accessories.

M9A.3 adds a masked color-matrix layer directly inside the existing prepared preview SVG; it does not color the full source or replace the production renderer. The five experimental standing masks and four original accessory SVGs are local. The resolver rejects unavailable pose/customization combinations. Casual standing accessory placements are calibrated to that one image, while all other pose-specific placements remain unavailable.

M9A.4 extracts `PreparedCharacter` and `PreparedNpcCharacter` (`src/features/character-playground/prepared-character.tsx`) as the single shared complete-pose renderer consumed by both `/character-playground` and gameplay scenes (`PlanningBoard`, `TravelEnvironment`, `FoodPlate`, `BeverageCounter`, and `ExplorationMap` via `DreamGame`). All 27 prepared bear poses and 8 stabilized `casual` wave/walk animation frames now ship verified fur-only masks and pixel-calibrated `accessoryBoxes` / `supportedAccessories` (rejecting conflicting neck bow ties on `formal`, `handsome`, and neck-blocked action poses, and rejecting non-`blank` expressions without silent substitution). `ExplorationMap` renders all 6 reviewed M9B human NPCs and composes a personalized Photobooth photo strip for compatible avatars while retaining `.zone-photo-unavailable` for unsupported selections. Existing `AvatarRenderer`, Guest Pass, and PNG exports remain untouched.

M9D.1 moves zone artwork from the game root and nested framed image into the encounter's environment layer, with actors and controls layered separately. The existing zone reducer and callbacks remain authoritative. A Photobooth resolution holds a copy of the current avatar for the mounted encounter only; it is not a session-persistent photographic memory. A preview-only choice cannot create a personalized photograph. The single print uses the existing prepared-character resolver and reports unavailable combinations explicitly.

M9B V2 uses the existing pose registry and complete-pose renderer. The local in-memory adventure session now holds deduplicated fictional photo snapshots, copied from a compatible avatar only after a photograph choice; no registration or planning fields are recorded. Memory Book and Free Roam reuse the same session and renderer. Resetting/reloading the browser still discards the session. The current record stores appearance rather than a flattened bitmap and therefore relies on the continued availability of its referenced local artwork.

M9D.2 adds a presentation-only mapping from existing Karaoke and Dance Floor choices to modes and exact prepared pose requests. The zone flow, action IDs and state callbacks are unchanged. Unsupported action-pose/customization combinations display an unavailable label instead of rendering a different pose. The only new motion is a cancellable CSS lighting effect; it is disabled by reduced-motion preferences and is not character animation.

M9D.3 extends `zonePresentation` and `zoneResolution` for Game/Chill as presentation-only derivations of the existing encounter action. No new timers or persisted state are introduced. A seated pose is withheld without a compatible furniture layer; existing resolver fails closed for unsupported customization.

M9D.4: Food Zone reuses the zone encounter action and separate planning draft. Its choice presentation and resolution are derived from the existing fictional action; no food or drink preference is written by exploration. The existing FoodPlate and beverage controls remain the planning interface. No timer or new animation state was added.

M9 V3: zone NPC artwork is selected from the existing zone and beat/action; state contracts and captured photographs are unchanged. A zone-local authored frame player is mounted only for compatible casual blank/light/no-accessory singing or dancing. It preloads local frames, observes reduced motion, and cancels timers and pending load callbacks on unmount. Other combinations retain the existing pose resolver. No global pause control was connected to this zone player in this iteration.

M9 V3.1 adds registered Game and conditional Chill foreground composition in the original 1672×941 image coordinate space, preserving exact selected-avatar compatibility. The authored frame player receives story pause/speed and exposes a local pause control; timer cancellation and reduced-motion remain tied to component lifecycle. The public shuttle foreground also uses source-aligned coordinates; the planning foreground remains unintegrated because the current calendar board uses different rendering geometry.

M9E: the existing date-free `PlanningBoard` renders the registered room, compatible desk/seated full-pose bear and V3.1 desk foreground in native 1672×941 SVG coordinates. Its controls remain the same answer draft. When a compatible prepared desk/seated pose is unavailable, the existing layered avatar renderer provides a standing appearance-preserving fallback. This is a static composition; no typing animation is implied. The room is also the scene background, so the current panel repeats it. Public-shuttle foreground remains in the existing travel environment; the regular first-play path does not reach that optional transport question under the current essential-question routing, so actual-game shuttle composition is not yet verified.

## M13.4 session and QA boundary

Validated registration is passed from Phase 2 to the story in an in-memory `PlayerSession`; its Lucky Draw suffix is retained only with consent and is not supplied to result export. Replay resets fictional story while the existing session collection retains historical photos and achievements. Main answers are retained independently. The explicit `EN66_ENABLE_QA=1` runtime switch enables eight internal routes; the Next server proxy returns 404 otherwise. `/preview` is the actual opening and remains public. This protection depends on requests passing through the Next proxy, not static hosting or a bypassing CDN. See `m13-4-readiness.md` for proposed, unimplemented backend identities and answer contracts.

## M13.5B story and replay contract

`nextQuestion` selects all eligible catalog questions except postgame-only suggestions, in scene order; `questionImportance` continues to control the explicit skip action. A missing planning key is unanswered, an empty array is explicitly skipped, and the projection represents conditional non-applicability separately once artist nomination has been resolved. The fictional replay ticket choice is temporary and does not replace saved planning. `AdventureSession.currentRunPhotos` is cleared by `beginReplay`, while `photos` remains the deduplicated historical collection; Free Roam captures add only to the latter. See `m13-5-gameplay-completion.md` for interface ownership and backend design boundaries.

## M13.6 verification boundary

The real-browser replay coverage now checks an empty current-run farewell after replay, historical photo retention, another differently customized capture in a later run, and deduplication of repeated captures. The production app remains in-memory. The QA route gate requires the Next server proxy; a static host or bypassing CDN needs an equivalent protection. Emulator results and local screenshot inspection do not constitute physical-device or human visual acceptance. See `m13-6-mobile-acceptance.md`.

## M14 backend design proposal

The [M14 backend architecture](m14-backend-architecture.md) documents a proposed versioned survey contract, identity and consent separation, hybrid PostgreSQL/Prisma model, aggregation privacy and implementation decision gates. It is a review artifact: no schema, endpoint, infrastructure or persistence has been activated. Existing gameplay remains local and in memory.

## M13.7 catalog revision (in progress)

The current source retires `diet`, `facilities`, and `atmosphere` (26 active question IDs). Uncertainty options are retired from the active catalog; the new budget `decline` value is not equivalent to historical `unsure`. Chinese cuisine is a new separate option, not a conversion of vegetarian responses. `planningSnapshot` excludes retired option values from active aggregation; legacy decoding is separate. The earlier M14 design uses the historical 29-question catalog and is explicitly superseded for implementation. See [M13.7B](m13-7-gameplay-revision.md).

## M15 backend architecture proposal (design only)

See [M15 proposal](m15-backend-architecture-proposal.md) for the current source-audited 26-question catalog, V2.1 scoring reconciliation, proposed modular monolith, schema, API boundaries, privacy, operations and M16 gates. Earlier M14/M14A backend proposals are historical where they conflict. This is not a declaration that persistence, APIs, accounts or deployment exist or are authorized.

## M16 experimental persistence foundation

See [M16 foundation report](m16-0-1-foundation.md). A proposed initial schema and versioned catalog adapter exist, but the transactional finalization, validated story and scoring persistence, retention enforcement and full integration tests are not yet implemented. This is not production-ready and does not enable frontend data submission.

## M16.1 server primitives

See [M16.1 completion](m16-1-completion.md) for the authenticated run ownership boundary, per-participant transactional finalization, immutable scoring snapshots, migration guards, replay isolation, and limitations. No HTTP endpoints or production collection are enabled. Internal session issuance must never be exposed by participant ID; M16.2 must bind it to trusted registration/bootstrap flow.

## M16.2 local player integration

The local-only Next route delegates credential ownership, optimistic draft writes, transactional finalization and scoring to the server services; it is enabled only for the explicitly configured loopback origin and isolated test database. Session cookies are opaque, HttpOnly and SameSite Strict; writes require the configured Origin and JSON. Registration acknowledges a synthetic development notice and does not authorize production collection. Checkpoints preserve scene and answer state, not animation frames. A stale replay based on an older accepted response is not reused or returned as active after an explicit preference edit. On finalization retries the original operation result is returned. Recent completed story records and their local photo metadata recover into Memory Book; Free Roam captures after a run remain session-only. The client checkpoint is not proof that a scene was actually played.

Public aggregates use accepted responses, suppress small cells and unsafe custom labels, and suppress the whole table when its totals could reveal a hidden cell. Repeated live publications can still reveal changes by differencing across time; do not enable public production statistics until a reviewed publication policy addresses that risk. See [M16.2](m16-2-completion.md) for endpoint details and recovery limitations.

## M17–M19 local implementation

The organizer area reuses the modular Next/PostgreSQL architecture with a separate account/session table, role-enforced APIs and PostgreSQL rate limits. Catalog-driven analytics read only current accepted responses; operational counts are explicitly labeled separately. Public HTTP statistics now read a single frozen event publication, so edits cannot expose longitudinal count differences. Reviewed custom-label metadata never mutates source responses. M19.2 supersedes the original coarse-total retention design: the retention transaction creates one immutable privacy-reviewed marginal snapshot and deletes participant-linked records atomically; see the effective contracts below. Environment configuration permits the dedicated local test DB or uniquely named synthetic HTTPS preview; production collection is still fail-closed. Security headers, health/readiness, restricted synthetic bootstrap/retention/backup tools and manual CI are additive. Full contracts, limitations and deployment runbook: [consolidated master report](master-release-readiness.md).


## M19.2 privacy and minimization (2026-12-11)

`Participant` is pseudonymous: no name column; major, random identity, acknowledgement and a withdrawal tombstone support existing planning/replay semantics. `DrawEntry` alone holds voluntary name+major+four-character suffix, linked for ownership/deletion but never joined into organizer planning output. `registerLocal` ignores legacy ordinary-name inputs and omits them from stored retry fingerprints; the browser does not send ordinary names. Refresh uses “คุณ”, never a recovered registry name. No browser storage was added.

`/privacy` provides owner-cookie withdrawal. `/api/player/draw/withdraw` accepts only an empty JSON object, resolves ownership server-side, locks the participant then registry, deletes identity and name-bound retry digests, and records a pseudonymous withdrawal tombstone. Survey answers/scores remain unchanged. `draw-registry.ts` implements restricted, explicitly confirmed, dry-run-first prize completion; registry lock, deletion, global closure and content-free audit commit together. DB triggers prevent re-enrolment after withdrawal, closure or the actual-event+90-day deadline.

Organizer presentation has aggregate Planning Analytics and restricted Lucky Draw Management with a subordinate category-review tool. Participant browsing/detail and accepted-row CSV are removed at API/permission level, including for admin. No filtering/cross-tabs/trends or raw survey rows are exposed. `anonymous-planning.ts` reuses `summarizeAnswers`: all26 question marginals, latest accepted major distribution and primary server persona distribution; raw free text is replaced only through approved categories, deduplicating aliases. Unknown categories suppress the whole table. Counts or complements below5 suppress all cells and denominators; ranked first/second/third cells use the same protection. Snapshot JSON contains no person IDs, timestamps, individual combinations or raw originals. This is conservative marginal suppression, not a claim of differential privacy or immunity to external knowledge.

`AnonymousSnapshot` has no timestamps, is immutable by database trigger and is written only by the retention operator. Creation, participant cascade deletion, review/publication/cache removal, draw closure and retention marker are one serializable transaction. After deletion, authenticated analytics/aggregate CSV read this same unfiltered snapshot; no update/refresh/filter surface exists. New survey reads/writes close at the actual deadline even if an authorized deletion job is delayed. Existing migration checksums are preserved; migrations010–012 move voluntary identity then remove survey names, guard closure/deadline and add the withdrawal tombstone. Non-test migration/scheduling is not authorized by implementation. Exact contracts, inventory, tests and backup reconciliation are in `master-release-readiness.md`; real notice/cancellation/postponement decisions remain owner gates.


M19.2 UTC closure: migration013 replaces both deadline predicates with the shared `en66_retention_due` SQL function. Prisma's UTC TIMESTAMP(3) is compared explicitly in UTC to the current statement instant truncated to milliseconds, not a session-dependent cast or stale transaction-start clock. Null end remains unconfigured; closure/withdrawal markers still override. Runtime/operator helper EXECUTE grants are explicit. The real PostgreSQL three-timezone ±1ms/equality matrix and affected52-test suite pass; see the current master report for migration and release gates.


## Final release gate — approved event lifecycle (2026-12-11)

Migration014 extends the existing policy, transactional retention, snapshot and guards; migrations001–013 are unchanged. `event-lifecycle.ts` is shared by API gates and retention. Admin-only `POST /api/organizer/event-policy` accepts optional actual ISO instants `surveyOpenedAt`, `actualEndsAt`, `cancellationAnnouncedAt` and lifecycle `active|ended|cancelled|postponed_indefinitely`; stored facts are immutable. The organizer enters/displays Bangkok time independently of browser timezone. Original opening is required before production collection and indefinite postponement. No opening or actual event date is inferred from deployment time.

The deadline is the minimum of actual end+90×24h, actual cancellation+30×24h, original opening+6 Bangkok calendar months when ever indefinitely postponed, and any existing earlier pinned deadline. Six months clamps month-end while retaining Bangkok wall-clock time, milliseconds included. SQL TIMESTAMP(3) contains UTC instants and comparisons explicitly convert statement time to UTC. Resuming collection cannot remove the postponement cap. Cancellation stops collection immediately; indefinite postponement pauses it. Existing sessions may read and withdraw draw identity during the grace period; maximum deadline or deletion marker denies personal access. Production still requires all existing explicit approval gates; local test mode does not constitute approval.

Policy changes, registration and retention share Participant→DrawEntry lock ordering. Database guards lock the policy row, reject closed writes and force stale serializable writers to fail. Snapshot and complete personal-data cascade deletion remain one transaction, with idempotent closure markers. Retention markers record the actual nullable event end, effective deadline and basis; cancellation does not fabricate an event end. Runtime/operator roles have explicit EXECUTE grants for new helpers. Backup drill compares complete policy/retention records as well as snapshot/closure invariants. Restores must reconcile an external authoritative deletion ledger before traffic; absent reconciliation keep collection closed and obtain deletion authorization. Downloaded draw exports require separate controlled erasure; software cannot revoke copies already downloaded.

Registration reuses the accepted visuals, short summary and expandable canonical Thai draft. Acknowledgement is separate from optional draw consent. Ordinary display names remain client-only. No gameplay/scoring, tracking, storage or sharing scope was added. `privacy-notice.ts` is the local draft source; production renders the explicitly configured owner-approved notice, never automatically promotes this draft.
