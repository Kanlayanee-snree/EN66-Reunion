# Current Phase 3 dialogue inventory

This inventory reflects the current prototype, not the complete approved screenplay. Scene introductions are followed by the current question prompts and optional encounter text. Choice-specific reactions, transitions and callbacks remain incomplete. Source of truth: `dream-game.tsx` and `dream.ts`.

Entrance callbacks now distinguish the independent food-first route from fictional people. At the concert, Friend B shares a snack on the independent route; at farewell they share the last snack. A fictional person instead invites the player to listen to music and, if the player chose the quiet greeting, smiles back across the room at farewell. These are story-only callbacks; no real person's identity is requested.

The farewell also recalls the cooperative-partner preference: old or new fictional friend, a fictional special person, a randomly matched fictional teammate, or cheering from the side. The quiet option does not invent a partner.

Each of the 21 encounter IDs has an active and a quiet reply in `encounterContext` in `story-dialogue.ts`, selected by the current choice. For example, the missing-pin encounter discusses checking the new pin; the shuttle quiet option offers a window seat; the cross-major team thanks the player for holding the plan; and the quiet memory option offers to look at the picture together. The food-first entrance gets a specific invitation to the snack table. These are short contextual replies, not a complete per-choice branching screenplay.

## 1. สงครามหาวันว่าง

กลุ่ม EN66 ที่เงียบสนิทมานานเด้งข้อความรัวขึ้นมา เพื่อน A ประกาศว่า ‘เรามาจัดงานรวมรุ่นกัน!’ เพื่อน B ส่งรูปปฏิทินว่างเปล่ากลับมา: ‘ส่งโปรเจกต์แล้วค่อยนัดได้ไหม 555’ ก่อนจะหาวันจริง ทุกคนเลยชวนคุณลองหาช่วงที่พอหายใจโล่งด้วยกัน

- ช่วงไหนสะดวกที่สุดสำหรับคุณ?
- คุณสะดวกวันไหน?

## 2. ออกเดินทาง · 17:30

คุณแต่งตัวเสร็จแล้ว แต่หมุดสถานที่ในแชทยังว่างอยู่ เพื่อน C ส่งแผนที่มาให้ดู ส่วนเพื่อน B ถามว่ารถสมมติออกจากตรงไหน งานในจินตนาการเริ่ม 18:00 น. และจบ 22:00 น. แต่สถานที่ยังรอไอเดียจากคุณ

- คุณชอบสถานที่แบบไหน?
- พื้นที่ใดเดินทางสะดวกสำหรับคุณ?
- คุณอยากเดินทางแบบไหน?
- คุณต้องการอะไรเป็นพิเศษสำหรับการเดินทาง?

- Encounter **ride**: เพื่อนถามว่า ‘แกไปยังไงอะ ขอไปด้วยได้ไหม’ Choices: ชวนไปด้วยกัน / นัดเจอกันที่งาน / ยังไม่แน่ใจ.

- Encounter **map**: เพื่อน C ส่งแผนที่มา แต่หมุดแรกตกอยู่กลางแม่น้ำ Choices: ช่วยดูเส้นทางใหม่ / รอหมุดที่ถูกต้อง / นัดเจอกันใกล้รถไฟฟ้า.

- Encounter **shuttle**: มีที่ว่างในรถสมมติหนึ่งที่ เพื่อน ๆ กำลังแบ่งที่นั่งกัน Choices: ชวนเพื่อนนั่งด้วย / เลือกที่นั่งเงียบ ๆ / เจอกันที่งาน.

- Encounter **rain**: พยากรณ์อากาศในจินตนาการบอกว่าอาจมีฝน Choices: ชวนเพื่อนเตรียมร่ม / ตรวจเส้นทางในร่ม / รอดูใกล้วัน.

## 3. เจอกันอีกครั้ง · 18:00

