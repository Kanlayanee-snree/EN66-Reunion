# คู่มือ Supabase PostgreSQL → Vercel (synthetic staging เท่านั้น)

วันที่ 2026-12-12 · Next.js/Prisma **6.19.3** เดิม · custom session/auth/authorization เดิม ไม่ใช้ Supabase Auth, Storage, Realtime, SDK หรือ Data API ในเบราว์เซอร์

สถานะ: ทดสอบเฉพาะ PostgreSQL17.11/16.15 ใน Docker local แล้ว ยังไม่เชื่อมต่อ Supabase17.12 ของเจ้าของ ไม่ได้ตั้ง Vercel หรือเปิดเก็บข้อมูลจริง ขั้นตอน cloud ด้านล่างให้เจ้าของตรวจและอนุมัติทำเอง ไม่ใช่หลักฐานว่าดำเนินการแล้ว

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

project17.12/host+regionและCAจริง, direct IPv6/session reachability, custom-role pooler login/current_user, catalog visibility, owner/default grants/event triggers, Data API/GraphQL/Realtime disable, real prepared-statement/transaction-pooler behavior, Vercel pooling/concurrency/TLS/secret isolation, browser cookie/recovery/export, retention/restoreผ่าน provider, quotas/log/backup/processor terms ยัง NOT RUN ทั้งหมดต้องใช้ synthetic dataและ authorizationของเจ้าของก่อน จะไม่ถือ local PostgreSQL PASSเป็น cloud compatibilityหรือ production readiness
