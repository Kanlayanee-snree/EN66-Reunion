# Complete-pose asset inventory — 2026-12-03

Status is an implementation inventory, not user art acceptance. The existing standing bear is rendered by `AvatarRenderer` from the approved base and the actual outfit IDs `casual`, `formal`, `gown`, `handsome`, `glam`. It supports the four existing fur settings, expressions and accessories through that established composite. It is not a set of authored action frames. The hand-coded `ModularBear` and current full-body `NpcSprite` are REJECTED for the approved scene direction; neither is a valid replacement pose.

| Scene | Required complete poses | Existing environment / objects | Missing essential artwork |
| --- | --- | --- | --- |
| 1 bedroom | seated at desk; reading, typing | opening room, existing date-free calendar | selected-outfit seated frames; registered chair, desk and device foreground |
| 2 travel | seated travel | `travel.png`, venue images | compatible seated vehicle frames, window/seat foreground |
| 3 entrance | approach, greeting | entrance art, theme overlay | action frames, door foreground, matched human greeting poses |
| 4 dining | holding plate, eating, drinking | five original `food-*.png` images and buffet | outfit-specific interaction frames, counter foreground, drink vessels/frames |
| 5 exploration | zone-specific interaction | `floorplan-v1.png`, six `zone-*.png` scenes | matched bear/NPC action poses and scene foregrounds |
| 6 concert | listening, clapping, dancing, cheering | stage and emcee background | selected-outfit performance/reaction frames and reusable human frames |
| 7 activities | ticket handling, cooperation | activity floor | hand/ticket contact frames, station art |
| 8 treasurer | counter conversation | treasurer background | matched counter/seated poses and registered receipt/desk foreground |
| 9 farewell | wave, photo | farewell and zone images | selected-outfit farewell/photo frames and matched friends |
| 10 reveal | bedroom reaction | opening room | appropriate authored reaction pose |

The built-in image generator was tried once for a seated casual bear using `public/images/phase2/bear-base.png` as reference, with transparent output requested. Candidate `/Users/pangkanlayanee/.codex/generated_images/01a21c28-b9dc-7ea0-b95d-d232dc178c83/exec-8fde26c2-129d-4171-8252-2e9cda2f8e95.png` has alpha but a visible soft halo, enlarged head and changed proportions. It is REJECTED, not copied into project assets or referenced by the app. Prompt: full-body reference bear seated, bent legs and paws visible, plain lavender casual T-shirt, transparent background, no chair/props/text/glow, matching reference proportions and linework. More approved complete poses, clothing-specific variants, fur-only masks and consistent frame sets are MISSING; no invented artwork is treated as approved.

Recommended future asset delivery: transparent 1024×1536 PNG per pose/outfit/fur variant or validated fur-only masks, consistent foot/seat and face/accessory anchors, clean unglowing edges, with standing/seated/action pose frames explicitly matched to the five existing outfits. Verify against original on both backgrounds before registration; review likeness, silhouette and garment fidelity with the user. Proposed future paths `public/images/poses/bear/{outfit}/{pose}/{frame}.png` are a convention only, not existing assets.

Scene 5 now omits the provisional standing sprites during the exploration interaction. Character and NPC action poses remain missing; the zone's existing environmental images and temporary object effects do not satisfy those missing art requirements. The photo resolution currently uses the venue image, not an actual image of the characters.

M3: `travel.png` provides the public-transport interior. No approved private-car interior, friend-meeting/travel scene, seat foreground, or selected-outfit seated pose was found. The current private/friends visuals are schematic route objects; they are not those missing complete illustrations.

M4 entrance still lacks separate matching exterior, door-leaf and hall layers, as well as approved greeting poses. The current static illustration and provisional SVG decorations do not provide those assets.

M5: approved singing, dancing, cheering and ticket-handling character poses are unavailable. Independent curtain leaves, scene-specific stage-performance layers and illustrated station artwork are also unavailable; current effects use provisional vector stage objects and textual stations without character substitutes.

M6: separately layered receipt printer/desk foreground and consistent character-specific memory or greeting artwork are unavailable. Gallery illustrations represent fictional zone locations, not photographs of completed character actions. No character art was generated.