ประตูเปิดออกพร้อมเสียงเพลงเบา ๆ คุณก้าวเข้ามาในชุดที่เลือกไว้ ป้ายหน้างานยังเว้นที่สำหรับชื่อธีม เพื่อน A โบกมืออยู่ไกล ๆ ขณะที่คุณมองหาคนคุ้นเคยหรือมุมที่อยากแวะก่อน

- คุณอยากให้งานมีธีมแบบไหน?
- ถ้างานเกิดขึ้นจริง คุณอยากให้แต่งตัวแบบไหน?
- คุณอยากได้บรรยากาศแบบไหน?

- Encounter **entrance**: เมื่อถึงงาน คุณอยากมองหาใครก่อน? ทุกคนเป็นตัวละครสมมติ Choices: เพื่อนเก่า / เพื่อนร่วมโปรเจกต์ / คนที่เคยแอบชอบในจินตนาการ / เพื่อนใหม่ / อาหารก่อนเลย.

## 4. โต๊ะอาหารมีเรื่อง · 18:30

กลิ่นอาหารลอยมาตามทาง เพื่อน B หันมายิ้ม: ‘เราเจอสิ่งที่ตามหาทั้งคืนแล้ว... บุฟเฟต์!’ แต่จานตรงหน้ายังว่างอยู่ เพื่อน C เลยชวนคุณลองเลือกทั้งอาหารและวิธีเสิร์ฟที่ทำให้ทุกคนสบายใจ

- คุณอยากให้มีอาหารแบบไหน?
- คุณชอบเครื่องดื่มแบบไหน?
- คุณชอบรูปแบบอาหารแบบไหน?
- คุณมีความต้องการด้านอาหารหรือไม่?

- Encounter **seat**: เพื่อนใหม่ถามว่า ‘ตรงนี้มีคนนั่งไหม?’ Choices: ชวนมานั่งด้วยกัน / ยิ้มและชี้ที่นั่ง / ขอพักเงียบ ๆ ก่อน.

- Encounter **dessert**: เพื่อน B พบขนมหน้าตาคล้ายชิ้นงานโปรเจกต์ Choices: ชวนเพื่อนลองชิม / ถ่ายภาพขนม / เลือกของว่างอย่างอื่น.

- Encounter **menu**: เพื่อน C ช่วยอ่านป้ายส่วนผสมให้ทุกคน Choices: ช่วยดูเมนูด้วย / ขอบคุณและเลือกอาหาร / พักรอที่โต๊ะ.

- Encounter **table**: โต๊ะหนึ่งกำลังสลับที่นั่งเพื่อคุยข้ามสาขา Choices: ร่วมโต๊ะด้วย / คุยกับเพื่อนเดิม / เลือกมุมเงียบ.

## 5. เดินเล่นรอบงาน · 19:00

คุณพบแผนที่งานที่มีโซนเล็ก ๆ ซ่อนอยู่ทั่วห้อง ป้ายโฟโต้บูธชี้ไปคนละทางกับเสียงคาราโอเกะ ส่วนเพื่อน A ยืนยันว่าแผนที่ถือถูกด้านแล้ว คุณจะแวะสำรวจตามจังหวะของตัวเองก็ได้

- คุณอยากแวะโซนไหน?
- สิ่งอำนวยความสะดวกใดสำคัญสำหรับคุณ?

- Encounter **photo**: คุณพบโฟโต้บูธในจินตนาการ Choices: ถ่ายภาพกับเพื่อน / ขอชมก่อน / แวะโซนอื่น.

- Encounter **karaoke**: คาราโอเกะเปิดเพลงที่ทุกคนจำท่อนได้คนละท่อน Choices: ร้องกับเพื่อน / ช่วยเลือกเพลง / ฟังอยู่ข้าง ๆ.

- Encounter **game**: เกมต่อสะพานกระดาษกำลังเริ่ม แต่คู่มือกลับด้าน Choices: ช่วยต่อสะพาน / อ่านคู่มือให้เพื่อน / เชียร์อยู่ข้าง ๆ.

