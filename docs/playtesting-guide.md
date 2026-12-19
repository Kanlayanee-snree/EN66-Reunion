# Local playtesting guide

> For M22 use the [local verification record](m22-verification.md). Try free visits, multiple activities in Game Zone, returning one ticket while another still marks the same Zone, the exclusive rest option and an optional non-romantic choice. On replay confirm the first survey is intact. Use only synthetic data.

Recruit approximately 5–10 willing volunteers and use synthetic registration data. Explain that this local prototype is fictional, data disappears on refresh, and no event attendance is confirmed. Do not ask participants to enter real student-ID digits.

Ask each participant to play normally without coaching; record start-to-finish wall time separately from registration and note interruptions. Observe confusing controls, clipped text, places they hesitate or abandon the flow, and whether optional content is clearly optional. Afterward ask which moment was most enjoyable, which felt slow or boring, what they expected to happen, whether they would replay and why, and for an overall satisfaction rating. Ask permission before recording; do not collect more personal information than needed. Record accessibility barriers and device size. These are suggested questions, not results: no volunteers have been tested yet.

Use the local production build (`npm run build`, then `npm run start`) and synthetic names and student-ID digits. For a first play, observe the normal opening, registration, outfit selection, the reunion story and poster-before-attendance sequence. Record actual elapsed time separately from interruptions and registration, and mark any use of skip, pause or speed controls. Ask where dialogue felt natural, confusing, slow or repetitive and where the player was bored.

After completion, ask the player to explain their Personality Card and whether its listed choices feel related to the result; emphasize that it is fictional entertainment, not a diagnosis. Check the twelve-slot Memory Book collection, try a second run with different fictional actions, and observe whether discovered personas remain and whether the player wants to replay. Review the privacy-limited share preview and download each PNG using synthetic data. Try Connection and Random Encounter, including a quiet or independent alternative, and check whether objectives and feedback are clear. Ask what would motivate another play. Do not treat observations as findings until real volunteers participate.

Visual-review note, 2026-12-02: the bear's five outfits, over-arm `garment-sleeves` layer, all nine non-stand contextual poses (`sit`, `walk`, `wave`, `talk`, `eat`, `drink`, `dance`, `cheer`, `think`), foil-sheen collectible Guest Pass, borderless atmospheric narration scrim, side-by-side `.scene-cast` with 12 storybook `NpcSprite` characters, full-stage live `ThemeStageOverlay`, and illustrated world-reactive props (journey vehicle/venue, dining dish & drink bar, concert genre beams, energy ticket stubs, and farewell visited-zone Polaroids) are live on `visual-polish`. Ask testers to evaluate whether the scenes feel like an interactive reunion story, whether Bear + NPC scale and poses read naturally on their device, and whether any disclosure copy feels intrusive. Subjective visual acceptance and human playtesting remain pending.

### Scene-by-scene V1 limitation

The calendar is now a separate stage object during the period/day questions. This is an incomplete design slice: the approved seated bear and layered desk are absent, and the mobile scene still scrolls as stacked panels. Do not treat the current gameplay build or previous immersive screenshots as acceptance of the approved V1 scene design.

The pose-based continuation has not delivered final authored action poses. Scene 4's existing interactive plate is outside its question card, but the current mobile view still scrolls substantially and shows previously rejected static character art. The modular comparison in `/character-playground` is explicitly rejected; do not interpret its movement as approved character animation.

Run `npm run dev`, then open `http://localhost:3000/zone-preview` to inspect the six zone interactions without registration. This preview uses in-memory sample state only and has no preference controls. Return before saving to discard an action; completed actions are stored only in that preview session. This route does not preview all ten main scenes.

Open `http://localhost:3000/food-preview` after `npm run dev` for the current food and drink interaction. Selections are temporary and the preview is separate from the main game. It is an interim implementation; compare against the approved M2 brief rather than assuming art or mobile layout acceptance.

Open `http://localhost:3000/travel-preview` after `npm run dev` to inspect temporary transport/venue selections. The preview uses the same question catalog and visual components as the story; it does not save preferences. The private/friends route graphics are schematic, not approved vehicle artwork or a real route.

