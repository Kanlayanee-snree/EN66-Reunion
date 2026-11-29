# Game design

The game uses a data-driven sequence of content definitions, survey rules, navigation, scoring, and avatar configuration. Player-facing copy is Thai; technical identifiers are English. Comedy is light, inclusive, and never makes budget/financial status part of persona scoring.

The original Phase 0 stopped at the invitation. The current incomplete local prototype includes an opening, registration, customization and ten fictional scenes. The original 18-question baseline is preserved in [product requirements](product-requirements.md); the implemented Phase 3 question mapping is in [the current catalog](phase3-question-catalog.md).

Future scoring is behavioral, based only on voluntary gameplay choices. The six initial personas are the approved names in the requirements. Unknown answers remain unknown; no response should be invented. Random encounters are optional; connection requires clear opt-in.

The current provisional implementation maps the highest nonzero signal as follows: social and teamwork → หมึกทุกภาค; adventure → แรคคูนสายลุ้น; music → แมวคอแตก; foodie → หนูแดกงบ; chill → คาปิแบตหมด; creativity and sentimental → กบสร้างคอนเทนต์. The second-highest nonzero dimension is retained as a secondary trait; the fixed dimension order resolves ties. These associations are provisional and not a diagnosis. The food persona is based on fictional food-related choices, never the player's budget. No classification is produced without a signal. Financial, diet, travel, registration and attendance fields are excluded. Full narrative scoring and user acceptance remain outstanding.

Provisional achievement eligibility is derived afresh from recorded fictional actions: any encounter moment, a shared moment, visiting Photobooth, visiting three zones, selecting a cross-major activity, and choosing a quiet break. Repeated visits do not add duplicate achievements. These are data-contract flags only; the future achievement presentation and final catalog remain unimplemented.

The fictional relationship projection separately records the entrance connection, whether the fictional greeting occurred, and the cooperative choice (old friend, new friend, imagined person, random partner, cheering, or none). Cheering does not invent a partner. The projection is recalculated from in-memory state and included in the future recap; it is not a real-world relationship or a complete relationship progression system.
