# คู่มือ Supabase PostgreSQL → Vercel (synthetic staging เท่านั้น)

## เดโมผ่าน Cloudflare Tunnel (ทำภายหลังด้วยตัวเอง)

เดโมสำหรับเพื่อนเป็นโหมด **ไม่ใช้ฐานข้อมูล** แยกจากขั้นตอน Supabase/Vercel ด้านล่าง เริ่มในเครื่องเจ้าของด้วย `npm run demo` แล้วรอข้อความ `Ready` ที่ `http://127.0.0.1:3116` หากพอร์ต3116ไม่ว่าง launcher จะเลือก3117–3120 และแสดงพอร์ตจริง ห้ามใช้พอร์ต3000ของ IRMS; เกมรับเฉพาะ loopback และไม่เปิด tunnel เอง

เมื่อเจ้าของตรวจเกมและยอมรับการเปิดให้เพื่อนเข้าถึงแล้ว จึงเปิด Cloudflare Tunnel เองในอีก terminal โดยชี้ไปที่ `http://127.0.0.1:<พอร์ตจริง>` ด้วยเครื่องมือ/บัญชีที่เจ้าของดูแล ตัวอย่างคำสั่งเมื่อพอร์ต3116พร้อม: `cloudflared tunnel --url http://127.0.0.1:3116` ส่ง URL ให้เฉพาะผู้ทดสอบที่ตั้งใจไว้ และหยุด tunnel/เดโมหลังทดสอบ ไม่ใส่ `DATABASE_URL` หรือ credential ลงคำสั่งหรือ URL หลีกเลี่ยงชื่อจริง/เลขนักศึกษา/ข้อมูลส่วนบุคคล การเล่นไม่ยืนยันการเข้าร่วมงานจริง

แอปเดโมไม่ส่งคำตอบไป API และไม่ใช้ browser storage แต่ผู้ให้บริการ tunnel/เครือข่ายอาจบันทึก IP, URL และเวลา เจ้าของต้องตรวจการตั้งค่าการเข้าถึงและบันทึกของผู้ให้บริการก่อนแชร์ลิงก์ การทดสอบในเครื่องไม่ใช่หลักฐานความปลอดภัยของ public tunnel หรือการอนุมัติเปิด production; production ยังคง NO-GO ตามข้อกำหนดด้านล่าง

อัปเดตสถานะ 2026-12-13 · Next.js/Prisma **6.19.3** เดิม · custom session/auth/authorization เดิม ไม่ใช้ Supabase Auth, Storage, Realtime, SDK หรือ Data API ในเบราว์เซอร์

สถานะล่าสุด: เจ้าของรายงานและยืนยันขั้นตอนฐานข้อมูล Supabase synthetic staging วันที่13ธันวาคม2026ตามข้อ0 ด้านล่าง Agentบันทึกเอกสารเท่านั้น ไม่ได้เข้าถึงcredentialหรือทดสอบcloudซ้ำ Vercel/organizer login/transaction pooler runtimeยัง NOT RUN และproduction collectionยังปิดอยู่

## 0. สถานะปัจจุบัน — หลักฐานที่เจ้าของยืนยัน 13 ธันวาคม 2026

แหล่งหลักฐานคือรายงานตรวจยืนยันของเจ้าของในคำขอนี้ ไม่ใช่ผล cloud test ที่agentรัน Agentไม่ได้เข้าถึงcredentials/ฐานข้อมูล/บัญชีหรือdeployในงานอัปเดตเอกสารนี้ เป้าหมายเดิมคือ EN66-Reunion project gquhxteqwaereoeawkxo, UUID92966103-0f96-4a80-9040-5b5989ced7ed, postgres/public, preview/synthetic-only

- **PASS — เจ้าของยืนยัน:** managed PostgreSQL17.12 session poolerและstrict TLSผ่านLinux ARM64, Node22.19.0, Prisma6.19.3
- **PASS — เจ้าของยืนยัน:** migration exit0; ครบ14migrations/checksumตรง,0unresolved,19ตารางพร้อมownershipถูกต้อง,9EN66 functions
- **PASS — เจ้าของยืนยัน:** permissions COMMIT, RLS19ตาราง/18backend policies, API privilegesที่ทดสอบถูกปฏิเสธ, runtimeอ่านParticipantได้และอ่านmigration historyไม่ได้
- **PASS — เจ้าของยืนยัน:** Data APIปิด และไม่มีpublication tablesในpublic/en66_private หมายถึง0สมาชิกpublication ไม่ใช่ไม่มี19ตารางแอป/ledger
- **PASS — เจ้าของยืนยัน:** bootstrap exit0 และSQLอิสระยืนยันมีsynthetic-adminเพียง1บัญชี roleadmin
- **NOT RUN:** organizer login, transaction pooler runtime behavior และVercel configuration/deployment/cloud application verification ยังไม่ถือว่าบัญชีมีอยู่แล้วเท่ากับloginผ่าน หรือsessionpoolerผ่านแล้วเท่ากับtransactionpoolerผ่าน

