# Art direction

## Immersive visual redesign — 2026-12-02

- **Cast & Poses:** `AvatarRenderer` keeps `pose="stand"` identical between Dressing Room and Guest Pass, and adds articulated action overlays/animations for `sit`, `walk`, `wave`, `talk`, `eat`, `drink`, `dance`, `cheer`, and `think`. `NpcSprite` renders 12 storybook characters (`viewBox="0 0 280 410"`) with almond eyes, golden rim lighting, distinct outfits/props, and mood-driven arm poses (`idle`, `talk`, `cheer`, `smile`) inside `.scene-cast` side-by-side with the bear.
- **Narration vs. Cards:** Intro narration uses a borderless midnight-plum atmospheric scrim with crisp `opacity`/`translate` sentence reveal (no blur) and varied per-scene placement; bordered `.dream-card` surfaces are reserved for interactive questions/choices.
- **Limitation:** Existing flattened room PNGs do not separate furniture into independent alpha layers; `ForegroundOcclusion` therefore provides clean `xMidYMid slice` ambient star/bokeh framing rather than overlapping characters' faces.

## Phase 3 draft

Travel, food and stage backgrounds are newly generated original local scene illustrations referencing the approved purple-and-gold venue style. Other scenes reuse the existing venue. The customized bear appears in a framed UI portrait, not integrated into each environment; this is a known visual limitation requiring scene-specific composition and user review.

## Phase 2 dressing room and pass

The dressing room is a locally generated purple-and-gold illustrated backdrop. The avatar uses a transparent generated body based on the approved bear, with code-drawn transparent outfit, expression and accessory layers in one coordinate system. Party Glam is a short lavender A-line dress with bow and a gradient suggestion of satin. The vector clothing and expression details are simplified and need visual refinement and user approval; in particular, subtle expression and fit across fur colors require review. The same renderer is used in the pass.

## Phase 1.2 chat

Approved artwork and motion are retained. A dark, high-contrast right-side conversation panel occupies 38% of desktop width; mobile uses a large overlay. Player messages use a distinct alignment and champagne color, with named fictional sender avatars and a compact group header.

## Phase 1.1 cinematic scenes

Three composed local illustrations use the approved bear and room as references: desk typing, lying on bed, and sitting with a phone. Furniture contact and occlusion are baked into the artwork; individual limbs and furniture cannot be animated independently. Scene fade/zoom and message entrance are CSS animations and are disabled for reduced motion. Further separate poses are needed for leaning back, blinking, breathing, typing motion and additional reactions.

## Phase 1 protagonist specification (pending reference review)

The player is a simple upright light-brown bear: tiny black dot eyes, minimal mouth, blank and slightly confused expression; rounded full body, short legs, visible arms and feet. The entire silhouette must remain visible. A plain navy short-sleeved engineering workshop shirt has a collar and chest pocket; no trousers, shoes, accessories or emblem. Flat 2D color with subtle texture and minimal detail gives the bear awkward, goofy charm. Avoid realistic anatomy, human proportions, oversized expressive eyes and polished mascot styling. Transparent neutral and puzzled poses are separate from backgrounds and appear only after starting. The user identified the lower image in the supplied screenshot as reference C; its feet were cropped, so the written short-leg specification guided the unseen portion. Visual approval is pending.

## Phase 0.1 invitation direction

The invitation uses a warm midnight university prom with textured, stylized 2D human characters and gentle engineering-student humor. Dominant colors are #292543, #49436D, #8272B3 and #A99BD5, with #F4CA83 and #FFF0D9 for warm light and UI. The supplied image informed only character rendering and proportions; EN66 has its own characters and venue. Avoid cyberpunk, neon, wedding styling, photorealism and primitive mascots.

Desktop and mobile have separate local illustrated compositions. The scene component separates backdrop, contrast overlay, ambient lighting and semantic UI; the illustrations themselves are flattened, so characters, curtains and venue are not individually editable layers. Reusable transparent character and decoration artwork remains a future asset need. Reduced motion disables the ambient animation and hover movement.

Use original cute, chaotic 2D cartoon animals: expressive faces, hand-drawn doodles, comic speech bubbles, and suspenseful transitions. Avoid generic survey templates, corporate player UI, excessive sentimentality, and emoji substitutes for illustration.

Create reusable layered assets for avatar base/eyes/mouth/accessory; support mobile layouts, `prefers-reduced-motion`, and optional muted audio. The current mascot SVG is explicitly temporary placeholder artwork and is not production art.

