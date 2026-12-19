# M22 · หลักฐานและข้อจำกัด 14 ธ.ค. 2026

[แผน](m22-plan.md) · [คำถาม การเล่น API และการคิดคะแนน](m22-party.md) · [รายการไฟล์](#files)

## ที่มาของงานและการตรวจ

ฐาน Antigravity บน feat/database-free-demo ที่ 561d685 มี diff เดิม 151 tracked files ไม่มี staged files มีทั้ง WebP ใหม่ การลบไฟล์ภาพเก่าที่ค้างใน working tree, demo launcher, M20/M21 tests และ next-env.d.ts ที่แก้ไว้แล้ว เก็บไว้ทั้งหมด ตรวจเทียบสำเนา src/tests/docs ก่อนเริ่มใน /tmp/en22 และ cmp next-env.d.ts ไม่ได้เปลี่ยน dependencies หรือใช้ Git worktree

เดิม M21 ทำฉากทักทาย เกมประจำโต๊ะ งบร่วม และ V2.3 แล้ว แต่ Zone กับตั๋วยังถามซ้ำและยังไม่ได้รัน DB ในรอบ M21 พบ integration assertions เดิมยังคาด V2.1 กับ 26 IDs ทั้งที่ก่อน M22 ใช้ V2.3 และ 27 IDs อยู่แล้ว แก้ current-path assertions และตรึง historical scoring fixtures กับรุ่นที่ใช้จริง ไม่แก้ evaluator เดิม การจำลอง M21 ที่ตัดตัวเลือกใหม่ออกยังได้เลขทั้ง 12 ตัวตรงกับ handoff

ตรวจ registry ด้วย list_agent_models และส่งงานจริงแบบ explicit overrides สามงานให้ gpt-6.2-sol มี UI high, browser high และ disposable DB medium ตัวหลักดูแล semantics, scoring, persistence, การแก้ NPC, การตรวจ diff และการทดสอบรวม ไม่มีข้อมูลยืนยันชื่อโมเดลหรือ reasoning effort ของตัวหลักโดยตรงจาก registry

|สถานะ|หลักฐาน|
|---|---|
|PASS|Baseline Node 22.19.0, focused M21, m20-compatibility, demo-mode 14/14|
|PASS|RED ก่อนแก้ 3 M22 cases, map 1, mixed-score/retired writes 2 และ pre-challenge 1 จากนั้น focused GREEN รวมถึง profiler 12 บทบาท|
|FAIL → PASS เฉพาะชุดที่แก้|Vitest รวมครั้งเดียวผ่าน 415, ล้ม 3, ข้าม DB-gated 57 จาก 475 ข้อ สองข้อจับข้อความตั๋วที่เปลี่ยน อีกข้อใช้การเดินทางเก่าเป็น adventure คืนข้อความตั๋วเดิมและทดสอบเส้นทางประวัติด้วยคะแนน V2.3 เดิม รัน m13-14, m13-17, m14-2 และ party-interactions ซ้ำผ่าน 33/33 ไม่มีข้อที่ยังล้ม ไม่อ้างว่ารันทั้งชุดซ้ำ|
|PASS|PostgreSQL 18.3 ชั่วคราว 127.0.0.1:55489 ตรวจ data_directory, user, current_database และ checksum 14 migrations บน fixture ใหม่ ก่อนรัน server integration 20/20 ใน 10 ไฟล์ รวม ownership, draft, replay, finalization, scoreInput, organizer, privacy, retention และ public aggregates|
|FAIL → PASS|Operations ผ่าน migration 1, timezone 28, real dump/restore ของ V2.1 อีก 1 สอง role tests ถูกปฏิเสธเมื่อ fixture ส่ง retired fields ปรับใช้ active fields รันซ้ำบน DB ใหม่ผ่าน 2/2 รวม operations ผ่าน 32 ข้อ ไม่ได้ restore จริงทุก scoring version ปิดคลัสเตอร์ชั่วคราวแล้ว|
|PASS|TypeScript --noEmit --incremental false, eslint ., isolated Next 16.5.1 webpack production build 14/14 static pages, git diff --check ไม่มีการเขียน .next-demo|
|PASS|Playwright จริง 12/12 สำหรับ asset-integrity, m20-feedback และ database-free-demo บน Chromium desktop, Pixel 5 emulation และ WebKit iPhone 13 emulation ตรวจ mobile หลังปรับตำแหน่งและเพิ่มสีสถานะปุ่มคุยต่อ รัน full journey บน build สุดท้ายอีก 3/3 ดูตัวเลือกที่เลือกได้ด้วยสีและ ✓|
|PASS|ทดสอบแก้ theme ย้อนกลับ แก้ชุด เสนอศิลปินซ้ำ ลำดับศิลปิน หลายพื้นที่ เดินฟรี ลงและคืนตั๋ว เปลี่ยน romance เป็น friendship งบไม่เข้ากันและค่าเท่ากัน จบเกม คู่หู PNG สองชนิดพร้อม signature แก้หลังจบ และ replay จนจบ ตรวจว่าความเห็นเดิมยังอยู่|
|PASS|Demo flags ทั้ง server/client, QA ปิด, environment แยก ตัด credentials ทดสอบกรณี inherited synthetic DB ใน unit test ไม่พบ browser writes, external requests, API calls จากเกม, cookies, local/session storage หรือ IndexedDB เส้นทาง player/session, organizer/session, health, organizer, privacy และ playground ตอบ 404|
|PASS|HEAD หน้าแรกและ 71 WebP เดิมบน 3116 สำเร็จทุก URL, 73 WebP บน build ตรวจ 3123 ผ่านและ decode ครบ ตรวจ PNG mask dimensions, ไม่มี missing image ใน journey ตรวจ 3116 และ 3124 ซ้ำได้ HTTP 200 พอร์ต 3000, 3116 และ Cloudflare process เดิมยังมี PID เดิม|
|NOT RUN|Supabase compatibility ที่กำหนด PG16/17, load campaign, connected browser E2E, cloud, Vercel, physical iPhone/Safari และการทดสอบผู้เล่นจริง สอง spec เก่า dream.spec.ts และ local-game-persistence.spec.ts ยังอิง flow ก่อน M21 ห้ามใช้เป็นหลักฐาน M22|
|BLOCKED|การยืนยันผลต่าง performance ด้วยเส้นทาง M20 เดียวกัน ไม่มี trace/สคริปต์เดิมที่ทำซ้ำได้ตรงเส้นทาง ไม่มี blocker สำหรับ local demo|

## Simulation

รันด้วย `npm test -- m22.test` ใช้ LCG seed 20261214 รวม 12,000 คู่ seed คะแนน 0–11999 กระจายจำนวน Zone ที่ทำกิจกรรม 0–6 มีพักเดี่ยวและกิจกรรม 1–3 อย่าง และทางเลือกความสัมพันธ์เมื่อมี action เท่านั้น V2.3 ใช้คำถามเดิมรวมความชอบ Zone ส่วน V2.4 ใช้การกระทำเดียวกันบนเมนูร่วม 11 อย่าง คอลัมน์สุดท้ายแทนตั๋วใบแรกด้วยการชิมในสัดส่วน n/11 เมื่อมีตั๋ว n ใบเพื่อจำลองเมนู 12 อย่าง ทั้งหมดเป็นข้อมูลสังเคราะห์

|Persona|V2.3|V2.4 เมนูร่วม|V2.4 เมนูใหม่|
|---|---:|---:|---:|
|foodie|50|1|85|
|music|646|893|860|
|social|1501|393|398|
|chill|2878|2563|2607|
|adventure|1867|1933|1912|
|creativity|483|787|786|
|friendship|2425|3409|3400|
|romance|196|215|223|
|leadership|23|285|271|
|sentimental|1356|379|354|
|competitive|176|772|730|
|wildcard|399|370|374|
|รวม|12000|12000|12000|

พบ foodie 0 ในการทดลองแรกที่เมนูร่วมไม่มีตั๋วอาหาร และคะแนนรองจากการทำสิ่งต่าง ๆ กับเพื่อนมักไปสะสมที่ friendship จึงลดน้ำหนักรองจากครึ่งหนึ่งเหลือหนึ่งในสี่ ตัดคะแนนช่วยทีมจากการถ่ายรูป และให้การดูกับฟังเบากว่าการลงมือ ไม่ใช้ชนิดอาหารหรือการจัดเลี้ยงแทนความชอบชิม ผลสุดท้ายเมื่อมีตั๋วชิมจริง foodie ถึง 85 (0.71%) ขณะที่ friendship ยังสูงสุด 3,400 (28.33%) จากการทักเพื่อนเก่า เชียร์ คุย และเลือกความสัมพันธ์โดยตรง ส่วน sentimental ไม่อาศัยการเดาจากชุดย้อนยุคแล้ว ควรให้เจ้าของลองเส้นทางเหล่านี้และประเมินความสมเหตุผลก่อนเปลี่ยนน้ำหนัก ไม่ถือเป็นสถิติผู้เล่นหรือหลักฐานทางจิตวิทยา

## ภาพและ performance

ภาพ M21 ที่เจ้าของอนุญาตให้ใช้แสดงเสื้อม่วงดาวทองข้างหมี ตรงกับ friendA ใน DreamGame ฉาก 2 เดิม resolveIllustratedNpc คืน null จึงเข้า NpcSprite แบบ SVG ใน npc-sprites.tsx ไม่มีไฟล์รูปเดิมเฉพาะตัว NpcAvatar ก็เป็น SVG คลัง m9a/m9b/m9b-v3 มีตัวละครหลักหกคน ไม่มี Friend A จึงสร้างเฉพาะตัวนี้โดยอ้างอิง Ton และ Note ใช้ PreparedNpcCharacter และรูปตัดจากงานเดียวกันที่ /images/npc/m22/friend-a.webp (327×800, 51,348 bytes) และ friend-a-face.webp (144×144, 7,876 bytes) มี alpha ทั้งคู่ แสดงท่าโบกมือเดียวทุกจุดที่เรียก friendA ไม่มีการเปลี่ยนหมีหรือ NPC ตัวอื่น ภาพย่อจาก screenshot จริงด้านล่าง ต้นฉบับอยู่ใน /tmp/en22/screenshots และ /tmp/en66-m21-screenshots

|ฉาก|Desktop|Mobile|
|---|---|---|
|ทางเข้า M21|[ก่อน](m22-evidence/before-desktop.webp)|[ก่อน](m22-evidence/before-mobile.webp)|
|ทางเข้า M22|[หลัง](m22-evidence/entrance-choice-desktop-chrome.webp)|[หลัง](m22-evidence/entrance-choice-mobile-chrome.webp)|
|แผนที่และตั๋ว|[Desktop](m22-evidence/map-and-tickets-desktop-chrome.webp)|[Mobile](m22-evidence/map-and-tickets-mobile-chrome.webp) · [Food Zone WebKit](m22-evidence/food-zone-mobile-webkit.webp)|
|ผลลัพธ์|[Desktop](m22-evidence/result-desktop-chrome.webp)|[Mobile](m22-evidence/result-mobile-chrome.webp)|

Resource Timing ของรอบแรกพร้อม replay ใน build 3124 เป็น bytes จาก browser รวม cache และไม่รวมการดาวน์โหลดจาก blob ภายในเครื่อง

|Browser|รวม bytes|ภาพ bytes|navigation ms|
|---|---:|---:|---:|
|Chromium desktop|4761275|4414805|125.4|
|Chromium Pixel 5|4819003|4472533|125.3|
|WebKit iPhone 13|4853646|4506613|97|

ทดสอบ CDP Pixel 5 ที่ 1.6 Mbps, RTT 150 ms กับ build 3123 ก่อนแก้สีปุ่ม เล่นถึงผลครั้งแรก 44.16 วินาทีรวมเวลา UI และ automation, navigation 1.46 วินาที, ภาพ 61 requests 3,458,807 bytes พื้นหลังตัวอย่างแบบไม่ติด cache 0.72–2.19 วินาที M20 ใน handoff ระบุ 36.41 วินาทีและ 51 requests รวมทั้ง desktop first-play + replay 4.54 MB (ภาพ 4.20 MB) M22 เดินเข้า Food Zone, แก้คำตอบ, ทดสอบความสัมพันธ์ และเก็บภาพหลายจุด จึงเทียบเวลาโดยตรงไม่ได้

## การรับช่วง

เปิด http://127.0.0.1:3124/ ได้ขณะ process ยังทำงาน สำเนา source ตรงกับ repo ที่ /tmp/en22/review และ distDir .next-m22 build ID VMIaUAvyRh38Y_HwX6_Qf ตัวอย่างชั่วคราวพร้อมให้เจ้าของตรวจและตัดสินใจสลับ demo เท่านั้น ไม่ได้เปลี่ยน 3116 หรือ tunnel ไม่อนุมัติ production

หลักฐานดิบในเครื่องแบบชั่วคราวใต้ /tmp/en22 ได้แก่ all.log, repair, focused-green, final-types.log, final-lint.log, review.log, final-browser.log, review-browser.log, perf.log และ db/{core.log,ops.log,roles-m22b-vitest.log} ห้ามนำทั้งโฟลเดอร์ไปเผยแพร่เพราะมีไฟล์ฐานจำลองและการตั้งค่าทดสอบชั่วคราว

<a id="files"></a>
## รายการไฟล์ M22

เทียบกับสำเนาก่อนเริ่มงาน ไม่รวม diff ที่ตกทอดมาอย่างเดียว

```text
docs/architecture.md
docs/handoff.md
docs/m22-evidence/before-desktop.webp
docs/m22-evidence/before-mobile.webp
docs/m22-evidence/entrance-choice-desktop-chrome.webp
docs/m22-evidence/entrance-choice-mobile-chrome.webp
docs/m22-evidence/food-zone-mobile-webkit.webp
docs/m22-evidence/map-and-tickets-desktop-chrome.webp
docs/m22-evidence/map-and-tickets-mobile-chrome.webp
docs/m22-evidence/result-desktop-chrome.webp
docs/m22-evidence/result-mobile-chrome.webp
docs/m22-party.md
docs/m22-plan.md
docs/m22-verification.md
docs/phase3-question-catalog.md
docs/playtesting-guide.md
public/images/npc/m22/friend-a-face.webp
public/images/npc/m22/friend-a.webp
src/app/api/player/[...path]/route.ts
src/features/contracts/catalog.ts
src/features/registration/player-api.ts
src/features/server/anonymous-planning.test.ts
src/features/server/anonymous-planning.ts
src/features/server/event-lifecycle.integration.test.ts
src/features/server/m192-privacy.integration.test.ts
src/features/server/organizer-analytics.integration.test.ts
src/features/server/organizer.integration.test.ts
src/features/server/persistence.integration.test.ts
src/features/server/persistence.ts
src/features/server/player-api.integration.test.ts
src/features/server/popularity.integration.test.ts
src/features/server/popularity.ts
src/features/server/preference-regression.integration.test.ts
src/features/server/privacy-operations.integration.test.ts
src/features/story/catalog-revision.test.ts
src/features/story/dream-game.tsx
src/features/story/dream.css
src/features/story/dream.test.ts
src/features/story/dream.ts
src/features/story/exploration-map.test.tsx
src/features/story/exploration-map.tsx
src/features/story/m13-14-layout-polish.test.tsx
src/features/story/m13-16-refinements.test.tsx
src/features/story/m14-1-scoring-audit.test.ts
src/features/story/m14-2-scoring-v2.test.ts
src/features/story/m20-scoring-v22.test.ts
src/features/story/m21-scoring-v23.test.ts
src/features/story/m21-simplification.test.tsx
src/features/story/m22.test.ts
src/features/story/npc-sprites.test.tsx
src/features/story/npc-sprites.tsx
src/features/story/party-interactions.tsx
src/features/story/persona-catalog.ts
src/features/story/persona-scoring-v2.ts
src/features/story/personality-expansion.test.ts
src/features/story/postgame-hub.tsx
src/features/story/preference-editor.tsx
src/features/story/scene-stage.tsx
src/features/story/session.ts
src/features/story/story-dialogue.ts
src/features/story/zone-flow.ts
tests/e2e/database-free-demo.spec.ts
tests/e2e/m20-feedback.spec.ts
tests/operations/load.test.ts
tests/operations/restored-scoring.test.ts
tests/operations/retention-operator.test.ts
tests/operations/runtime-role.test.ts
tests/operations/supabase-compatibility.test.ts
```