- Encounter **quiet**: คุณพบมุมพักที่ได้ยินเสียงเพลงแผ่ว ๆ Choices: ชวนเพื่อนมาพัก / นั่งพักสักครู่ / สำรวจต่อ.

## 6. ไฟดับ ใครขึ้นเวที? · 19:30

จู่ ๆ ไฟดับ ทั้งห้องเงียบไปหนึ่งจังหวะ ก่อนเสียงดนตรีดังขึ้นและเวทีค่อย ๆ สว่าง เพื่อน B กระซิบว่า ‘หวังว่าไม่ได้ลืมจ่ายค่าไฟนะ’ ตอนนี้คุณช่วยนึกภาพเสียงเพลงของคืนนี้ได้ ทั้งหมดเป็นเพียงความฝันและยังไม่มีศิลปินถูกจอง

- คุณชอบดนตรีแนวไหน? เลือกได้สูงสุด 3
- คุณชอบการแสดงแบบไหน?
- ศิลปินในฝันของคุณสูงสุด 3 ชื่อ เรียงลำดับด้วยเครื่องหมายจุลภาค (ไม่บังคับ ไม่ใช่การจอง)

- Encounter **song**: เสียงเพลงดังขึ้น เพื่อน A ถามว่าอยากฟังใกล้เวทีไหม Choices: ไปฟังกับเพื่อน / ฟังจากที่นั่ง / พักก่อน.

- Encounter **band**: เพื่อน B เดาว่าวงสมมติจะเล่นเพลงอะไรเป็นเพลงแรก Choices: ลองเดาด้วยกัน / รอฟังเฉย ๆ / ชวนเพื่อนคุย.

- Encounter **volume**: เพื่อน C พบมุมที่คุยกันได้โดยไม่ต้องตะโกน Choices: ไปนั่งกับเพื่อน / ฟังเพลงต่อ / ขอพักเงียบ ๆ.

- Encounter **lights**: ไฟเวทีเปลี่ยนสีเหมือนวงจรที่เพิ่งต่อสำเร็จ Choices: ชวนเพื่อนถ่ายภาพ / ดูแสงไฟสักครู่ / เดินไปหาที่นั่ง.

## 7. ภารกิจสามใบก่อนหมดแรง · 20:30

พิธีกรมอบตั๋วพลังงานสีทองให้คุณสามใบ ฝั่งหนึ่งมีเพื่อนต่างสาขากำลังต่อสะพานกระดาษ อีกฝั่งมีมุมให้นั่งฟังเพลง ไม่มีใครต้องใช้ครบทุกใบ คุณเลือกกิจกรรมหรือเลือกพักได้ตามสบาย

- คุณอยากใช้ตั๋วพลังงานสูงสุด 3 ใบกับกิจกรรมใด?
- คุณอยากร่วมกิจกรรมกับใคร?

- Encounter **partner**: ถึงภารกิจร่วมกันแล้ว คุณอยากทำอย่างไร? Choices: ร่วมกับเพื่อนเก่า / ร่วมกับเพื่อนใหม่ / ขอเชียร์อยู่ข้าง ๆ.

- Encounter **puzzle**: ปริศนากระดาษมีคำใบ้ซ่อนอยู่ใต้โต๊ะ Choices: ช่วยเพื่อนหาคำใบ้ / ส่งกำลังใจให้ทีม / พักดูอยู่ข้าง ๆ.

- Encounter **team**: ทีมต่างสาขากำลังหาคนช่วยถือแบบร่าง Choices: ช่วยทีมต่างสาขา / ช่วยเพื่อนเก่า / ขอเชียร์อยู่ข้าง ๆ.

- Encounter **memory**: ภาพเก่าสมัยเรียนปรากฏบนจอสมมติ Choices: เล่าเรื่องกับเพื่อน / ฟังเรื่องของเพื่อน / นั่งดูเงียบ ๆ.

## 8. เหรัญญิก Final Boss · 21:30