The Phase 0 invitation now uses a locally stored generated storybook prom illustration, midnight and lavender shadows, champagne ticket control, and a typographic title. The original placeholder mascot is no longer rendered. The illustration is a single flattened landscape asset: mobile cropping limits visibility of the friends. A separately art-directed portrait composition and individually layered characters are needed for a production-quality mobile scene.
# Phase 3 completion update

## Scene-driven continuation, 2026-11-29

The food interaction uses five original generated transparent PNG sprites (`food-thai.png`, `food-international.png`, `food-vegetarian.png`, `food-dessert.png`, `food-snack.png`) and a code-drawn plate and tabletop. Each sprite represents the existing broad category, not an additional survey answer. The food scene was the style reference; prompts requested one complete isolated portion, no plate or text, a matching warm textured 2D style and a transparent background. Generated files were inspected individually before integration. The art is generated locally stored imagery; no image-generation service is used during gameplay.

`floorplan-v1.png` is an original generated fictional floor plan with physical photobooth, karaoke, game, lounge, buffet and dance areas. Six original local zone backgrounds `zone-photo.png`, `zone-karaoke.png`, `zone-game.png`, `zone-chill.png`, `zone-food.png`, and `zone-dance.png` were generated using the earlier exploration scene as a style reference. Prompts requested distinct fictional scenes with no people, readable text, logos, clocks or UI. Candidates were visually inspected before use. The hotspot positions and user-facing zone actions remain code-driven; a visit is not a preference answer. Final compositional quality and usage acceptance remain for user review.

Four additional generated edits, `scene-food-floor-v1.png`, `scene-exploration-floor-v1.png`, `scene-stage-floor-v1.png`, and `scene-activity-floor-v1.png`, preserve their respective established scenes while clearing the left foreground for the separate bear. The source backgrounds were retained. Candidates were inspected before integration; contact sheets show improved floor contact in some scenes, while several other scenes still need placement and occlusion work.

The fictional venue selector uses four original local illustrations: `public/images/phase3/venue-hotel-v1.png`, `venue-restaurant-v1.png`, `venue-music-v1.png`, and `venue-outdoor-v1.png`. They were generated from the established stage image as a style reference, with prompts for respectively a ballroom, private restaurant, live-music venue, and outdoor garden; each requested a fictional, character-free purple-and-gold setting with no legible text. The images are flattened preview artwork, not actual venues or independently movable layers. They were inspected individually before integration; final visual acceptance remains with the user.

Three additional original generated backgrounds use the same stage reference and palette: `entrance-v1.png` (a check-in doorway and engineering props), `activity-v1.png` (cooperative paper-bridge table and three blank tickets), and `farewell-v1.png` (a winding-down hall without a clock). Prompts specified character-free fictional settings with no words, neon or wedding styling. All three were inspected before integration. They are flattened backgrounds; the existing avatar layer has no scene-specific occlusion. In actual screenshots it floats above the scene on mobile and overlaps foreground furniture on desktop, so environmental integration remains open.

`entrance-v2.png` is a generated edit of `entrance-v1.png` that preserves the entrance and lighting while clearing the left foreground for the separate bear. The original was retained. It improves desktop floor contact in that scene; a single-background mobile treatment also gives the bear floor contact in the entrance. The other scenes still need scene-specific integration and the mobile treatment fades to a solid dialogue area.

Event dress-code choices use six small code-drawn garment sketches in the established palette, with a single mobile column and a three-column desktop grid. They illustrate survey choices rather than modifying the bear or its selected outfit. They are simplified icons; user visual acceptance remains pending.

Retain the established bear and warm illustrated scenes. The current Phase 3 removes the avatar portrait frame and adds modest layered garment refinements; full environmental character integration, pose work and garment fit are still open. Sample popularity lists are marked as illustrative and must not imply actual peer votes. Final artwork acceptance belongs to the user.

Continuation: `public/images/phase3/exploration-v1.png` is an original generated, character-free exploration-room background. The existing stage art was the style and palette reference. It depicts the photobooth, quiet seating, karaoke stage and an engineering activity table. It is a flattened background, not independently animated scenery; avatar placement and ten distinct environments remain incomplete. A clipped base-image layer brings the bear's forearms above clothing while retaining the same fur filters; five desktop outfits were inspected, but garment tailoring remains unfinished and requires user review.

