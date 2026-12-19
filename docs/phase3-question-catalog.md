# Phase 3 planning catalog

> M22 ใช้ 23 active / 27 IDs รวม Zone กับตั๋วใน energy ดู [ตารางรายข้อและเงื่อนไข](m22-party.md) ส่วนรายการด้านล่างเก็บไว้เป็นประวัติ

Source of truth: `src/features/story/dream.ts`. Answers are temporary in-memory game state; no data is sent or stored. This catalog describes the current prototype, not an approved real-world survey or event.

## 1. สงครามหาวันว่าง

- **period** — ช่วงไหนสะดวกที่สุดสำหรับคุณ? Type: single. Options: หลังสอบ / หลังจบโปรเจกต์ / ได้ทั้งสองช่วง / ยังไม่แน่ใจ.
- **days** — คุณสะดวกวันไหน? Type: multi, maximum 5. Options: จันทร์–พฤหัสบดี / ศุกร์ / เสาร์ / อาทิตย์ / ยังไม่แน่ใจ.

## 2. ออกเดินทาง · 17:30

- **venue** — คุณชอบสถานที่แบบไหน? Type: single. Options: ห้องจัดเลี้ยงโรงแรม / ร้านอาหารเหมาทั้งร้าน / สถานที่แสดงดนตรี / พื้นที่จัดงานกลางแจ้ง / ยังไม่แน่ใจ.
- **area** — พื้นที่ใดเดินทางสะดวกสำหรับคุณ? Type: single. Options: กรุงเทพฯ ชั้นใน / กรุงเทพฯ รอบนอก / ปทุมธานี / พื้นที่ใกล้รถไฟฟ้า / ยังไม่แน่ใจ.
- **transport** — คุณอยากเดินทางแบบไหน? Type: single. Options: รถสาธารณะ / รถส่วนตัว / ไปกับเพื่อน / ยังไม่แน่ใจ.
- **transport_needs** — คุณต้องการอะไรเป็นพิเศษสำหรับการเดินทาง? Type: multi, maximum 5. Options: ใกล้ขนส่งสาธารณะ / ที่จอดรถ / รถรับส่ง / ทางเข้าเข้าถึงได้ / ไม่มีเพิ่มเติม.

## 3. เจอกันอีกครั้ง · 18:00

- **theme** — คุณอยากให้งานมีธีมแบบไหน? Type: text. Required editable free text, maximum 120 characters; “ไม่เจาะจง” is supported.
- **dress** — คืนนี้ถ้าได้นัดเพื่อน ๆ แต่งตัวมาในธีมเดียวกัน อยากให้ทุกคนมาในลุคไหน? Type: text (editable suggestions, max 120 chars). Standard suggestions: กาลา / สมาร์ตแคชชวล / ย้อนยุค / แฟนซี / ตามสบาย. (`เสื้อช็อป` removed in M13.10 and quarantined via `hasActiveAnswer`; M13.11 projects standard options as `{ kind: "single", value }` and custom entries as `{ kind: "text", value }`.)
- **atmosphere** — คุณอยากได้บรรยากาศแบบไหน? Type: single. Options: คึกคัก / สบาย ๆ / ผสมกัน / ยังไม่แน่ใจ.

## 4. โต๊ะอาหารมีเรื่อง · 18:30

- **food** — คุณอยากให้มีอาหารแบบไหน? Type: multi, maximum 5. Options: อาหารไทย / อาหารนานาชาติ / อาหารมังสวิรัติ / ของหวาน / อาหารว่าง.
- **drinks** — คุณชอบเครื่องดื่มแบบไหน? Type: multi, maximum 5. Options: น้ำเปล่าและน้ำอัดลม / ชาและกาแฟ / ม็อกเทล / แอลกอฮอล์จ่ายแยกเมื่อกฎหมายอนุญาต / ไม่แน่ใจ.
- **catering** — คุณชอบรูปแบบอาหารแบบไหน? Type: single. Options: บุฟเฟต์ / โต๊ะจีน / ค็อกเทล / ซุ้มอาหาร / ยังไม่แน่ใจ.
- **diet** — คุณมีความต้องการด้านอาหารหรือไม่? Type: multi, maximum 5. Options: มังสวิรัติ / ฮาลาล / แพ้อาหาร / อื่น ๆ / ไม่มี / ไม่สะดวกตอบ.

## 5. เดินเล่นรอบงาน · 19:00

- **zones** — คุณอยากแวะโซนไหน? Type: multi, maximum 6. Options: Photobooth / Karaoke / Game Zone / Chill Zone / Food Zone / Dance Floor.
- **facilities** — สิ่งอำนวยความสะดวกใดสำคัญสำหรับคุณ? Type: multi, maximum 5. Options: ที่นั่งพัก / พื้นที่เงียบ / จุดชาร์จ / ห้องน้ำเข้าถึงได้ / ไม่มีเพิ่มเติม.

## 6. ไฟดับ ใครขึ้นเวที? · 19:30