เหรัญญิกวางเครื่องคิดเลขเครื่องใหญ่ลงบนโต๊ะ แล้วเลื่อนกระดาษเปล่ามาให้ ‘เรามาช่วยกันคิดงบที่แต่ละคนสบายใจกันนะ’ คำตอบเป็นเพียงสมมติฐาน ไม่ใช่ราคาบัตรจริง และคุณเลือกยังไม่แน่ใจได้

- งบบัตรที่คุณสบายใจ (บาท)
- งบบัตรสูงสุดที่คุณรับได้ (บาท)
- คุณยอมรับค่าใช้จ่ายแยกแบบใดได้?
- คุณอยากรักษาสิ่งใดไว้สูงสุด 3 อย่าง?
- สำหรับศิลปินในฝันที่คุณระบุไว้ คุณยินดีจ่ายเพิ่มตามสมมติฐานหรือไม่?

## 9. อีกห้านาทีก่อนแยกย้าย · 21:55

เพลงเริ่มเบาลง เหลืออีกห้านาทีก่อนคุณและเพื่อน ๆ ต้องแยกย้าย เพื่อน A มองไปรอบห้องแล้วถามว่า ‘เราจะเก็บช่วงสุดท้ายแบบไหนดี’ จะถ่ายภาพ ร้องเพลง หรือพักคุยกันก็มีที่ให้เสมอ

- คุณอยากปิดท้ายแบบไหน?

## 10. อ้าว ยังไม่ได้จัดจริงเหรอ · 22:00

เสียงแจ้งเตือนปลุกคุณขึ้นในห้องนอน ปฏิทินบนโต๊ะยังว่างอยู่ คืนที่ผ่านมาเป็นเพียงการจำลอง เพื่อน A ส่งข้อความมาถามว่า ถ้ามีงานจริง คุณคิดอย่างไร คำตอบนี้ยังไม่ใช่การจองหรือยืนยันเข้าร่วมงาน

- ถ้ามีงานจริง คุณมีแนวโน้มจะเข้าร่วมหรือไม่?
- อะไรมีผลต่อการตัดสินใจของคุณ? เลือกได้สูงสุด 3
- คุณมีข้อเสนอแนะเพิ่มเติมไหม? (ไม่บังคับ)

Local sample suggestions and fictional encounters are not actual peer responses. Entrance outfit and greeting choices and selected later callbacks are rendered in `dream-game.tsx`; a full choice-by-choice narrative script remains outstanding.

## Question lead-ins added in continuation

These lines are shown before each corresponding prompt. `story-dialogue.ts` also defines conditional replies after selection; the complete scene transitions and encounter branches remain unfinished.