ข้อมูลนี้แทนที่ตัวบล็อกagentไม่มีDATABASE_URL, สถานะเดิมpublic0/ไม่มีledger และขั้นตอนถัดไปเดิมให้รันmigration/permissions/bootstrap เก็บรายงานวันที่12และคำสั่งเดิมเป็นประวัติ/อ้างอิงเท่านั้น **อย่ารันsetup/migration/bootstrapซ้ำหรือสร้างroles/marker/adminใหม่เพื่ออัปเดตเอกสาร** ผลlocal17.11/16.15ที่agentเคยทดสอบยังแยกจากหลักฐานmanaged17.12ของเจ้าของ ไม่มีการสร้างpath/logcloudหรือผลทดสอบใหม่ขึ้นมา

**milestoneถัดไป:** เจ้าของreviewโค้ดล่าสุด/diffและregression testที่ยังuntracked แล้วpublishโค้ดที่reviewแล้วผ่านGit workflowที่อนุมัติ จากนั้นจึงตั้งVercel synthetic stagingด้วยruntime-only credential, strictTLS/CA, exactHTTPS origin, preview/synthetic-onlyและproduction approval0 แล้วตรวจcloud health/gameplay/recovery/authorization, organizer loginและtransactionpoolerจริง งานเอกสารนี้ไม่ได้อนุญาตstage/commit/push/merge/configure/deploy

Productionยัง**NO-GO**: security/dependency findings, final legal/privacy acceptance, provider/log requirements, backup/export erasureและretention schedulingไม่เปลี่ยนหรือถือว่าผ่านเพิ่มเพราะฐานข้อมูลพร้อม รายละเอียดหลักฐาน/สถานะรวมอยู่ในmaster-release-readiness.md ข้อปฏิบัติด้านความปลอดภัยและprivacyเดิมยังใช้ทั้งหมด

## 1. ขอบเขตและจุดหยุด

- ใช้เฉพาะ project ใหม่ที่เจ้าของยืนยันว่าแยกจากข้อมูลจริง และใส่ข้อมูลสังเคราะห์เท่านั้น ชื่อเล่น/เลขท้าย/คำตอบ/บัญชีผู้จัดต้องเป็น fixture ไม่ใช่บุคคลจริง
- production ของ provider Supabase **ถูกปฏิเสธ** ใน milestone นี้ แม้ตั้ง approval flags เป็น1 ห้ามเปลี่ยน guard เพื่อเปิดจริง
- dependency audit เดิมยังมี6 findings (omit-dev3high); ไม่มี upgrade หรือการรับรองว่าปลอดภัยใหม่ ต้องมี security disposition ก่อนปล่อยสู่สาธารณะ
- ยังต้องอนุมัติ legal controller/basis, final notice, processor terms/region/transfers/logs, rights procedure, backup/export erasure และ scheduler แยกต่างหาก นโยบาย cancellation30วัน/postponement6เดือน/actual-end90วันเดิมไม่เปลี่ยน

## 2. เลือก connection ให้ถูกชนิด

| การใช้งาน | endpoint ที่รองรับ | username ใน URL | เงื่อนไข EN66 |
| --- | --- | --- | --- |
| Runtime direct | `db.PROJECT_REF.supabase.co:5432` | `en66_app_stage` | `EN66_SUPABASE_CONNECTION_MODE=direct` |
| Runtime shared session pooler | host จาก Connect, port5432 | `en66_app_stage.PROJECT_REF` | mode=session |
| Vercel runtime shared transaction pooler | hostเดียวกัน, port6543 | `en66_app_stage.PROJECT_REF` | mode=transaction, `pgbouncer=true`, poolเริ่มที่1 |
| Migration/bootstrap/retention | direct5432 หรือ shared session5432 | ชื่อ role แยกตามงาน; เติม `.PROJECT_REF` เฉพาะ shared pooler | ห้าม transaction6543 และห้าม `pgbouncer` |