### M8–M9 handoff: remaining visual assets and defects

The user rejected prior character and exploration designs; keep rejected experiments isolated. Food/drink motion is accepted at preview level and travel interaction provisionally accepted, pending full visual integration. M1 exploration needs approved character/interaction art; M2 needs authored food/drink environmental integration; M3 needs private/friend travel compositions and seated-pose layers; M4 needs exterior, door and hall layers; M5 needs genre-specific stage art, curtain and illustrated activity stations; M6 needs an integrated receipt printer and truthful character-specific memory art; M7 needs matching seated bear poses, registered desk/phone/laptop foreground layers and an integrated planning-chat composition. The calendar, receipt and gallery still use prominent overlay panels; mobile compositions remain lengthy. Never infer visual acceptance from passing interaction tests.

### M9A asset preparation and missing-work priority

Fifteen experimental complete-pose PNGs are in `public/images/poses/m9a/`; six experimental static human PNGs are in `public/images/npc/m9a/`. Sources and dimensions are recorded in `pose-assets.ts`. A local full-sheet Vision matte produced acceptable candidates for review; light/dark contact sheets are `/private/tmp/en66-m9a-final-{light,dark}.png`. It is not a substitute for per-pixel artist acceptance. The chair and wand remain integral to their source poses. No seated-on-vehicle or seated-at-desk pose is inferred.

Prioritized requests: (1) verified per-outfit/per-pose fur-only masks preserving muzzle, outlines, cloth and texture for cream/dark/gray; (2) clean expression variants or face patches without original-eye duplication; (3) measured head/ear/eye/neck/hand/contact anchors and compatible front/back accessory overlays and occlusion masks for glasses, bow tie, flower and crown; (4) chair-free seated and natural scene-specific action poses with matching clothing; (5) Pim's approved upside-down sign and a complete photo-capture pose/composition; (6) foreground seat/desk cutouts and mobile carpool composition. Original reviewed private-car art remains experimental pending user approval. The separate Gemini staged folder also contains newer files created after the supplied list; those were not treated as approved source art.

### M9A.2 prepared complete-pose import (2026-12-04)

`m9b-prep-v1/asset-manifest.json` from Gemini's external staging directory describes 27 bear illustrations: five standing and star-wand variants, chair-free casual sitting, and eight daily/party actions in casual and formal. Local copies are under `public/images/poses/m9b/bear/`; the original 15 M9A candidates are preserved. The six human cast candidates plus three experimental Pim photo poses are under `public/images/npc/m9b/`. The local prepared manifest records dimensions and Gemini's proposed anchors, which are NOT independently approved. The new candidates, formal actions and Pim photo poses remain EXPERIMENTAL, not user-approved. Props, food, microphone, phone and clothing are baked into applicable images; they cannot be freely changed. See the external `m9b-expansion-catalog.md` and `m9b-prep-v1/asset-manifest.json` for source and frame provenance.

The supplied casual standing fur mask includes the shirt's star detail, so it cannot safely be used as a fur-only mask. Other masks and accessory anchors have not been independently checked pose by pose. No face patches or complete expression variants were found. Thus the M9B resolver supports only source light fur, original blank-like face and no accessory; missing selections stay selected and produce an explicit unavailable result. Do not add a global filter or assume that reported anchors have been validated. Gemini should supply verified masks excluding clothing, muzzle and facial features, expression variants, and per-pose accessory placement/occlusion evidence. Frame-specific fur masks and matching expressions/accessories are also needed for animation.

The local playground previews prepared poses and the casual wave/walk frames using the existing frame player. Animation remains experimental; walking is an in-place proof and visual motion consistency needs review. Scene previews, mobile carpool correction and personalized Photobooth integration are not completed in this continuation. The original gameplay avatar and exports are unchanged.

### M9A.3 customization proof (2026-12-04)