The suit and Party Handsome layers now use separate trouser and upper-body paths, curved collars and seam details. The evening gown has a longer hem and additional folds; Party Glam remains a short lavender A-line dress with subtle bow, highlights and small sleeves. These are code-native layers aligned to the approved body, not replacement character images. A browser-rendered contact sheet is `screenshots/resume-avatar-contact-sheet-v3-desktop.png`; exhaustive combination fit and subjective acceptance remain open.


## Master mission continuation, 2026-11-29

The bedroom transition includes a code-rendered fictional poster using the existing avatar renderer and theme; it hides the separate scene avatar while the poster is shown to avoid presenting two bears. It is a functional preview, not an exportable finished poster. Its visual quality and placement require browser inspection and user acceptance. No new artwork or external fonts were added.

Results continuation, 2026-12-01: the private poster retains the existing selected bear and purple-gold presentation. A separate sharing preview reuses the same avatar with only the fictional persona; no name or free-text response is placed in it. The Night Recap uses a distinct dark-purple and gold treatment inside the Memory Book. These are local UI compositions, not new illustrations or automatic image exports; human visual review remains necessary.

## Concert and Treasurer continuation

The concert uses the existing local stage artwork as a wide environment, hides the floating full-body avatar there, and places a smaller stage panel with a brief light reveal around the existing genre and performance choices. Reduced motion disables the reveal. The Treasurer interaction places the existing budget band and warning on a paper receipt beside a decorative calculator; no numeric price is inferred. On both scenes the separate bear is hidden instead of being floated over furniture. These are partial scene-specific treatments; the concert remains a question panel without a fictional performer illustration and other scene compositions, garment fit, and user art approval remain open.

## Hub and concert board continuation

The concert board no longer embeds another copy of the stage image; it reuses the existing background as the one stage environment. The post-game hub uses the approved layered avatar and the existing palette. Its controls and persona preview remain a simple panel, and Free Roam reuses the existing zone art. User acceptance, complete cinematic scenes, and full clothing tailoring are outstanding. A fixed SVG gradient ID for Party Glam was replaced with a per-renderer ID to prevent multiple avatar instances from sharing a conflicting gradient; all 400 configurations remain supported.

## Fictional concert emcee variant

`public/images/phase3/concert-emcee-v1.png` is an original generated edit of `scene-stage-floor-v1.png`, with a small fictional student emcee placed on the existing stage. The supplied 2D cartoon reference was used only for character rendering; the existing scene was used for composition and palette. The original empty stage is retained. Two earlier transparent sprite candidates and an attempted halo-removal edit were rejected because the glow and rendering were incompatible. The integrated variant is flattened, so the emcee cannot be independently posed or animated. Desktop and mobile captures `screenshots/performer-green-v3-20261129-skip-concert-desktop-chrome.png` and `screenshots/performer-green-20261129-skip-concert-mobile-chrome.png` were inspected: the character is visible with plausible stage contact, while the dialogue panel is still long and needs design work. User art approval remains pending.

## Fictional Treasurer scene variant

`public/images/phase3/treasurer-v2.png` is an original generated edit of `treasurer-v1.png`, using the supplied cartoon reference for character rendering only. It adds a fictional Treasurer behind the existing foreground desk with hands near the calculator and papers. The prior background remains available. The new image is flattened; character reactions and pose changes are not independent layers. The mobile and desktop captures `screenshots/treasurer-green-20261129-skip-treasurer-{mobile,desktop}-chrome.png` were inspected: the character and controls are visible, but the long interaction panel and overall Treasurer gameplay remain incomplete. User art acceptance is pending.

### NPC artwork limitation, 2026-11-29

A new transparent full-body photographer candidate was generated using the existing zone and supplied style reference. The output had a diffuse purple halo and a rendering style too polished for the approved scene, so it was rejected and was not added to the repository. The six named zone friends currently exist as text and callbacks, not reusable illustrated characters. Clean transparent, consistently scaled full-body sprites with compatible expressions and poses are still required; flattened scene characters cannot provide independent reactions. Existing approved artwork is preserved.

### Entrance and dining stage slice (2026-11-30)

The entrance and dining scenes now have a separate stage for the existing layered avatar. Desktop arrangements put the interaction surface on opposite sides, while mobile retains a readable surface below the venue. A first dining capture placed the character over a foreground table; positioning was adjusted toward the open floor. These changes do not yet provide scene-specific foreground occlusion, redesigned garments, independent NPC art, or a complete visual-novel dialogue composition. Existing emcee and Treasurer characters remain flattened; prior haloed NPC candidates remain rejected.

### All-scene stage fallback, 2026-11-30