M4 local inspection: run `npm run dev`, open `/theme-preview`, select a fictional venue and use the theme suggestions or edit the text. This preview demonstrates the shared live controls and stage overlay, not a completed story entrance sequence. No data is saved.

M5: run `npm run dev` and open `/concert-preview` to inspect music, performance, fictional artist names and three-ticket allocation. This is an in-memory preview; the stage and activity controls remain provisional.

M6: run `npm run dev`, open `/treasurer-preview`; select an invalid then valid budget pair, edit a band, and open farewell to inspect the empty state and a fictional example memory. Use the existing pause and speed controls to inspect the gallery. Data remains in memory.

M7: run `npm run dev`, open `/planning-preview`, select period and day preferences, confirm, edit and continue to the travel preview. The link to `/preview` exercises the existing opening chat separately; it is not an integrated planning-chat sequence. All state is temporary.

M9A review: run `npm run dev`, visit `/character-playground`, select the bear and inspect the experimental complete-pose section, then expand its contact sheet. Only the original light-fur/blank/no-accessory candidates are currently available. Visit `/travel-preview` and choose ไปกับเพื่อน to inspect the static van arrival. The photo result remains explicitly unavailable until it can reflect actual customization.

M9D.1: in `/preview`, enter the exploration scene and visit Photobooth. Inspect the arrival, setup, choices, capture effect and single print on desktop and mobile. Choosing to preview images should say no photograph was taken. Test supported customization and an unsupported expression; the latter must not produce a substituted photo. The current picture snapshot lasts only while the encounter remains mounted. Review floor contact and foreground furniture overlap; this is not final artwork acceptance.

M9B V2: capture a photo in Photobooth, finish the game, open Memory Book, customize the avatar and reopen Memory Book. The saved fictional capture should retain its original outfit. Preview-only and unsupported appearance choices must not create a photo. Review the V2 seated and casual expression proofs on mobile and desktop, and inspect the booth camera/chest scale and printed photo.

## M13.4 local QA switch

The ordinary opening (`/preview`) and `/start` work without a flag. To use internal preview/playground routes, start the local Next server with `EN66_ENABLE_QA=1`; leave it unset for a release server. Production E2E: build with `npm run build`, then use `EN66_ENABLE_QA=1 E2E_PRODUCTION=1 npx playwright test`. Screenshots remain opt-in via `E2E_VISUAL=1`. The flag is server-side and its protection requires the Next proxy; it is not an authentication system. Use synthetic registration data.

## M13.5B story routing

In a first play, each additional planning question has a skip action; artist premium appears only after a nomination. Suggestions is in the postgame preference editor. Replay includes a fresh optional Energy Ticket activity without changing saved planning. Memory Book keeps session photos while the farewell gallery shows current-run photos. Use synthetic data only and report actual device/browser coverage separately.

## M13.6 physical-device acceptance checklist

No physical device has yet been tested. On a controlled iPhone and Android device, use synthetic details and check registration input and keyboard dismissal; all ten scenes and optional skips; touch targets, scrolling, safe areas and orientation; six exploration zones; Energy Ticket editing; artist and budget validation; both PNG exports and their privacy; replay, photo isolation and Memory Book. Review Thai readability, artwork, reduced motion and battery/network behavior with a human tester. Record model, OS, browser, viewport, date, observations and consent without collecting real personal data.

For local desktop verification run `npm run build` and `npm run start -- --hostname 127.0.0.1 --port 3191`, then open `http://127.0.0.1:3191/start` on that machine. This loopback-only command does not expose a phone-accessible server. A physical-device connection requires a separately approved, controlled local tunnel or equivalent; do not bind publicly or expose the server without authorization. Internal previews require the server environment `EN66_ENABLE_QA=1` and must not be enabled in a public release.

## M13.7B revision

The current story has 26 active questions and no optional-question skip control; ordinary options require a valid confirmation. `suggestions` remains optional and artist premium remains conditional. Questions removed from the catalog do not represent unanswered responses. Recheck scene auto-progression and pause/speed behavior on the actual phone; the Chinese cuisine selection currently uses an accessible text fallback until dedicated art is available.