All 27 supplied masks were overlaid on their corresponding sprites in three inspection sheets `/private/tmp/en66-m9a3-inspection/masks-{1,2,3}.png`. The casual shirt-star leak was confirmed; other action masks include fine prop/contact areas requiring per-pixel review. Only the five standing masks are used, as an experimental proof. The local casual standing copy removes the mask inside image coordinates `(195,280)-(250,340)`, excluding the shirt pocket/star without changing the source. The other four standing masks are unmodified copies. A browser pixel check samples the corrected star, shirt, eye and fur, but is not exhaustive mask certification. Real desktop screenshots across all five outfits revealed no obvious large garment recoloring at the tested colors; exact edges remain subject to user review.

Supported prepared preview combinations: all five outfits × standing × four fur choices × blank expression × no accessory; casual standing also permits glasses, crown, flower or bow. These accessory placements are manually calibrated to casual standing, not validated for the other outfits or poses. All non-standing recoloring, all other accessory combinations, and non-blank expressions remain explicitly unavailable. Existing gameplay avatar, exports and Guest Pass remain unchanged. Do not conflate this with the existing 400 original-avatar combinations. Gemini should provide independently checked masks for every remaining pose including props and per-frame masks, authored expression replacements, and pose-specific accessory/occlusion placements; previous generic normalized anchor values were not sufficient evidence.

### M9A.4 full fur-mask/accessory calibration and initial gameplay integration (2026-12-04)

All 27 prepared bear poses and all 8 stabilized `casual` wave/walk animation frames now have locally audited, hole-filled, 1px-edge-refined fur-only masks under `public/images/poses/m9b/masks/` (eliminating the `casual` star-pocket leak and dark-fur light-edge halos) and pixel-calibrated `accessoryBoxes` / `supportedAccessories` in `prepared-pose-data.json` and `prepared-anim-data.json`.

- **Supported matrix (experimental pending user visual acceptance):**
  - **27 bear poses × 4 fur colors** (`light`, `cream`, `dark`, `gray`) × `blank` expression × `glasses`, `crown`, `flower` (all 27 poses) and `bow` (only `casual`/`gown`/`glam` open-neck poses; explicitly `MISSING` on `formal`, `handsome`, and neck-blocked poses `drink`, `eat`, `mic_cheer`, `phone`).
  - **`casual` `wave` & `walk` animations:** 4 fur colors × 4 accessories (`glasses`, `crown`, `flower`, `bow`) × `blank` expression using per-frame masks and anchors.
  - **6 reviewed human NPC cast sprites + 3 Pim Photobooth variants** (`public/images/npc/m9b/`).
- **Still unsupported (honest fallback / `MISSING`):** Non-`blank` expressions (`smile`, `curious`, `excited`) across all M9B poses; chair-free seated poses for `formal`, `gown`, `handsome`, `glam`; daily/party action poses for `gown`, `handsome`, `glam`; `casual` `type_desk`/`eat`/`drink`/`dance` animations and `casual/drink` star-pocket fix; activity-specific poses for `khao`, `note`, `ton`, `mek`, `prae`; foreground desk/seat occlusion cutouts.
- **Gameplay integration:** Shared `PreparedCharacter` (`src/features/character-playground/prepared-character.tsx`) is now used in `/character-playground` and integrated into Planning (`PlanningBoard`), Travel (`TravelEnvironment` + mobile friends-carpool framing fix), Dining (`FoodPlate` dessert-matched `eat`, `BeverageCounter` mocktail-matched `drink`), and Exploration (`ExplorationMap` with all 6 reviewed M9B NPCs + personalized Photobooth photo strip for compatible avatars, retaining `.zone-photo-unavailable` for unsupported selections). Existing `AvatarRenderer`, Guest Pass, and PNG exports remain unchanged.

M9D.1 remaining artwork: the cream recolor still shows pink-brown speckles and light edges in the previously inspected M9A.4 proof; no safe mask refinement was validated, and pre-existing masks were preserved. Need clean fur-only masks retaining texture/linework across poses, aligned booth foreground furniture/occlusion layers, camera/framing assets, a grounded capture pose for Pim and selected outfits, and expression variants. Existing flattened background contains furniture and camera that cannot occlude separate actors correctly. Current photo print uses the booth background and the prepared capture pose; it does not prove physically accurate staging or user approval.