Direct มักต้อง IPv6 หรือบริการ IPv4 เพิ่ม; shared pooler ใช้ IPv4 ได้ ให้คัดลอก host **ทั้งชื่อ** จาก Connect ห้ามเดา cluster index จาก region รูปแบบ username ของ shared poolerต่างจาก PostgreSQL `current_user`: เช่น URL `en66_app_stage.PROJECT_REF` แต่ SQL ต้องได้ `en66_app_stage` ส่วน dedicated pooler6543/custom domains ยังไม่ได้ enable ใน guard นี้ [Supabase connections](https://supabase.com/docs/guides/database/connecting-to-postgres)

สำหรับ Supavisor transaction ให้ใช้ `pgbouncer=true` เพื่อปิด prepared statement behavior ที่ไม่รองรับ ขณะที่ direct/session รองรับได้ ห้ามนำ transaction URL ไป migrate [Supabase Prisma](https://supabase.com/docs/guides/database/prisma), [prepared statements](https://supabase.com/kb/troubleshooting/disabling-prepared-statements-qL8lEL)

Prisma6 ใช้ `schema=public&sslmode=require&sslaccept=strict` ทุก URL; ห้าม disable TLS หรือ accept_invalid_certs ถ้า CA ของ providerไม่อยู่ใน trust store ให้เตรียม certificate ที่ตรวจสอบที่มาแล้วและใช้ `sslcert` ซึ่ง Prisma resolve เทียบโฟลเดอร์ prisma อย่าแก้ให้ข้ามตรวจ certificate [Prisma6 PostgreSQL](https://www.prisma.io/docs/orm/v6/overview/databases/postgresql)

**psql ไม่ใช้ query parameters ชุดเดียวกับ Prisma**: สำหรับ OWNER_PSQL_URL ให้ใช้ libpq `sslmode=verify-full` และ `sslrootcert` ตาม CA ที่ตรวจแล้ว ไม่ใส่ `schema`/`sslaccept`/`pgbouncer` เข้า psql URL อย่าลดการตรวจ TLS เพื่อแก้ connection failure

Prisma6 มี `directUrl` ได้ แต่ EN66 ไม่เพิ่ม fieldที่บังคับ migration secret ใน app/build และไม่แก้ schema/history: tools แยกใช้ `DATABASE_URL` ของ role เฉพาะงานใน shellเฉพาะ ก่อนเรียก Prisma CLI ส่วน Vercel มีเฉพาะ runtime credential [Prisma6 config contract](https://www.prisma.io/docs/orm/v6/reference/prisma-config-reference#datasourcedirecturl-removed)

## 3. เตรียม role และ target marker ด้วยเจ้าของเอง

> อ้างอิงสำหรับprojectใหม่เท่านั้น: targetปัจจุบันมีmarkerอยู่แล้ว ขั้นตอนsetupที่เสร็จแล้วไม่ใช่next action ดูสถานะล่าสุดข้อ0

1. ตรวจ project reference, host และ project isolation ใน Dashboardก่อนเริ่ม ปิด **Enable Data API**, automatic exposure และอย่าเพิ่ม EN66 tables ใน Realtime publications ไม่เผย API keysให้แอป [Supabase API security](https://supabase.com/docs/guides/api/securing-your-api)
2. เก็บ connection/password ใน secret manager/local shellที่ป้องกัน ห้าม commit `.env`, ใส่ URLใน screenshot/log หรือใช้ postgresเป็น runtime credential
3. เจ้าของใช้ SQL Editor หรือ psql owner connectionที่ตรวจ TLS/ปลายทางแล้ว สร้าง4 loginsแยกกัน ตัวอย่าง **คำสั่งสำหรับเจ้าของ ไม่ได้รันบน cloudโดย agent**:

```sql
CREATE ROLE en66_migrate_stage LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
CREATE ROLE en66_app_stage LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
CREATE ROLE en66_bootstrap_stage LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
CREATE ROLE en66_operator_stage LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
-- ให้เจ้าของจัดการ object ของ migration role ได้; อย่าสลับทิศทาง grant
GRANT en66_migrate_stage TO postgres WITH INHERIT TRUE, SET TRUE;
```

ตั้ง strong password แยกกันผ่าน secret workflow; ใน psql ใช้ `\password ROLE` เพื่อลด secretใน history ตัวอย่างกว้างใน provider quickstartที่ให้ BYPASSRLS/CREATEDB/ALL ทุกตาราง **ไม่ใช่ permission modelของ EN66** อย่า grant owner/admin/API roles ให้4loginsนี้

4. สร้าง UUID ใหม่หนึ่งตัวสำหรับ staging target นี้ ตั้ง project_refจาก Dashboard และใช้ private markerเป็นหลักฐานเพิ่มจาก host/project-qualified username/TLS ตัวอย่าง:

```sh
psql "$OWNER_PSQL_URL" -X -v ON_ERROR_STOP=1 \
  -v migration_role=en66_migrate_stage -v runtime_role=en66_app_stage \
  -v bootstrap_role=en66_bootstrap_stage -v operator_role=en66_operator_stage \
  -v project_ref="$VERIFIED_PROJECT_REF" -v target_id="$NEW_TARGET_UUID" \
  -f scripts/supabase-target.sql
```

template นี้สร้าง `en66_private.target_identity` ที่ migration roleเป็นเจ้าของ มี environment=preview และ synthetic_only=true ให้3backendrolesอ่านอย่างเดียว ไม่ใช่ environment labelอย่างเดียวเพื่อพิสูจน์ target ไม่มี `IF NOT EXISTS`/upsertที่เขียนทับ markerเดิม; ถ้ามี markerอยู่แล้วให้หยุดและตรวจ แก้ project/UUIDตามใจเพื่อผ่าน guardไม่ได้ และ markerไม่ใช่หลักฐานอิสระว่าคนไม่เคยใส่ข้อมูลจริง—เจ้าของยังต้องรับผิดชอบ isolation

มีการ revoke PUBLIC CREATE บน public, ตั้ง default grantsของ **migration roleเท่านั้น**, และให้ migration roleมี CREATE บนฐานpostgresสำหรับ `CREATE SCHEMA IF NOT EXISTS` ใน migration001 ซึ่ง PostgreSQLตรวจสิทธิ์แม้ publicมีแล้ว สิทธินี้ไม่ใช่ CREATEDB และไม่ให้ runtime/bootstrap/retention ไม่มีการแก้สิทธิ์ ownerภายใน Supabaseแบบกว้าง

## 4. Migration และ permissions (ทำ manual แยกจาก Vercel)

> เจ้าของยืนยันmigrationและpermissionsเสร็จ13ธันวาคม2026แล้ว คำสั่งด้านล่างเก็บเป็นอ้างอิง ไม่ใช่คำสั่งให้รันซ้ำบนtargetปัจจุบัน

ใช้ตัวแปรจาก `.env.supabase.example` ใน shellส่วนตัวของ operator เปลี่ยน DATABASE_URL เป็น migration credential + direct/session5432; ตั้ง modeตามจริง ตั้ง `EN66_CONFIRM_TARGET_ID` เป็น UUID เดียวกับ marker และ `EN66_MIGRATION_APPROVAL_REFERENCE` เป็นบันทึกอนุมัติ synthetic rehearsal ห้ามใส่ credentialนี้ใน Vercel

```sh
node --experimental-strip-types --loader ./scripts/server-tool-loader.mjs \
  scripts/migrate-supabase.mjs --authorized-synthetic-supabase
# เมื่อ identity และ authorization ผ่านแล้ว และเจ้าของอนุมัติให้ migrate จึงเพิ่ม --execute
node --experimental-strip-types --loader ./scripts/server-tool-loader.mjs \
  scripts/migrate-supabase.mjs --authorized-synthetic-supabase --execute
```

คำสั่งแรกตรวจ identityเท่านั้น ไม่เรียก migrate statusหรือแก้ ledger ตัวหลังใช้ Prisma migrate deployบน URLที่ตรวจแล้ว ต้องพบ database postgres, current_user/session_userตรง migration role, current_schema=public, marker owner/project/UUID/preview/syntheticตรงกัน, roleไม่มีสิทธิ์กว้างหรือ memberships ห้ามใช้ migrate dev/reset/db push หรือแก้ checksum/resolve migrationจริงเพื่อข้าม error

หลังครบ14 migrations รันใน owner psql connectionเดิม:

```sh
psql "$OWNER_PSQL_URL" -X -v ON_ERROR_STOP=1 \
  -v migration_role=en66_migrate_stage -v runtime_role=en66_app_stage \
  -v bootstrap_role=en66_bootstrap_stage -v operator_role=en66_operator_stage \
  -v project_ref="$VERIFIED_PROJECT_REF" -v target_id="$NEW_TARGET_UUID" \
  -f scripts/supabase-permissions.sql
```

scriptนี้ตรวจ19ตารางรวม ledger, ตรวจเจ้าของ, revoke API/PUBLIC grantsเฉพาะ EN66 objects, enable RLS, ให้ policyเฉพาะ3backendrolesโดยยังต้องผ่าน GRANTรายตารางเดิม, ปิด function EXECUTEและกำหนด search_path แล้วเรียก runtime/bootstrap/operator grantsเดิม ไม่มี SECURITY DEFINER หรือ BYPASSRLS และไม่ให้ runtimeเป็นเจ้าของตาราง `_prisma_migrations`ไม่มี backend policy ใช้ ownerสำหรับ migrationเท่านั้น รันซ้ำหลัง authorized migrationsในอนาคตขณะ Data APIยังปิด

ตรวจผลจริงก่อนเปิด staging:

```sql
SELECT current_database(),current_user,session_user,current_schema();
SELECT * FROM en66_private.target_identity;
SELECT has_table_privilege('anon','public."Participant"','SELECT'),
       has_table_privilege('authenticated','public."Participant"','SELECT'),
       has_table_privilege('service_role','public."AnonymousSnapshot"','SELECT'); -- ทั้งหมด false
SELECT has_function_privilege('service_role','public.en66_deadline_reached(timestamp without time zone,timestamp with time zone)','EXECUTE'); -- false
SELECT pg_get_userbyid(relowner),relrowsecurity FROM pg_class WHERE oid='public."Participant"'::regclass; -- migration role,true
SELECT * FROM pg_default_acl WHERE defaclrole='en66_migrate_stage'::regrole;
```

Data API disable, ACL, RLS และ function permissions เป็นคนละชั้น service_roleอาจ BYPASSRLS จึงต้องไม่มี table/function grantด้วย ห้ามเพียงเปิด RLSแล้วเชื่อว่าไม่มี bypass ตรวจ API settings/publicationsจริงด้วย ตัวอย่างนี้ไม่แทนการตรวจ managed serviceของเจ้าของ

## 5. Bootstrap และ Vercel staging

> เจ้าของยืนยันbootstrapแล้ว13ธันวาคม2026; organizer loginและส่วนVercelยัง NOT RUN ให้review/publishโค้ดก่อน แล้วจึงดำเนินmilestoneใหม่ตามข้อ0

Bootstrap: เปลี่ยน local secret shellเป็น bootstrap-role direct/session5432, ตั้ง `EN66_CONFIRM_TARGET_ID`, `EN66_BOOTSTRAP_APPROVAL_REFERENCE`; ใช้ชื่อบัญชีขึ้นต้น synthetic- เท่านั้น ส่ง passphraseทาง stdinโดยไม่เก็บใน history:

```sh
read -rs EN66_BOOTSTRAP_PASSPHRASE
printf '%s' "$EN66_BOOTSTRAP_PASSPHRASE" | node --experimental-strip-types \
  --loader ./scripts/server-tool-loader.mjs scripts/bootstrap-organizer.mjs \
  synthetic-admin admin --authorized-synthetic-supabase
unset EN66_BOOTSTRAP_PASSPHRASE
```

loaderเล็กนี้ใช้ Node22 native type stripping เพื่อ resolve extensionless TS importsของ sourceเดิม ไม่มี packageเพิ่มหรือ download; Node22อาจแสดง experimental warnings การตรวจ import chainและปฏิเสธ CLIที่ไม่ได้รับอนุญาติทดสอบแล้ว แต่การ bootstrapจริงผ่าน Supabase poolerยัง NOT RUN

เจ้าของตั้ง Vercelด้วยตัวเองหลังอนุมัติ: Native Node22, HTTPS exact origin, `EN66_ENVIRONMENT=preview`, `EN66_LOCAL_PERSISTENCE=0`, synthetic flag1, provider=supabase, database=postgres, project/target/host/mode/4role namesตรง marker/config และ DATABASE_URLเฉพาะ runtime ไม่มี passwordsของ migration/bootstrap/operator ไม่มี NEXT_PUBLIC database secrets/API keys ค่าเริ่มต้น transaction pool=1 จำกัดได้1–4ต่อinstance จำนวนรวมข้ามinstancesยังต้องวัดกับ planจริง ไม่อ้างว่าผ่าน loadบน cloud

Build command: `npx prisma generate && npm run build` **ไม่มี migrateใน build** Installใช้ lockfileเดิม อย่าอัปเกรดเพื่อแก้ auditโดยไม่ได้อนุมัติ คง `EN66_ENABLE_QA=0`, `EN66_PRODUCTION_COLLECTION_APPROVED=0`, `EN66_RETENTION_POLICY_APPROVED=0` ค่า role namesที่ไม่ใช่ runtimeเป็นเพียงชื่อ ไม่ใช่เหตุผลให้เอา operator credentialsไป Vercel

ทดสอบด้วย fixtureเท่านั้น: `/api/health?check=ready`, registration→refresh→replay, organizer analytics/draw authorization, full notice/consent, privacy withdrawal, questionnaire catalog/optional behaviorเดิม ถ้า identity mismatch จะ503โดยไม่เปิดเผย topology ให้ตรวจ secret/config/logที่ปลอดภัย อย่าเปลี่ยน guardให้ผ่าน

## 6. Retention/backup/export

เวลาเปิดสำรวจเดิม/สิ้นสุดจริง/ประกาศยกเลิกต้องเป็นข้อเท็จจริงและแก้ยืดไม่ได้ ใช้ deadlineที่ถึงก่อน: cancellation+30วัน, indefinite postponementจาก openingเดิม+6เดือนปฏิทินกรุงเทพฯ หรือ event-end+90วัน; prize completionลบทะเบียนได้ก่อน ใช้ in-memory display nameและแยกทะเบียน Lucky Drawเหมือนเดิม

operator shellแยก: role=en66_operator_stage, direct/session5432, `EN66_CONFIRM_DATABASE=postgres`, confirm targetUUIDและ `EN66_RETENTION_APPROVAL_REFERENCE`; เริ่ม dry-runเสมอ:

```sh
node --experimental-strip-types --loader ./scripts/server-tool-loader.mjs \
  scripts/retention.mjs --authorized-synthetic-supabase
# การลบ synthetic fixtureต้องได้รับอนุมัติแยกและถึง deadline จึงเพิ่ม --execute
```

อย่าใช้ production-operator flagเพื่อข้าม staging guard ไม่มี scheduler/production deletionถูกตั้งค่าในงานนี้ เก็บ withdrawal/closure/deadline ledgerที่เชื่อถือได้ไว้เทียบก่อนrestore ปิดtrafficระหว่างrestore ห้ามเปิดข้อมูลที่ลบแล้วกลับมา ลบ/หมดอายุ CSVและสำเนาสำรองภายนอกตามนโยบายด้วย ไม่อ้างว่า Supabase backup retention/PITRหรือการลบไฟล์นอกฐานผ่านแล้ว ถ้า restoreไปprojectอื่น อย่าคัดลอก target markerเดิมแล้วเปิด traffic; ต้องมีการตรวจ/อนุมัติ rebind พร้อม lifecycle/erasure reconciliationโดยเจ้าของ ไม่ให้เปลี่ยนวันเปิด/retention pin

## 7. สิ่งที่ยังต้องพิสูจน์บน managed staging

> รายการด้านล่างเป็นประวัติสถานะก่อนเจ้าของยืนยันวันที่13ธันวาคม2026 ไม่ใช่รายการที่ยัง NOT RUN ทั้งหมดในปัจจุบัน ข้อ0เป็นแหล่งสถานะล่าสุด: session/TLS/migration/schema/permissionsที่ทดสอบ/Data API/publication membership/bootstrap ผ่านตามรายงานเจ้าของแล้ว ส่วนorganizer login, transaction pooler runtime, Vercel/cloud application verification และเงื่อนไขprovider/legal/backup/retentionอื่นยังไม่ถือว่าผ่าน

project17.12/host+regionและCAจริง, direct IPv6/session reachability, custom-role pooler login/current_user, catalog visibility, owner/default grants/event triggers, Data API/GraphQL/Realtime disable, real prepared-statement/transaction-pooler behavior, Vercel pooling/concurrency/TLS/secret isolation, browser cookie/recovery/export, retention/restoreผ่าน provider, quotas/log/backup/processor terms ยัง NOT RUN ทั้งหมดต้องใช้ synthetic dataและ authorizationของเจ้าของก่อน จะไม่ถือ local PostgreSQL PASSเป็น cloud compatibilityหรือ production readiness

## 8. Execute recovery — Linux Node22.19 / Prisma6.19.3

> ประวัติการกู้คืนวันที่12ธันวาคม2026: ตัวบล็อกcredentialและnext actionในส่วนนี้ถูกแทนที่ด้วยหลักฐานเจ้าของวันที่13ในข้อ0 เก็บroot cause/คำสั่ง/แนวทางหยุดเมื่อpartialไว้ ไม่ต้องรันmigrationซ้ำหรือขอcredentialเพื่อยืนยันเอกสาร

สาเหตุที่ยืนยันแล้ว: `require.resolve('prisma')` ใช้ root export ซึ่งในแพ็กเกจ6.19.3ชี้ `build/types.js` ที่ไม่มีอยู่ ไม่ใช่ CLI แม้ packageมี `main` อีกค่า จึงล้มก่อน spawn และข้อความcatchเดิมซ่อนขั้นตอนที่ล้ม แก้เป็น public CLI export `prisma/build/index.js` ซึ่งตรง `bin.prisma` ทดสอบบน Linux ARM64/Node22.19.0แล้ว ไม่ใช่การแก้ password/TLS และไม่เปลี่ยน dependency

เครื่องมือตรวจ identity **และ** migration historyใน dry-run: ยอมรับฐานpublicว่างที่ไม่มีledger หรือครบ14ชื่อ/checksumที่จบทั้งหมดเท่านั้น ถ้าพบบางส่วน/unfinished/rolled_back/checksumต่าง ให้หยุด ไม่ migrate resolve/reset/repair อัตโนมัติ หลังexecuteจะอ่านledgerอีกครั้งและตรวจchecksumจากไฟล์เดิม ไม่ใช้ exit0อย่างเดียว

Diagnosticsแยก configuration, identity, migration-preflight, cli-resolution, subprocess-launch, migration-execution และ migration-verification ออกเฉพาะ phase/รหัสที่ปลอดภัย/exit status/signal ไม่ forward stdout/stderrดิบของลูกโปรเซส ไม่พิมพ์URL/password/token ถ้าtimeoutหรือoutputเกินbufferให้ถือว่าอาจเริ่มmigrationแล้วและตรวจhistoryแบบอ่านอย่างเดียวก่อน ไม่ retryวน

สถานะงานกู้คืน: local strict-TLS PostgreSQL17/Linux executeครบ14และตรวจอิสระผ่าน แต่ agent **ไม่มี DATABASE_URLใน inherited environment** จึงไม่ได้เชื่อมต่อหรือเขียนSupabase และไม่ได้ค้นไฟล์ส่วนตัว/historyเพื่อหาsecret สถานะpublic0tables/ไม่มีledgerบนcloudเป็นข้อมูลที่เจ้าของรายงานก่อนเริ่มงาน ยังไม่ได้ตรวจซ้ำโดยagent ข้ออนุมัติข้างล่างใช้เฉพาะmigration14เดิม ไม่รวมpermissions/organizer/Vercel

### คำสั่งกู้คืนอ้างอิงเดิม (ไม่ใช่ขั้นตอนถัดไปของtargetที่setupสำเร็จแล้ว)

ใช้ Terminalที่มี **DATABASE_URLเดิมที่ยืนยันแล้ว** ไม่กรอกpasswordใหม่และไม่พิมพ์ค่าออกมา เริ่มที่repository root ทำLinux dependency snapshotแยกจากmacOS node_modulesและไม่คัดลอก.env:

```sh
cd /Users/pangkanlayanee/Projects/en66-reunion
# ต้องมีตัวแปรเดิมในshellนี้ก่อน; ไม่อ่านไฟล์secretหรือhistory
en66_prepare_migration_linux() {
  [ -n "${DATABASE_URL:-}" ] || { echo 'BLOCKED: DATABASE_URL is not available in this shell'; return 1; }
  export DATABASE_URL
  export RECOVERY_LINUX_STAGE="$(mktemp -d /private/tmp/en66-owner-migration-linux-XXXXXX)"
  mkdir "$RECOVERY_LINUX_STAGE/node_modules"
  rsync -a src prisma scripts package.json package-lock.json "$RECOVERY_LINUX_STAGE/"
  docker run --pull=never --rm --platform linux/arm64 \
  -v "$RECOVERY_LINUX_STAGE:/work:ro" \
  -v "$RECOVERY_LINUX_STAGE/node_modules:/work/node_modules" -w /work \
  -e DATABASE_URL=postgresql://unavailable@127.0.0.1:1/postgres \
  node:22.19.0-bookworm sh -c \
  'npm ci --ignore-scripts --no-audit --no-fund && node node_modules/prisma/build/index.js generate'
}
en66_prepare_migration_linux
```

ไม่ส่งcloud credentialเข้าinstall container; ใช้lockfileเดิม ไม่มีnpx downloadCLIอื่น ถ้าต้องการใช้snapshotที่agentทดสอบแล้วแทนการติดตั้งซ้ำ ให้ใช้ `/private/tmp/en66-migration-recovery-linux-0gp9eey2` ซึ่งมีLinux dependenciesและsourceที่แก้แล้ว ตรวจว่าไฟล์ยังอยู่และไม่เปลี่ยนเป็นnode_modulesของmacOS

ฟังก์ชันต่อไป pin **เฉพาะ targetที่อนุมัติ** และ remap CA pathในหน่วยความจำให้Linux ไม่ลดTLS:

```sh
en66_migrate_linux() {
  [ -n "${DATABASE_URL:-}" ] || { echo 'BLOCKED: export the existing verified DATABASE_URL'; return 1; }
  export DATABASE_URL
  [ -f "${RECOVERY_LINUX_STAGE:-}/scripts/migrate-supabase.mjs" ] || { echo 'BLOCKED: verified Linux snapshot unavailable'; return 1; }
  [ -f "${RECOVERY_LINUX_STAGE:-}/node_modules/prisma/build/index.js" ] || { echo 'BLOCKED: Linux dependencies unavailable'; return 1; }
  [ -r "$HOME/.postgresql/prod-ca-2021.crt" ] || { echo 'BLOCKED: approved CA unavailable'; return 1; }
  docker run --pull=never --rm --platform linux/arm64 \
    -v "$RECOVERY_LINUX_STAGE:/work:ro" \
    -v "$HOME/.postgresql/prod-ca-2021.crt:/certs/prod-ca-2021.crt:ro" -w /work \
    -e DATABASE_URL \
    -e EN66_DATABASE_PROVIDER=supabase -e EN66_LOCAL_PERSISTENCE=0 \
    -e EN66_ENVIRONMENT=preview -e EN66_SYNTHETIC_DATA_ONLY=1 \
    -e EN66_DATABASE_NAME=postgres -e EN66_PRODUCTION_COLLECTION_APPROVED=0 \
    -e EN66_RETENTION_POLICY_APPROVED=0 \
    -e EN66_SUPABASE_PROJECT_REF=gquhxteqwaereoeawkxo \
    -e EN66_SUPABASE_POOLER_HOST=aws-0-ap-northeast-1.pooler.supabase.com \
    -e EN66_SUPABASE_CONNECTION_MODE=session \
    -e EN66_SUPABASE_TARGET_ID=92966103-0f96-4a80-9040-5b5989ced7ed \
    -e EN66_CONFIRM_TARGET_ID=92966103-0f96-4a80-9040-5b5989ced7ed \
    -e EN66_MIGRATION_DATABASE_USER=en66_migrate_stage \
    -e EN66_RUNTIME_DATABASE_USER=en66_app_stage \
    -e EN66_BOOTSTRAP_OPERATOR_USER=en66_bootstrap_stage \
    -e EN66_RETENTION_OPERATOR_USER=en66_operator_stage \
    -e EN66_MIGRATION_APPROVAL_REFERENCE=EN66-20261212-SYNTHETIC-MIGRATION-APPROVED \
    node:22.19.0-bookworm node --experimental-strip-types \
      --loader ./scripts/server-tool-loader.mjs --input-type=module -e '
        const url=new URL(process.env.DATABASE_URL);
        if([...url.searchParams.keys()].some(k=>url.searchParams.getAll(k).length!==1)) {
          console.error("Ambiguous connection options; stopped."); process.exit(1);
        }
        url.searchParams.set("sslcert","/certs/prod-ca-2021.crt");
        const {runMigration}=await import("./scripts/migrate-supabase.mjs");
        process.exitCode=await runMigration({env:{...process.env,DATABASE_URL:url.toString()},args:process.argv.slice(1)});
      ' -- --authorized-synthetic-supabase "$@"
}

# ใช้ && เพื่อไม่executeต่อหากdry-runล้ม; อนุมัติอ้างอิงข้างบนครอบคลุม14migrationsเดิมเท่านั้น
 en66_migrate_linux && en66_migrate_linux --execute
```

อย่าใช้ `set -x`, echo/env dumps, บันทึกsecretในไฟล์ หรือ commit container/imageที่มีcredentials Dockerนี้เป็นephemeral/--rm; mountsourceและCA read-only พารามิเตอร์username/projectในURLต้องตรง shared session poolerที่อนุมัติ ไม่ใช่postgresหรือruntime role ถ้า gateปฏิเสธอย่าปรับguardเพื่อให้ผ่าน

### ตรวจหลังexecute และกรณีล้ม

เจ้าของใช้ SQL Editorของprojectที่ยืนยันแล้ว หรือpsql verify-fullเดิมที่ผ่านแล้ว ตรวจแบบอ่านอย่างเดียว (อย่าinclude `logs`/secrets):

```sql
BEGIN READ ONLY;
SELECT current_database(),current_user,current_schema();
SELECT project_ref,target_id,environment,synthetic_only
  FROM en66_private.target_identity WHERE id=1;
SELECT migration_name,checksum,finished_at IS NOT NULL AS completed,
       rolled_back_at IS NOT NULL AS rolled_back
  FROM public._prisma_migrations ORDER BY migration_name;
SELECT count(*) AS total,
       count(*) FILTER (WHERE finished_at IS NULL OR rolled_back_at IS NOT NULL) AS unresolved
  FROM public._prisma_migrations; -- 14,0
SELECT tablename,tableowner FROM pg_tables WHERE schemaname='public' ORDER BY tablename;
-- 19 tables รวมledger; ownerต้องเป็นen66_migrate_stage
SELECT proname FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
 WHERE n.nspname='public' AND proname LIKE 'en66\_%' ESCAPE '\' ORDER BY proname; -- 9 EN66 functions
SELECT conname FROM pg_constraint c JOIN pg_namespace n ON n.oid=c.connamespace
 WHERE n.nspname='public' AND conname IN
 ('draw_digits_ascii','notice_acknowledgement_pair','playthrough_kind_valid','en66_lifecycle_valid'); -- 4
COMMIT;
```

ต้องเทียบชื่อทั้ง14กับ `prisma/migrations` และchecksumกับSHA256ไฟล์เดิม; toolตรวจอัตโนมัติแล้วแต่การตรวจอิสระยังจำเป็น ตรวจmarkerเป็น gquhxteqwaereoeawkxo/92966103-0f96-4a80-9040-5b5989ced7ed/preview/true ไม่ถือว่าexit0พิสูจน์permissions/RLSหรือVercelด้วย

ถ้าmigration-execution/verificationล้ม หรือพบจำนวน/ชื่อ/สถานะไม่ตรง: หยุดcloud writes ไม่กดexecuteซ้ำ ไม่ใช้migrate resolve/dev/reset/db push ไม่แก้ไฟล์migrationหรือเพิ่มสิทธิ์เพื่อแก้เฉพาะหน้า ให้เก็บเฉพาะphase/error codeและread-only metadataข้างบนแล้วขอแผนกู้คืนที่อนุมัติใหม่ ถ้าledgerยังไม่มี ให้ตรวจ `to_regclass('public._prisma_migrations')` และpg_tablesก่อน ไม่สร้างledgerเอง

> ขอบเขตอนุมัติในประวัติวันที่12ต่อไปนี้ไม่ใช่สถานะpendingปัจจุบัน: เจ้าของยืนยันpermissions/bootstrapสำเร็จวันที่13แล้วตามข้อ0 การเปลี่ยนสิทธิ์/บัญชีเพิ่มเติมยังต้องได้รับอนุมัติตามขอบเขตใหม่

หลังmigrationสำเร็จ **ยังไม่อนุมัติให้รันบนcloud**: `supabase-permissions.sql` (รวมruntime/bootstrap/operator grants) และ synthetic organizer bootstrap ต้องขออนุมัติแยก ขั้นตอน/คำสั่งในข้อ4–5เป็นเพียงเตรียมไว้ ใช้ `project_ref=gquhxteqwaereoeawkxo`, `target_id=92966103-0f96-4a80-9040-5b5989ced7ed` และrole namesเดิม ห้ามสร้างtarget markerใหม่หรือรันsupabase-target.sqlซ้ำ เพราะmarkerมีอยู่แล้ว

> ย่อหน้าต่อไปนี้เก็บคำแนะนำเดิมก่อนหลักฐานวันที่13ไว้ ปัจจุบันpermissions/bootstrapผ่านตามรายงานเจ้าของแล้ว ขั้นตอนถัดไปคือreview/publishโค้ดก่อน แล้วจึงตั้งVercel synthetic stagingและตรวจcloud ตามข้อ0

Vercelยังไม่ตั้งค่า/ไม่deploy: เตรียมruntime-only credential ของen66_app_stage, transaction6543+pgbouncer=true (หรือsessionตามอนุมัติ), strictTLS/CA, exactHTTPS origin, preview/synthetic flagsและproduction approval0ตามข้อ5 หลังpermissionsและbootstrapได้รับอนุมัติจึงทดสอบhealth/browserด้วยข้อมูลสังเคราะห์ ข้อจำกัดsecurity/legal/retention/backup/exportเดิมยังเป็นproduction NO-GO