- **period** — เพื่อน A: ปฏิทินยังว่างทั้งหน้าเลย เราเริ่มจากช่วงที่เพื่อน ๆ หายใจโล่งกันก่อนดีไหม
- **days** — เพื่อน B: เราเขียนชื่อวันไว้ก่อน ส่วนวันที่จริงค่อยว่ากันนะ
- **venue** — เพื่อน A: หมุดหายไปเพราะเรายังไม่ได้เลือกที่! ลองนึกถึงสถานที่นอกมหาวิทยาลัยกัน
- **area** — เพื่อน C: แผนที่นี้วาดเล่นนะ แต่ช่วยให้เราเห็นว่าพื้นที่แบบไหนเดินทางสะดวก
- **transport** — เพื่อน B: ถ้าได้ไปจริง แต่ละคนคงมีวิธีเดินทางที่ถนัดต่างกัน
- **transport_needs** — เพื่อน C: เผื่อทุกคนเดินทางได้สบาย เราจดสิ่งที่ควรเตรียมไว้ด้วย
- **theme** — เพื่อน A: ประตูยังไม่มีป้ายธีมเลย เราเอาไอเดียตัวอย่างมาแปะไว้ แต่คิดเองได้เต็มที่
- **dress** — เพื่อน C: ชุดที่ใส่อยู่เป็นอวตารนะ ส่วนงานจริงเราอยากฟังความเห็นเรื่องแนวแต่งกาย
- **atmosphere** — เพื่อน B: เปิดประตูแล้วจะเจอวงเต้นหรือโซฟานุ่ม ๆ ดี หรือมีทั้งคู่ก็ได้
- **food** — เพื่อน B: บุฟเฟต์อยู่ตรงนี้! เราเตรียมจานว่างไว้ให้ลองเลือก
- **drinks** — เพื่อน A: ของกินพร้อมแล้ว ลองดูเมนูเครื่องดื่มสมมติด้วยกัน
- **catering** — เพื่อน C: แล้วจะเสิร์ฟแบบไหนดีนะ ทุกแบบมีพื้นที่ให้เพื่อน ๆ คุยกัน
- **diet** — เพื่อน C: เราอยากให้มีตัวเลือกที่เหมาะกับทุกคน ตอบเท่าที่สะดวกได้เลย
- **zones** — เพื่อน A: แผนที่งานมาแล้ว ลองแวะสำรวจได้ก่อนเลือกโซนที่สนใจ
- **facilities** — เพื่อน C: นอกจากกิจกรรม เราควรเตรียมอะไรให้ทุกคนอยู่สบายบ้าง
- **genres** — พิธีกร: ไฟบนเวทีค่อย ๆ สว่าง คืนนี้เราขอให้ทุกคนช่วยออกแบบเสียงเพลง
- **performance** — พิธีกร: เวทีนี้ยังว่างอยู่ ลองเลือกการแสดงที่อยากเห็นกัน
- **artists** — เพื่อน A: ถ้ามีศิลปินในฝัน เสนอชื่อเล่น ๆ ได้เลย ยังไม่มีใครถูกจองนะ
- **energy** — พิธีกร: รับตั๋วพลังงานสามใบไปเลย จะใช้กี่ใบหรือพักก่อนก็ได้
- **partner** — เพื่อน B: ภารกิจต่อไปจะจับคู่กับใคร หรือจะเชียร์อยู่ตรงนี้ก็สนุกนะ
- **budget_comfort** — เหรัญญิก: เครื่องคิดเลขพร้อมแล้ว เรามาเริ่มจากช่วงที่แต่ละคนสบายใจกัน
- **budget_max** — เหรัญญิก: ขอบคุณนะ ทีนี้ลองดูเพดานที่รับไหว ไม่มีคำตอบไหนผิด
- **extras** — เหรัญญิก: บางอย่างอาจต้องคิดแยก เราเลยอยากรู้ว่าทุกคนยอมรับแบบไหนได้
- **priorities** — เหรัญญิก: ถ้าต้องรักษาบางอย่างไว้ก่อน เราลองติดดาวสิ่งสำคัญกัน
- **artist_premium** — เหรัญญิก: มีศิลปินในฝันด้วย เราขอถามสมมติฐานเพิ่มเติม ยังไม่มีการจองนะ
- **closing** — พิธีกร: เหลืออีกห้านาที เพลงสุดท้ายกำลังจะเริ่ม ทุกคนอยากเก็บช่วงไหนไว้
- **attendance** — เพื่อน A: อ้าว กลับมาที่ห้องแล้ว คืนเมื่อกี้เป็นแค่การจำลองนะ ถ้ามีงานจริงล่ะ
- **conditions** — เพื่อน C: เราเข้าใจว่าการตัดสินใจขึ้นอยู่กับหลายอย่าง เลือกสิ่งที่เกี่ยวข้องได้
- **suggestions** — เพื่อน A: ถ้ามีอะไรอยากฝากไว้ บอกเราได้เลย หรือข้ามข้อนี้ก็ได้

Encounter replies for the active and quiet alternatives:

| Encounter | Active | Quiet |
| --- | --- | --- |
| ride | เพื่อน C: เราลองประสานที่นัดพบกันไว้ก่อนนะ | เพื่อน C: ได้เลย ค่อยนัดจุดที่คุณสะดวกกัน |
| map | เพื่อน C: หมุดใหม่อยู่บนถนนแล้ว คราวนี้ตรวจด้วยกันอีกทีนะ | เพื่อน C: รอหมุดที่ตรวจแล้วก่อนก็ได้ ไม่ต้องรีบ |
| shuttle | เพื่อน B: เราเผื่อที่นั่งในรถสมมติไว้ให้เพื่อนแล้ว | เพื่อน B: ที่นั่งเงียบ ๆ ริมหน้าต่างยังว่างอยู่นะ |
| rain | เพื่อน C: เตรียมแผนเผื่อฝนไว้ก่อนก็น่าอุ่นใจ | เพื่อน C: ค่อยตรวจอากาศใกล้วันอีกทีก็ได้ |
| entrance | เพื่อน A: ดีเลย เจอกันอีกครั้งแล้วมีเรื่องให้คุยตั้งเยอะ | เพื่อน C: ยิ้มทักจากตรงนี้ก็ได้ เดี๋ยวค่อยเจอกัน |
| seat | เพื่อนใหม่: ขอบคุณนะ ตรงนี้ยังมีที่ให้เพื่อนอีกคนด้วย | เพื่อนใหม่: ได้เลย เราเว้นที่นั่งเงียบ ๆ ไว้ให้นะ |
| dessert | เพื่อน B: ขนมชิ้นนี้เหมือนโปรเจกต์เรา แต่หวานกว่าเยอะ | เพื่อน B: ดูเมนูอื่นก่อนได้ เราเก็บที่บนโต๊ะไว้ให้ |
| menu | เพื่อน C: ขอบคุณที่ช่วยดูป้ายเมนูด้วยกัน | เพื่อน C: พักที่โต๊ะได้เลย เราจะเอาเมนูมาให้ดู |
| table | เพื่อน A: โต๊ะนี้มีที่ให้เพื่อนต่างสาขาเพิ่มพอดี | เพื่อน C: มุมนี้คุยกันเบา ๆ ได้ตามสบาย |
| photo | เพื่อน C: เดี๋ยวเรานับหนึ่งถึงสาม คราวนี้ถือป้ายให้ถูกด้านด้วย | เพื่อน C: ลองดูพร็อพกับภาพตัวอย่างก่อนได้ |
| karaoke | เพื่อน A: ถ้าจำเนื้อไม่ได้ เราร้องท่อนฮุกไปด้วยกันก็พอ | เพื่อน A: ที่นั่งตรงนี้ฟังเพลงชัดพอดีเลย |
| game | เพื่อน B: ส่งเทปมาเลย เราช่วยกันต่อสะพาน | เพื่อน B: เสียงเชียร์จากข้างสนามก็มีกำลังใจนะ |
| quiet | เพื่อน C: มุมนี้มีที่ให้พักและคุยกันเบา ๆ | เพื่อน C: พักตรงนี้ได้ตามสบายเลยนะ |
| song | เพื่อน A: ไปฟังด้วยกันสิ ท่อนฮุกกำลังจะมาแล้ว | เพื่อน C: ตรงที่นั่งนี้ฟังเพลงได้สบายเหมือนกัน |
| band | เพื่อน B: เราจดคำทายไว้แล้ว มาดูว่าจะตรงไหม | เพื่อน B: รอฟังเพลงแรกด้วยกันก็สนุกนะ |
| volume | เพื่อน C: มุมนี้ได้ยินกันชัดโดยไม่ต้องตะโกน | เพื่อน C: มุมเงียบยังอยู่ตรงนี้เสมอนะ |
| lights | เพื่อน A: แสงไฟเหมือนวงจรที่ต่อสำเร็จจริง ๆ ด้วย | เพื่อน C: มองแสงไฟจากตรงนี้ก็เห็นทั้งเวทีเลย |
| partner | เพื่อน B: ไปช่วยภารกิจด้วยกันได้เลย | เพื่อน B: เชียร์จากตรงนี้ก็เป็นส่วนหนึ่งของทีม |
| puzzle | เพื่อน C: เจอคำใบ้แล้ว ลองต่อชิ้นนี้ด้วยกัน | เพื่อน C: ส่งกำลังใจให้ทีมจากตรงนี้ได้เลย |
| team | เพื่อนต่างสาขา: ขอบคุณที่ช่วยถือแบบร่าง เราจะลองประกอบกัน | เพื่อนต่างสาขา: ขอบคุณที่เชียร์แบบร่างของทีมเรานะ |
| memory | เพื่อน A: ภาพนี้ทำให้นึกถึงวันส่งโปรเจกต์เลย | เพื่อน C: นั่งดูภาพเงียบ ๆ ด้วยกันก็ได้นะ |