The environmental stage now supplies a separate composition for every main scene, retaining existing local illustrations. When the available image already contains the emcee or Treasurer, the standing bear overlay is omitted. Bedroom, journey and reveal also omit the generic standing avatar where there is no convincing floor placement. This fallback avoids an unsupported floating character; it is not a substitute for approved, layered character artwork. Captions still look repetitive on mobile and existing art lacks independent foreground occlusion and complete garment fit. No rejected haloed NPC artwork was integrated.

Persona update 2026-12-02: `public/images/phase3/persona-portraits-v1.png` is an original locally stored twelve-tile mascot sheet in the approved purple-gold palette. Each persona uses its own animal portrait and prop; the separate player bear retains its selected layers. The sheet is displayed as a cropped grid tile in the result card, session collection and privacy-limited PNG export. It awaits user visual acceptance.

### Garment and grounding continuation, 2026-12-02

The approved bear, palette and five outfit designs remain unchanged. The composited forearm layer now uses curved contours in the existing 1024×1536 coordinate space rather than a rectangular crop; the scene contact shadow is aligned with the visible feet. A focused Chromium path and customized PNG were inspected. This is an incremental fit correction, not finished bespoke garment artwork: sleeve attachment, necklines, cloth drape and front/back garment layering still require visual design and review for all five outfits. The scene backgrounds are flattened; reliable furniture occlusion and independently reacting NPCs require clean, registered foreground and character layers. The earlier generated overlay with halo remains rejected.

### Visual polish overhaul on `visual-polish` branch, 2026-12-02

- **Five-layer `AvatarRenderer` (`1024 × 1536`):** Redesigned all five outfits (`casual`, `formal`, `handsome`, `gown`, `glam`), four expressions, and four accessories using measured pixel silhouettes of `bear-base.png`. Added `data-layer="garment-sleeves"` after `data-layer="forearms"` so sleeves and off-shoulder straps wrap naturally over the bear's outer arms with cast body/cuff shadows, full-width tailored trousers/skirts, and aligned 3/4 facial expressions.
- **Ten distinct scene compositions (`SceneStage` + `dream.css`):** Added per-scene `data-layer="atmosphere"` lighting, edge-only `data-layer="foreground"` bokeh/starlight accents, and ten distinct `data-scene-theme` dialogue/interaction card skins (`bedroom-desk`, `shuttle-window`, `grand-entrance`, `banquet-hall`, `festival-hall`, `concert-stage`, `craft-lounge`, `treasurer-desk`, `twilight-farewell`, `poster-epilogue`). Rebalanced mobile scenic viewport framing (`auto 345px` top-aligned) so the bear stands directly on the lit room floor rather than floating above a dark cutoff.
- **Specialized interactions, Dressing Room, Results & PNG Export:** Replaced raw emojis in `VenuePlanner` and `PartyInteraction` (drinks) with custom inline SVGs; upgraded the Dressing Room vanity spotlight, fur swatches, VIP gold-foil Guest Pass, Personality Card, Dream Party Poster, Optional Activity zone banners, 8 distinct Post-game Hub cards, compact 3-column mobile Memory Book grid, and starry double-framed 1200×800 local PNG exports. Human visual acceptance remains pending.

### Immersive visual adventure & character-driven redesign, 2026-12-02

- **Scoped design system (`src/features/shared/en66-theme.css`):** Unified Thai UI typography, surface glass, gold/lavender tokens, and playback controls across Opening, Phase 2, and DreamGame without modifying homepage (`/`) typography.
- **Opening chat & Guest Pass:** Cropped the baked-in empty bottom panel on `cinematic-{desk,bed,phone}.png` via CSS cover positioning, added illustrated `NpcAvatar` speaker badges and 3-dot typing indicators, and redesigned the Guest Pass as a notched collectible ticket (`ADMIT ONE · NO. EN-066`) with `pass-reveal` animation and non-admission disclaimer.
- **Animated bear poses & reusable NPCs:** Added `BearPose` (`stand`, `wave`, `talk`, `eat`, `drink`, `dance`, `sit`, `cheer`, `walk`, `think`) with anatomically aligned `data-layer="pose-props"` to `AvatarRenderer` and created `src/features/story/npc-sprites.tsx` (`NpcAvatar` + full-body `NpcSprite` for all 6 zone friends, cohort hosts, emcee, and Treasurer).
- **Live theme & world-reactive props:** Added `ThemeStageOverlay` and `ThemePreviewCard` (`src/features/story/theme-stage.tsx`) plus `WorldReactiveProps` (`journey`, `drinks`, `concert-lights`, `energy-booths`, `farewell-memories`), beverage serving bar glasses, live Treasurer calculator LCD, and zone NPC resolution cards. Human visual acceptance remains pending.

