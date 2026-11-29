# Art direction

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