### M9B V2 integration (2026-12-05)

The V2 package provides 47 bear entries, but only the four new chair-free seated outfits and three casual standing expression illustrations were imported, together with the four booth environment assets and five V2 standing fur masks. Existing V1 sprites/masks and eight animation masks remain in place, not overwritten. `smile` maps only to casual `stand_smile`, `fun` to casual `stand_excited`; the authored curious image has no matching avatar expression ID and is not selected. Sleepy, non-casual expressions, seated/action expressions and animation expressions remain unavailable. Remaining 13 action candidates and V2 action/animation masks were not individually accepted or integrated; rejected gown/type_desk, gown/eat and handsome/type_desk remain unavailable. Props and matching seating/foreground layers remain needed for travel. V2 masks and accessory placements remain experimental pending comprehensive per-pixel and human review. The photographed cream samples show reduced visible speckles but retain some fine edge artifacts.

M9D.2: casual/formal `mic_cheer` and `dance` complete poses exist, with V1 masks/anchors; other outfits and expressions do not necessarily resolve. No validated multi-frame singing/dancing sequence or matching moving Note/Prae poses were found. Request outfit-matched singing and dancing frames for gown/handsome/glam, compatible fur masks and accessory occlusion, grounded NPC performance/reaction poses, and separated stage/floor foreground layers. Existing illustrations are experimental and static; no action animation is claimed. The zone preview lacks an avatar and cannot by itself demonstrate player-art compatibility.

M9D.3 needs: separate lounge chair behind/foreground in the same camera perspective as all five chair-free seated bear outfits; compatible masks, expression/accessory anchors; table foreground plus whole-body bridge-building and cheering bear poses for all outfits; matching Ton and Mek action/reaction poses. Current Game/Chill use static standing poses (where compatible) and existing NPC art, not animated interaction. Lounge furniture and bridge table are flattened into their backgrounds.

### M9 Visual Integration — prioritized six-zone backlog (M9D.4)

1. Shared: validate all outfit/fur/expression/accessory masks and anchors for each whole pose; supply matching contact shadows and separated furniture foreground/occlusion layers. No pose should silently replace selected appearance.
2. Food Zone: separate buffet/table front and dining furniture at matching perspective; full-body sharing and menu-view poses for all outfits, matching fur masks and accessory/expression variants, Khao reactions and compatible food/utensil placement; eating/drinking frame sequences if animation is intended. Current Khao artwork contains a baked-in cake; it is fictional encounter scenery, not a planning vote. No validated dynamic prop or table contact is available.
3. Game Zone: table/stool foreground, bridge-building and cheering bear and Ton reaction poses; desktop stool currently intersects Ton.
4. Chill Zone: chair back/front compatible with the five chair-free seated outfits, plus Mek conversation/quiet reactions; current bear stands to avoid unsupported seating.
5. Karaoke: outfit-matched singing frames, microphone and audience reactions, foreground and masks; Dance Floor: authored coordinated bear/Prae dance frames and floor foreground; static poses and changing light are not character animation.
6. Photobooth: validate edge halos, fur masks and accessory alignment across supported configurations, ensure foreground and photo composition do not overlap furniture or controls. Review actual captured output and Memory Book together.

V1/V2 prepared local manifests and retained sprites remain experimental. No completed V3 package was located in the searched Projects, Downloads, or temporary directories (depth 3); this is not proof that none exists elsewhere.

### M9 V3 integration and precise V3.1 request

V3 package at `.gemini/antigravity/brain/495407b8-63f1-4626-89b6-7dfc34a90baf/m9b-prep-v3/` was inspected. Seven standing NPC assets were imported under `public/images/npc/m9b-v3/`: note/offer_mic, note/sing_cheer, prae/invite_dance, prae/quiet_listen, ton/paper_bridge, ton/cheer_build, khao/share_dessert. V3 casual sing/dance four-frame sequences and their masks were imported under `public/images/poses/m9b-v3/`; playback is restricted to casual/blank/light/none until masks and anchors are visually validated. Existing V2 stand_excited maps to the canonical fun expression; curious remains unavailable. V3 handsome/glam party bear poses exist but were not integrated or individually validated in this iteration and must not be treated as missing artwork. Mek/seated_relaxed exists but needs compatible seating. Rejected glam/eat and glam/dance were not imported.