### Regression scope, 2026-12-02

The homepage retains its checkpoint type stack; registration and dream screens retain the visual-polish stack. Playback remains outside the scrollable narration on compact viewports. Flattened furniture occlusion and independently posed NPC artwork remain deferred: the source scenes lack separately registered foreground and character layers, and addressing them requires suitable clean artwork and user review.

### Scene-by-scene V1 status

The user rejected the prior immersive scene redesign; prior code-level or screenshot-based completion claims are superseded. Preserve the accepted homepage, opening chat and Guest Pass. Scene 1 now places the existing calendar in a separate stage layer, but the standing master bear cannot produce a true seated silhouette and the flattened bedroom has no registered desk foreground. Required assets include a seated bear compatible with every existing fur, outfit, expression and accessory, separately articulable arms and hands, and a registered desk/chair/laptop/phone foreground. Do not substitute a bobbing standing sprite for those assets. Remaining scenes require their own approved compositions and motion evidence; subjective acceptance is pending.

### Character rig prototype

The isolated playground is a technical review tool, not an approved art direction or a completed rig. It displays the existing provisional human sprite (previously rejected for the immersive scenes) for a limited arm-pivot and blink experiment. No character identity, garment, or approved homepage artwork has been replaced. The desk/chair test shapes are not final illustration or proof of seated contact. Proper pose-specific layered bear garments and compatible authored human artwork remain required.

The 2026-12-03 modular bear is an exploratory vector reconstruction, not approved character artwork. Side-by-side captures reveal differences in face/body proportions, texture, garment detail and seated contact; the simplified rigid leg and shoulder joints still need refinement. Preserve the original art and defer integration until user review.

### Pose-based direction

The user rejected the prior rigid modular bear and full-body puppet approach. They are preserved as rejected experiments, not production character assets. The first generated seated bear candidate was rejected on inspection because its proportions diverged and its edges retained a halo. The detailed scene-by-scene status and future asset brief are in `pose-asset-inventory.md`. New pose artwork remains subject to user review.

### M3 travel and venue

The selected private venue now supplies the environmental image instead of an inset duplicate. The public-transit view reuses the existing interior; private travel and travelling with friends have schematic map markers rather than finished vehicle/interior illustration. Approved seated bear poses and transport-specific foreground artwork remain missing. No character asset was generated or replaced. Mobile composition and actual art acceptance require review.

### M4 theme-design continuation

The existing venue illustration is reused behind a scene-layer decoration overlay. Star, campus-memory, festival and minimalist variants use separate local vector objects; custom text retains neutral decoration and updates the sign. These vectors are provisional and require visual review for fit with the illustration. Existing entrance artwork is flat: there are no separate exterior, door-leaf, or interior foreground assets for a physically animated entrance. No character artwork was changed.

### M5 concert and ticket continuation

Existing concert and activity artwork is retained. Provisional vector spotlights, microphone/DJ silhouettes and a stage screen respond to choices. Ticket flights use a local ticket motif and measured screen positions; activity destinations remain simplified buttons, not illustrated stations. No character artwork or physical curtain movement was created. Approved action poses and independent stage/curtain layers remain missing.

### M6 treasurer and farewell continuation

The existing treasurer and farewell backgrounds remain unchanged. Budget display, a simple animated planning note, and a gallery of fictional zone imagery and text are scene-world objects. These are provisional overlays, not integrated authored desk or photographic keepsake assets; no photographs of characters or activities were invented. Character-specific memory art, separate receipt-printer layers and matching action poses remain unavailable.

### M7 planning continuation

The existing bedroom artwork underlies a local notification and a date-free calendar. The calendar remains a large UI board rather than a fully integrated desk object; the approved seated character and separate phone, laptop and desk-foreground layers remain unavailable. No character artwork was generated. The ticket in-flight keyboard focus is represented by a labeled outline while the single filled ticket moves.

### M9A extracted candidates