For the food-first entrance, the specific response is “เพื่อน B: งั้นเรานำทางไปโต๊ะขนมก่อนเลย”. An active/quiet keyword rule selects the remaining variants; these are not individual scripts for every choice.

Zone-action replies, by option order in each zone:

| Zone | First option and reply | Second option and reply |
| --- | --- | --- |
| Photobooth | ถ่ายภาพกับเพื่อน — เพื่อน C: เดี๋ยวเรานับหนึ่งถึงสาม คราวนี้ถือป้ายให้ถูกด้านด้วย | ชมภาพก่อน — เพื่อน C: ลองดูภาพตัวอย่างก่อนได้ เราเก็บพร็อพไว้ให้ตรงนี้ |
| Karaoke | ร้องเพลงกับเพื่อน — เพื่อน A: ถ้าจำเนื้อไม่ได้ เราร้องท่อนฮุกไปด้วยกันก็พอ | นั่งฟังเพลง — เพื่อน A: ที่นั่งตรงนี้ฟังเพลงชัดพอดีเลย |
| Game Zone | ช่วยต่อสะพาน — เพื่อน B: ส่งเทปมาเลย ทีมต่างสาขาพร้อมประกอบแล้ว | เชียร์ทีม — เพื่อน B: เสียงเชียร์ช่วยให้ทีมมีกำลังใจขึ้นเยอะเลย |
| Chill Zone | นั่งพักเงียบ ๆ — เพื่อน C: พักตรงนี้ได้ตามสบายเลยนะ | คุยเบา ๆ กับเพื่อน — เพื่อน C: มุมนี้พอดีเลย เราได้ยินกันโดยไม่ต้องตะโกน |
| Food Zone | แบ่งขนมกับเพื่อน — เพื่อน B: แบ่งกันคนละชิ้น ยังเหลือที่ให้ลองอย่างอื่นด้วย | ดูเมนูก่อน — เพื่อน B: ค่อย ๆ ดูเมนูได้เลย เรารออยู่ตรงนี้ |
| Dance Floor | เต้นกับเพื่อน — เพื่อน A: ลองท่าง่าย ๆ ไปพร้อมกันนะ | ฟังเพลงอยู่ข้าง ๆ — เพื่อน A: ยืนฟังเพลงตรงนี้ด้วยกันก็สนุกเหมือนกัน |

The current question-specific replies are in `story-dialogue.ts`. They acknowledge the calendar, venue, travel, theme, dress code, atmosphere, drinks, catering, facilities, music, performance, partner, priorities, closing and feedback separately. Food, artist, budget, dietary and attendance questions have conditional or privacy-preserving replies; the text does not echo budget or dietary details. The source remains authoritative for these lines. Full scene scripts and transitions remain incomplete.

## Additional provisional farewell lines

The deterministic farewell now includes a last dance, a shared karaoke verse, and a short optional imagined connection in addition to the existing photo, shared snack, team and quiet variants. They refer only to recorded fictional choices and are not a complete branching screenplay. The fixed precedence and privacy exclusions are documented in `architecture.md`.