- **genres** — คุณชอบดนตรีแนวไหน? เลือกได้สูงสุด 3 Type: multi, maximum 3. Options: ป๊อป / ร็อก / อินดี้ / ฮิปฮอป / ลูกทุ่ง / อิเล็กทรอนิกส์ / ไม่เจาะจง.
- **performance** — คุณชอบการแสดงแบบไหน? Type: single. Options: ศิลปินที่มีชื่อเสียง / วงคัฟเวอร์ / ดีเจ / การแสดงนักศึกษา / ไม่มีคอนเสิร์ต / ไม่แน่ใจ.
- **artists** — ศิลปินในฝันของคุณสูงสุด 3 ชื่อ เรียงลำดับด้วยเครื่องหมายจุลภาค (ไม่บังคับ ไม่ใช่การจอง) Type: text, optional. Free text, maximum 300 characters.

## 7. ภารกิจสามใบก่อนหมดแรง · 20:30

- **energy** — คุณอยากใช้ตั๋วพลังงานสูงสุด 3 ใบกับกิจกรรมใด? Type: multi, maximum 3. Options: ภาพหมู่ / เกมข้ามสาขา / คาราโอเกะ / ลุ้นรางวัล / เต้น / มินิเกม / พบเพื่อนใหม่ / คุยกับเพื่อน / วิดีโอความทรงจำ / ภารกิจร่วมกัน / นั่งพัก.
- **partner** — คุณอยากร่วมกิจกรรมกับใคร? Type: single. Options: เพื่อนเก่า / เพื่อนใหม่ / คนพิเศษในจินตนาการ / สุ่มคู่ / ขอเชียร์อยู่ข้าง ๆ.

## 8. เหรัญญิก Final Boss · 21:30

- **budget_comfort** — งบบัตรที่คุณสบายใจ (บาท) Type: single. Options: 300 / 500 / 700 / 1000 / 1500 / 2000 / 2001+ / unsure.
- **budget_max** — งบบัตรสูงสุดที่คุณรับได้ (บาท) Type: single. Options: 300 / 500 / 700 / 1000 / 1500 / 2000 / 2001+ / unsure.
- **extras** — คุณยอมรับค่าใช้จ่ายแยกแบบใดได้? Type: multi, maximum 5. Options: เครื่องดื่มเพิ่มเติม / ของที่ระลึก / เดินทาง / ไม่ต้องการจ่ายเพิ่ม / ไม่แน่ใจ.
- **priorities** — คุณอยากรักษาสิ่งใดไว้สูงสุด 3 อย่าง? Type: multi, maximum 3. Options: อาหาร / สถานที่ / ศิลปิน / กิจกรรม / ตกแต่ง / โฟโต้บูธ / ของที่ระลึก.
- **artist_premium** — สำหรับศิลปินในฝันที่คุณระบุไว้ คุณยินดีจ่ายเพิ่มตามสมมติฐานหรือไม่? Type: single, conditional on an artist nomination. Options: ไม่จ่ายเพิ่ม / ไม่เกิน 300 บาท / 301–500 บาท / มากกว่า 500 บาท / ไม่แน่ใจ.

## 9. อีกห้านาทีก่อนแยกย้าย · 21:55

- **closing** — คุณอยากปิดท้ายแบบไหน? Type: multi, maximum 3. Options: ถ่ายภาพหมู่ / ร้องเพลงด้วยกัน / ฉายอวตารรวมในจินตนาการ / เต้นเพลงสุดท้าย / พักคุยกัน.

## 10. อ้าว ยังไม่ได้จัดจริงเหรอ · 22:00

- **attendance** — ถ้ามีงานจริง คุณมีแนวโน้มจะเข้าร่วมหรือไม่? Type: single. Options: น่าจะมา / อาจมา ขึ้นกับเงื่อนไข / ไม่น่ามา / ยังไม่แน่ใจ.
- **conditions** — อะไรมีผลต่อการตัดสินใจของคุณ? เลือกได้สูงสุด 3 Type: multi, maximum 3. Options: วันเวลา / ค่าใช้จ่าย / สถานที่ / การเดินทาง / เพื่อนที่มา / อาหาร / กิจกรรม / การเข้าถึง.
- **suggestions** — คุณมีข้อเสนอแนะเพิ่มเติมไหม? (ไม่บังคับ) Type: text, optional. Free text, maximum 300 characters.

Theme and artist suggestions use `PopularityRanking`. Local suggestions are labeled sample data, not real responses or votes. The theme's fictional sign preview reflects the same editable answer; it is not a separate question. The future respondent variant specifies counts and a timestamp but does not fetch or compute real rankings. Artist names are comma-separated, at most three, with up/down ordering and removal controls on a fictional stage; the stage edits the same answer. Whitespace is normalized and repeated names are rejected without regard to case. Artist premium is conditional on a nomination. Budget maximum cannot be less than comfortable. Energy permits up to three distinct selections; selecting rest clears other activities, and choosing an activity clears rest.