The five reviewed bear sheets and two cast sheets were cropped as complete figures and matted locally using macOS Vision; no generative edit or extra JPEG recompression was used. Alpha mattes were reviewed on dark `#292543` and light `#FFF6E8` contact sheets. The first tightly cropped sample retained an unwanted shadow; full-sheet thirds were matted instead, and Ton's crop was widened after his blueprint was clipped. The figures were placed, without upscaling, onto transparent 520×800 bear and 520×900 human canvases centered on a consistent 95%/96.7% bottom baseline. Seated contact is not verified. Edges and details need individual human artwork approval before production use. The approved friends-carpool image is used as a static arrival composition. Desktop preview places controls left so the friends remain visible; mobile still obscures part of them. The private-car image remains unapproved and excluded.

M9A.2: Gemini's prepared complete-pose illustrations and two casual frame proofs are available for isolated review. Their presence does not constitute approval of identity, edges, consistency, masks, accessories or animation. A supplied fur mask includes a clothing detail; it is not approved for recoloring.

M9A.3 enables a standing-only recolor proof and casual-standing accessories in the isolated playground. Mask and placement evidence is provisional; subjective acceptance and action-pose continuity remain open.

M9D.1 Photobooth uses the zone illustration as the single encounter environment, with the existing complete-pose actors and a separate compact dialogue/control surface. A single print uses the booth artwork only after the player selects photography; preview-only does not claim a photo was taken. Character scale, contacts, furniture occlusion, recolor speckles, and print realism remain open for visual review; the current staging is not an approved final composition.

M9B V2 booth uses a clean background with separately positioned camera/chest and a tabletop print with a normalized image slot. It is a composite of prepared artwork; face identity, sprite grounding, prop scale and recolor edges require user review.

M9D.2 uses the existing karaoke stage and dance-floor art with separate character and light layers. The former placeholder equalizer and geometric dance beams are hidden. Static authored singing/dance poses are not a substitute for an animated performance. Fine grounding, NPC movement, dialogue placement and user visual acceptance remain open.

M9D.3 remains a visual work in progress: retain the Game Zone bridge-table backdrop and warm lounge, but request separated furniture and choice-specific whole-pose art before treating table interaction or seated contact as complete. Decorative lighting is not character animation.

M9D.4 preserves the illustrated buffet and Khao's existing cake-bearing cast art. The oversized duplicate dessert overlays were removed. Static standing art and a baked-in buffet are interim composition, not validated eating, drinking, or tabletop interaction; see the six-zone asset backlog.

M9 V3 integrates selected NPC action illustrations in the existing zones; the casual singing/dancing frame sets are experimental pending motion and user review. Unsupported combinations retain existing resolution behavior. Cleanly layered seating and table occlusion remain artwork dependencies.

M9E planning adds the registered room/desk artwork to the existing calendar; the desktop and mobile actual-game captures show the bear placed at the desk, but the panel repeats the surrounding room artwork and mobile requires considerable scrolling. These remain composition limitations for visual review. No generated artwork or new character motion was introduced.


## M13.7A Story-First Mobile Presentation & Physical-iPhone Art Direction Rules (2026-12-07)

- **Separated Narration & Dialogue Hierarchy:** Scene introductions render environmental narration (`.story-beat-narration`) distinctly from character dialogue bubbles (`.story-beat-dialogue` with `NpcAvatar` and gold speaker label) and story callbacks (`.story-beat-callback`).
- **Natural Vertical Growth Over Internal Scroll Boxes:** Scene introductions, Departure, Farewell, and Final Dream Reveal (with `.dream-poster`) grow naturally with their content (`max-height: none`) rather than clipping inside fixed-height scroll boxes.
- **Mobile Safe Areas & Compact Upper-Screen Speed Overlay:** `viewportFit: "cover"` + `env(safe-area-inset-top/bottom)` protect progress headers from the iOS status bar and confirmation buttons from Safari bottom chrome; playback speed lives in a compact upper-screen overlay pill outside narration/question cards, paired with 44×44px SVG Pause/Play icon buttons.
- **Unified Illustrated Transport & Visible Venue Preview:** All transport modes (`public`, `private`, `friends`, `undecided`) share a consistent `16:9` illustrated frame (replacing the geometric private-car road map with an illustrated twilight right-hand-drive cabin and eliminating the `46vh` empty purple gap on `friends`); Scene 2 `venue` displays `VenuePreviewShowcase` above the Question Card on mobile.
- **Balanced Theme Grid & Simplified Activity Tickets:** Scene 3 `theme` uses a balanced 2×2 + full-width grid (`.theme-option-grid`) with zero orphan wrapping; Scene 7 presents `'คืนนี้อยากทำอะไรที่สุด?'` with 3 visible reversible ticket slots and no stamina jargon.