V3.1 artwork request (unresolved source art, not a request to regenerate supplied V3 poses):
- `game_table_fg`: transparent front/occlusion layer aligned to the existing `zone-game.png` table and stools at its original camera perspective; bottom/foot contact anchors for Ton and bear.
- `chill_sofa_fg` and seat back: aligned to `zone-chill.png`, with seat-contact and foot-baseline coordinates for chair-free `sit_chairfree` bear and `mek/seated_relaxed`.
- `glam/dance`, `glam/eat`, `gown/eat`: whole-body outfits preserving their exact bodice, sleeves and distinctive details; matched fur masks and accessory/foot anchors. Previous candidates were rejected for outfit drift.
- `casual/drink`: corrected fur mask preserving the shirt pocket/star, with prop and accessory occlusion anchors.
- `casual/stand_sleepy`: canonical sleepy expression matching the approved standing face and outfit, with fur mask and face/accessory anchors.
- `eat` and `drink` frame sequences for compatible outfits: stable body/foot registration and actual hand-to-mouth or hand-to-glass action, per-frame fur masks and prop/accessory occlusion; no substitutes for validated still poses.

### M9 V3.1 and consolidated V3.2 request

V3.1 package foregrounds are source-coordinate cutouts, not generic overlays. The Game and Chill registered compositions use source-aligned SVG coordinates and the supplied table/sofa layers; Chill is gated by a resolvable exact seated avatar. Five previously available V3 whole poses were added for light fur, blank expression, and no accessory: handsome/dance, handsome/drink, handsome/eat, handsome/mic_cheer and glam/drink. The supplied glam/mic_cheer depicts an open smile rather than the selected blank face, so it is not treated as a blank-expression asset. New masks and anchors have not been validated for additional colors/accessories; existing V3 singing/dance frames remain restricted to light/none. No new animation acceptance is claimed.

Single V3.2 **missing or defective source art** request:
- Corrected `glam/mic_cheer` with canonical blank face, matching lavender puff sleeves and bow; full-body RGBA, 0–1 foot/face/accessory anchors and aligned fur mask; Karaoke.
- `glam/dance`, `glam/eat`, `gown/eat`: matching approved garment silhouettes, props and blank face, transparent complete poses, aligned fur masks and accessory anchors; Dance/Food.
- `casual/stand_sleepy` and compatible sleepy variants, preserving the selected outfit and accessories; canonical expression support.
- `casual/drink` with untouched shirt star, correct fur-only mask and cup/hand occlusion; dining.
- Build/cheer whole-bear poses for all five outfits with aligned anchors/masks; Game Zone. Existing V3.1 `game_table_fg`, `chill_sofa_fg`, `planning_desk_fg`, and `shuttle_seat_fg` exist and should not be regenerated.
- Stable multi-frame eating/drinking and non-casual singing/dancing only if those actions are required, with per-frame costume, prop, fur and accessory registration; Food/Karaoke/Dance.

V3.1 planning foreground exists but its actual scene integration is separate engineering work. The shuttle foreground is now integrated in the public-transport environment and still needs actual-game visual verification. Neither asset should be regenerated. All visual and human acceptance remains pending.

### M9B V3.2 & M10 Primary Frontend Integration (2026-12-06)

