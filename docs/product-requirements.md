# Product requirements

## Purpose and boundaries

“EN66: คืนนี้มีเรื่อง” is a mobile-first fictional reunion adventure and preference study for roughly 501–800 Engineering cohort 66 students at Thammasat University. The result may inform an attendee-funded reunion after examinations/final projects. It is not a reservation, confirmed event, prize promise, or artist booking.

Phase 1 provides a local introduction: a post-project room, a message from a future group chat, an invitation, and a boundary before future registration. It collects no name, major, student-ID suffix, survey result, identity, or analytics.

Phase 1.1 follows five beats: submit the fictional final project, the first night without deadlines, a future group chat, a mysterious invitation, and a decision to imagine the reunion. Both sets of three narrative choices converge; they are not survey questions.

Phase 1.2 presents the conversation in a responsive panel with ordered automatic playback, pause/resume, speed selection and safe skips. Playback stops at fictional submission, notification, invitation, narrative choices and the registration boundary. The story text is immediately visible; controls remain keyboard accessible.

Phase 2 locally requests name/nickname and a provisional major. An optional Lucky Draw interest toggle asks for exactly four student-ID digits as a string; disabling it clears those digits. This is a fictional, in-memory preview, not registration for an event or an actual draw. The pass shows name, major and the configured bear, never ID digits. The five dressing-room outfits are avatar cosmetics and are not Q5 or any other survey answer. Party Glam is a short lavender A-line dress with bow details; its reaction is “วันนี้ขอสวยไว้ก่อน เรื่องอื่นค่อยว่ากัน”.

Phase 3 replaces the provisional major catalog with the approved eleven options, in the order in `registration.ts`; there is no Other option. The local draft has ten fictional scenes, 29 catalog questions (18 essential, ten additional skippable story questions including one conditional on artist input, and one postgame suggestion), four selected short encounters and a completion boundary. The event is fictional and fixed at 18:00–22:00. The implementation is not yet the complete Phase 3 experience; see handoff. The precise implemented wording, options and limits are in [the question catalog](phase3-question-catalog.md).

Future Dream Party Board (approved concept, not implemented): interactive word clouds, bubble boards, sticker walls, and question-appropriate visualizations showing all options, percentages, and respondent counts.

## Approved story baseline

| Act | Beat | Core question(s) |
| --- | --- | --- |
| 0 | Mysterious invitation from “EN66 Official (มั้ง)”; future registration explains privacy and conditional prize eligibility. | Future inputs: full name, major, last four student-ID digits (string only; not authentication). |
| 1 | Group chat wakes up. | Q1 initial reaction; Q2 timing after exams/projects, short break, before work, or flexible. |
| 2 | Mysterious shuttle. | Q3 hotel ballroom/outdoor festival/event hall/campus; Q4 location and transport. |
| 3 | Pretending to be rich. | Q5 gala/smart casual/retro/workshop shirt/fancy dress/unrestricted. |
| 4 | Party doors open. | Q6 first activity: food, photos, friends, stage, prize registration, or seat. |
| 5 | Food war. | Q7 food format; Q8 beverage, with non-alcoholic options and separately paid alcohol only where legal. |
| 6 | Lights out; concert stage. | Q9 up to 3 genres; Q10 optional ranked dream artists up to 3; Q11 famous artist/cover band/DJ/student/no concert. Never imply a booking. |
| 7 | Activity inventory. | Q12 spend three energy tickets across concert, photo booth, awards, lucky draw, engineering battle, meme cinema, open mic, chill zone. |
| 8 | Optional funny random encounters. | Friendship, unfamiliar classmates, university life, light fictional romance; never real crush identity. |
| 9 | Treasurer calculator boss. | Q13 comfortable ticket budget; Q14 maximum; Q15 feature sacrifice; Q16 extra willingness for favorite artist. |
| 10 | Fictional dream-party poster. | Summary only. |
| 11 | Fiction might become real. | Q17 conditional attendance intent; Q18 up to 3 attendance factors; clearly not reservation. |
| 12 | Personality reveal. | Behavioral scoring only: หนูกินงบ, แมวคอแตก, หมึกทุกภาค, คาปิแบตหมด, แรคคูนสายลุ้น, กบสร้างคอนเทนต์. |
| 13 | Private Mystery Pass and teaser. | No admission, prize, or event guarantee. |

Budget choices: up to THB 300; 301–500; 501–700; 701–1,000; 1,001–1,500; 1,501–2,000; above 2,000; unsure/not ready. Never shame financial choices.

After the story unlock only Random Encounter, opt-in cross-major Connection System, and Avatar Studio. Event-day-only: QR check-in, cohort missions, shared projector avatars, live reactions, lucky draws, Final Frame. Standalone arcade mini-games are excluded.

