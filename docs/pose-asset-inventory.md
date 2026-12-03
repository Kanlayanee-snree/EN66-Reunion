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