- **V3.2 customization unlocked:** All 5 V3 blank-expression party poses (`handsome/{eat,drink,mic_cheer,dance}`, `glam/drink`) and `casual` `sing`/`dance` animations now resolve across all 4 canonical fur colors (`light`, `cream`, `dark`, `gray`) and calibrated accessories (`glasses`, `crown`, `flower`, plus `bow` on `dance`) using V3.2 verified fur masks and calibrated `sing` glasses Y-anchors.
- **Honest expression reclassification:** `glam/mic_cheer` (`/images/poses/m9b-v3/bear/glam/mic_cheer.png`) is registered strictly as `mic_cheer_fun` for `expression === "fun"` (4 fur colors + `glasses`/`crown`/`flower`); `glam/mic_cheer` with `expression === "blank"` remains `MISSING`.
- **Planning Desk & Shuttle:** Eliminated the duplicated planning-room background image behind `.planning-registered-scene` and tightened mobile calendar spacing.
- **M10 Collectible Personality Cards & 4:5 / 9:16 Exports:** Redesigned `PersonalityCard` with the actual persona illustration (`PersonaPortrait`) as the large gold-ringed collectible hero and the customized bear as a non-overlapping companion badge. Upgraded `ResultSharePreview` and `result-export.ts` to support both **4:5 feed (`1080×1350`, default `en66-{kind}.png`)** and **9:16 story (`1080×1920`, `en66-{kind}-story.png`)** privacy-safe client-side PNG exports.
- **Remaining optional art enhancements (non-release-blocking):** `casual/stand_sleepy` (4th expression), `glam/mic_cheer` blank face, `glam/dance`, `gown/eat`, `glam/eat`, `casual/drink` star-pocket fix, `gown/type_desk`, `handsome/type_desk`, Game Zone bear build/cheer poses, and non-`casual` animation expansion.

M9E: the existing V3.1 `planning_desk_fg` is now imported and registered to the original room, behind the unchanged calendar interaction. Existing desk/seated poses are used only when the selected appearance resolves; otherwise the original layered avatar provides a standing fallback. The public shuttle layer is present but its actual-game appearance has not been verified: `transport` is an optional question excluded by `nextQuestion`'s essential-question route. This is an engineering/routing and verification gap, not a request to regenerate the foreground. Existing V3.2 source-art backlog remains unchanged.

### Global Avatar Renderer Unification & 400-Combination Coverage Matrix (2026-12-06)

`AvatarRenderer` (`src/features/avatar/avatar-renderer.tsx`) and Canvas PNG export (`src/features/story/result-export.ts`) now resolve M9B complete-pose artwork (`PreparedCharacter`) first across the entire app (Dressing Room, Guest Pass, Planning, Travel, Main-Story `SceneStage`, Entrance Encounter, Exploration, Photobooth, Postgame Wardrobe, Memory Book, Personality Card, Dream Party Poster, and 4:5 / 9:16 PNG exports), with scoped SVG `<filter>`/`<mask>` IDs (`prepared-character.tsx`) preventing multi-snapshot filter collisions.

| Outfit | `blank` (4 fur × accessories) | `smile` (4 fur × accessories) | `fun` (4 fur × accessories) | `sleepy` (4 fur × accessories) | Complete-Pose Subtotal (`stand`) |
| --- | --- | --- | --- | --- | --- |
| `casual` | 20/20 (all 5 acc) | 20/20 (all 5 acc) | 20/20 (all 5 acc) | 0/20 (`MISSING`) | **60 / 80** |
| `formal` | 16/20 (no `bow`) | 0/20 (`MISSING`) | 0/20 (`MISSING`) | 0/20 (`MISSING`) | **16 / 80** |
| `gown` | 20/20 (all 5 acc) | 0/20 (`MISSING`) | 0/20 (`MISSING`) | 0/20 (`MISSING`) | **20 / 80** |
| `handsome` | 16/20 (no `bow`) | 0/20 (`MISSING`) | 0/20 (`MISSING`) | 0/20 (`MISSING`) | **16 / 80** |
| `glam` | 20/20 (all 5 acc) | 0/20 (`MISSING`) | 0/20 (`stand` `MISSING`; 16/20 in `mic_cheer`) | 0/20 (`MISSING`) | **20 / 80** |
| **Total** | **92 / 100** | **20 / 100** | **20 / 100** | **0 / 100** | **132 / 400** |

All 268 unsupported combinations fall back honestly to `data-avatar-renderer="legacy-layered"` without silently mutating the player's selection. Closing the remaining 268 combinations requires authored complete-pose sprites for `sleepy` (all 5 outfits) and `smile`/`fun` (non-`casual` outfits) once image-generation quota resets.