The current prototype includes a date-free day board; a fictional venue selector with locally illustrated previews; a schematic area map and a travel selector with non-route previews; six illustrated event dress-code choices; an editable food plate; a drink menu; an optional zone map; a stage selector and editable artist ordering; reversible Energy Tickets; and budget-band and priority feedback. These share the original question values rather than collecting duplicate answers. The map and travel preview are schematic, while deeper exploration, concert, budget simulation and final art remain incomplete. See the handoff for remaining work.

## Master mission short-path classification (provisional, 2026-11-29)

The existing 29 question IDs and meanings are unchanged. The 18 essential prompts are `period`, `days`, `venue`, `area`, `transport_needs`, `theme`, `dress`, `food`, `drinks`, `catering`, `diet`, `zones`, `genres`, `performance`, `budget_comfort`, `budget_max`, `attendance`, and `conditions`. These retain explicit uncertainty/none choices where supplied. The remaining 11 are optional: `transport`, `atmosphere`, `facilities`, `artists`, `energy`, `partner`, `extras`, `priorities`, `artist_premium`, `closing`, and `suggestions`. `energy`, `partner`, and `closing` are fictional activity choices; the others are optional planning details. Artist premium remains conditional on a nomination. Skipping an optional prompt stores no answer and does not imply a preference; the skip is held only in the active component state. This classification is a provisional design decision, not a claim that the omitted data has no value. The current implementation still presents each optional prompt and requires a skip action; it does not yet offer the requested post-game preference editor or replay-safe response preservation.

### Continuation update

The 11 optional IDs above are now omitted from the main sequence and are available through the explicit post-game preference editor. Their absence means unanswered, not a vote. All 18 essential IDs remain on the main path. The editor also allows an existing essential answer to be changed; changing artist nominations removes the old artist-premium response and budget edits reject an inverted pair. This classification remains provisional and should be checked during real playtesting.

## M13.5B approved routing

The canonical catalog contains 29 IDs. The ten optional story questions are transport, atmosphere, facilities, artists, energy, partner, extras, priorities, artist_premium (conditional on nomination), and closing. Each has a skip action. Suggestions remains postgame-only. The 18 essential questions remain unchanged. See `m13-5-gameplay-completion.md` for the full matrix. A skipped question is an empty array in in-memory planning; a missing key remains unanswered. These markers are not answers or votes.

## M13.7 active revision (supersedes older lists above)

Active catalog: 26 IDs. Retired questions: `diet`, `facilities`, `atmosphere`. Remove uncertainty options from active questions; retain meaningful none/no-preference and privacy decline, with new budget code `decline` distinct from historical `unsure`. Food options: อาหารไทย, อาหารนานาชาติ, ของหวาน, อาหารว่าง (catering formats remain separate: บุฟเฟต์, โต๊ะจีน, ค็อกเทล, ซุ้มอาหาร). Historical responses must not be silently remapped or included in active counts. See `m13-7-gameplay-revision.md` and `m13-8-acceptance.md` for status and limitations.

## M21 active revision (`catalogVersion: "en66-m21-24-v2"`, supersedes M13.7 counts)

- **Catalog counts:** `24` active questions + `3` retired (`partner`, `extras`, `priorities` marked `retired: true`) = `27` total catalog entries (`questions` array), preserving historical analytics compatibility (`notApplicable` when absent from M21 rows rather than `missing`).
- **Scene 2 `entrance`:** Rewritten into a single-page arrival story without a skip button and 5 consolidated choices (`เดินเข้าไปหาแก๊งเพื่อนเก่า`, `เข้าไปทำความรู้จักเพื่อนใหม่`, `เดินไปหาคนพิเศษที่อยากเจอ`, `เดินสุ่มไปแจมสักกลุ่ม`, `ยิ้มทักทายแล้วขอเดินดูงานก่อน`) with immediate same-page NPC reactions.
- **Scene 6 `table_challenge` (replaces retired `partner`):** Title `'ภารกิจไม่ทันตั้งตัว!'`, prompt `'ภารกิจไม่ทันตั้งตัว! พิธีกรประกาศแข่งเกมประจำโต๊ะกะทันหัน คุณจะรับบทบาทไหน?'`, Type: `single`, Options: `รีบขึ้นเวทีเลย`, `ขอวางแผนเอาชนะก่อน`, `ช่วยคิดโชว์ให้ไม่เหมือนใคร`, `รับหน้าที่จัดทีมและแบ่งงาน`, `ขอเป็นกองเชียร์ตัวตึง`, `ขอนั่งดูชิล ๆ ดีกว่า`.
- **Scene 7 `budget_comfort` & `budget_max`:** Prompt for `budget_comfort` simplified to `'ถ้าซื้อบัตรเข้างาน คุณสบายใจที่จะจ่ายในช่วงราคาเท่าไหร่?'`; `budget_max` remains `'ถ้างานออกมาตรงใจมาก ๆ คุณยอมจ่ายค่าบัตรได้สูงสุดเท่าไหร่?'`. `extras` and `priorities` are retired from the new gameplay flow while `artist_premium` remains conditional on artist nomination.