Current local results: the six existing persona labels are derived from fictional actions only, with an explanation and deterministic ties. The private poster precedes the real-attendance question. A distinct sharing preview excludes registration information and all planning responses; it is available for manual capture and performs no upload. Night Recap and the Memory Book remain session-only. Persona mapping and subjective presentation require user review.

2026-12-02 update: the privacy-limited share view can download local PNG versions of the Personality Card and Dream Party Poster. Optional fictional Connection and Random Encounter activities are available in the post-game hub; they do not match real people or change the planning response. Their session achievements are retained in memory only. No additional personas have been approved or added.

## Unconfirmed decisions

- Official Engineering cohort-66 major list and eligible population.
- Prize rules, eligibility, funding, terms, and legal review.
- Identity-verification approach; ID suffix cannot authenticate anyone.
- Event feasibility, ticket price, artist, venue, alcohol policy, date, and organizer authority.
# Phase 3 completion update

System text and questions should address the player as คุณ; natural character dialogue can use เรา, แก and nicknames. Theme is required editable free text, with “ไม่เจาะจง” supported. Its ranked suggestion heading is “เพื่อน ๆ คุณสนใจสิ่งนี้”. Artist suggestions follow the same editable pattern. Local lists are explicitly sample data, never actual responses; actual rankings require a future approved source and respondent counts. The current prototype has no backend or transmission. See the handoff for incomplete acceptance criteria.


Approved update 2026-12-02: the personality catalog contains twelve named personas and supersedes the six initial personas in the earlier table. Scoring and evidence use fictional actions and explicit relationship choices only; wildcard requires demonstrated balanced diversity. See `game-design.md` for names, identifiers, tie-breaking and exclusions. Completed-run discoveries are collected in memory only.

Scene-by-scene Game Design V1 supersedes prior visual completion reports. The approved ten-scene specification requires environmental interactions, distinct compositions and authored character actions. Moving the planning calendar out of the question surface is only a partial implementation; it does not satisfy the seated desk scene or the rest of the approved specification.

The pose-based overnight mission supersedes the rigid modular animation approach. Complete authored character poses must preserve the selected outfit and character identity; missing poses must be explicit and cannot silently fall back to another outfit.

The six optional exploration zones now expose explicit arrival, setup, choice, consequence and resolution beats. Their action is saved through the existing story model only at the resolution transition; leaving early retains a visit but does not invent a completed action. The user may return to the map at any beat. The visual interactions remain incomplete relative to V1.

M2 continuation: food transfers and an experimental beverage counter use the existing food and beverage answer IDs. The beverage illustration represents the most recently selected answer; the question remains multi-select. This is an interim presentation pending visual acceptance and the complete approved counter composition.

M3 continuation retains the four private venue choices plus unsure, and the existing public/private/friends/unsure travel values. Venue imagery represents fictional examples, not actual bookings. The scene currently uses a selected venue environment and a short arrival effect; exact future transport art remains unavailable.

M4 in progress: theme text remains editable with explicitly labeled sample suggestions, and controls a provisional visual overlay on the selected fictional venue. The complete animated entrance and story confirmation reveal remain outstanding.

M5 in progress: concert and three-ticket selections retain their existing answer contracts and are visualized in the stage. Artist names remain fictional and unbooked. Dedicated stage reveal and illustrated ticket stations remain incomplete; ticket animations do not determine saved answers.

M6 continuation: a simulated budget note reflects only confirmed valid budget bands, is not a payment request, and disappears when the dependent answer is reopened. The farewell gallery distinguishes zone visits from recorded activity choices; it is in-memory and does not alter survey or personality rules. Scene art and motion remain subject to visual review.

M7 continuation keeps the actual period/day catalog and fixed fictional 18:00–22:00 schedule. A confirmation stamp represents availability preferences only, not a selected event date. The planning preview links to the existing opening chat; an integrated planning chat and authored desk interaction remain incomplete.

M9A preparation does not change the four fur colors, four expressions, five accessories or five outfits. Experimental sheet-derived pose candidates currently support only original light fur, blank face and no accessory; unsupported choices remain selectable and are reported missing in the experimental viewer. No gameplay or export customization is downgraded.

## M13.4 catalog reconciliation

The previously stated total of 30 was not supported by an enumerated 30-ID catalog. The canonical local catalog contains 29 IDs: 18 essential, ten additional skippable questions in the story, and one postgame suggestion; all are accessible in the postgame editor subject to eligibility. No replacement question or scoring change was added. See `m13-4-readiness.md`.

## M13.7 approved question changes (supersedes prior count and routing)

There are 26 active catalog IDs after retiring `diet`, `facilities`, and `atmosphere`. Remove active uncertainty choices and optional-question skip buttons, while retaining explicit none/no-preference and privacy-sensitive decline. Chinese cuisine is a distinct food choice; vegetarian cuisine is retired without remapping. Keep suggestions optional and artist-premium conditional. Automatically continue after completed story beats and confirmed answers; paused playback must not advance. The older M14 29-ID draft is historical, not an active implementation contract.