## Fictional photography friend

พิม is a fictional photography-loving friend associated with the Photobooth. Choosing to take a photo or to look first produces different later concert and farewell callbacks; merely visiting does not imply a photo or a relationship. This is a single recurring-character slice, not the complete NPC cast or an illustrated character. The story does not identify a real student.

ข้าว is a fictional food-loving friend at Food Zone, and โน้ต is a fictional music-loving friend at Karaoke. Sharing food versus reading the menu, and singing versus listening quietly, produce distinct concert and farewell text. When more than one of these interactions occurred, the current provisional callback order is Photobooth, Food Zone, Karaoke; no real person or planning answer is used. These three text-only friends are not yet the complete illustrated NPC cast or a full relationship system.

### Zone-friend callbacks (current implementation)

Six fictional friends are associated with the six exploration zones: พิม (photography), ข้าว (food), โน้ต (music), ต้น (game), เมฆ (quiet corner), and แพร (dance). Each has a shared and a quieter action, with a corresponding concert and farewell callback. When several actions exist, the current deterministic precedence is photography, food, music, game, quiet corner, dance; it is not a complete relationship route or the approved full encounter rewrite. Actions and callbacks do not identify real classmates.

### Mission return for a fictional zone friend

At the scene-six introduction, the first eligible in-run zone interaction supplies a shared or quiet callback from the corresponding fictional friend. The line refers to that zone's activity (for example, ต้น refers to building the paper bridge or cheering). The precedence remains the catalog order: พิม, ข้าว, โน้ต, ต้น, เมฆ, แพร. No callback appears for a visit alone or at the start of replay. This is one contextual beat and does not constitute the complete approved dialogue or relationship routes.

### Mission memory and replay

After an optional scene-six encounter, the farewell and Memory Book describe either participating together or supporting the group quietly. If an eligible zone friend was previously encountered, that fictional friend is named; no real identity or planning constraint is used. Replay may explore the zones again and form a different fictional callback and ending without changing the original planning answers. These additions do not constitute the full approved screenplay or romance routes.

### Explicit fictional follow-up and mission

After an interaction with a fictional zone friend, the player may select any interacted friend and choose friendship, explicitly opt in to a light romantic thread, choose a quiet alternative, or skip. The first two routes offer different optional scene-six mission prompts; each of their three choices has an individual response. The quiet/skip path retains the ordinary seeded mission. Friendship and romance lead to distinct fictional endings, while quiet retains the normal action-based ending. This is a new route slice; the full approved contextual screenplay and catalog still need further work.

### Contextual choice reactions and follow-ups

Each current catalog choice now has its own immediate reaction. The catalog includes optional concert follow-ups for ข้าว, ต้น and แพร, while พิม, โน้ต and เมฆ can follow up through their photo, music and quiet concert situations. When a matching fictional concert choice occurs after the relevant zone action, an explicitly selected later mission can acknowledge the earlier meeting. Previous fictional choices can also influence some later encounter selection. The conversation remains fictional and independent of personal planning answers. The current implementation does not yet provide a complete multi-step branch for every possible catalog choice.

### Bounded arcs and next-beat consequences

The current catalog has choice-specific immediate replies and an authored next-beat continuation for each choice. The actual event ID distinguishes identical quiet choices in different missions. The six friends each have a zone introduction, an optional contextual concert follow-up, an optional mission or independent alternative, and a character-specific farewell resolution. Only a recorded follow-up or mission is described as having happened. Friendship, explicitly selected light romance, quiet and skip converge into existing scenes; no new main scene or planning question is introduced. Exact Thai lines and precedence are maintained in `dream.ts` and `story-dialogue.ts`.

The three entrance greetings now have distinct immediate reactions and distinct farewell callbacks. Greeting validation requires a fictional person, a supported imagined outfit and an offered greeting; selecting the independent food-first path or skipping the greeting cannot fabricate one. These are fictional options, not real-person identities.
