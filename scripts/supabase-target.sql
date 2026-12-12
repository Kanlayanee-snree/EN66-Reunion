\set ON_ERROR_STOP on
-- Manual owner setup, before migrations, exclusively for a NEW synthetic project.
-- psql -v migration_role=... -v runtime_role=... -v bootstrap_role=... -v operator_role=...
--      -v project_ref=... -v target_id=OWNER_GENERATED_UUID -f scripts/supabase-target.sql
-- Roles must already exist; this template never creates/logs credentials or cloud roles.
BEGIN;
CREATE TEMP TABLE en66_setup_input AS SELECT :'migration_role' AS migration_role, :'runtime_role' AS runtime_role,
 :'bootstrap_role' AS bootstrap_role, :'operator_role' AS operator_role, :'project_ref' AS project_ref, :'target_id' AS target_id;
DO $$
DECLARE v record; item text;
BEGIN
 SELECT * INTO v FROM en66_setup_input;
 IF current_database()<>'postgres' OR v.project_ref !~ '^[a-z0-9]{20}$' OR v.target_id !~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' OR
 v.migration_role !~ '^en66_migrate_[a-z0-9_]+$' OR v.runtime_role !~ '^en66_app_[a-z0-9_]+$' OR v.bootstrap_role !~ '^en66_bootstrap_[a-z0-9_]+$' OR v.operator_role !~ '^en66_operator_[a-z0-9_]+$' THEN RAISE EXCEPTION 'Invalid synthetic setup target'; END IF;
 FOREACH item IN ARRAY ARRAY[v.migration_role,v.runtime_role,v.bootstrap_role,v.operator_role] LOOP
  IF NOT EXISTS(SELECT 1 FROM pg_roles r WHERE rolname=item AND rolcanlogin AND NOT(rolsuper OR rolcreatedb OR rolcreaterole OR rolbypassrls OR rolreplication OR rolinherit)) OR
   EXISTS(SELECT 1 FROM pg_auth_members a JOIN pg_roles r ON r.oid=a.member WHERE r.rolname=item) THEN RAISE EXCEPTION 'Restricted independent login required'; END IF;
 END LOOP;
END $$;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
-- Prisma migration001 issues CREATE SCHEMA IF NOT EXISTS; PostgreSQL checks this database privilege even when public exists.
GRANT CREATE ON DATABASE postgres TO :"migration_role";
GRANT USAGE,CREATE ON SCHEMA public TO :"migration_role";
CREATE SCHEMA en66_private AUTHORIZATION :"migration_role";
REVOKE ALL ON SCHEMA en66_private FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE en66_private.target_identity(id int PRIMARY KEY CHECK(id=1),project_ref text NOT NULL,
 target_id uuid NOT NULL,environment text NOT NULL CHECK(environment='preview'),synthetic_only boolean NOT NULL CHECK(synthetic_only));
ALTER TABLE en66_private.target_identity OWNER TO :"migration_role";
REVOKE ALL ON en66_private.target_identity FROM PUBLIC,anon,authenticated,service_role,:"runtime_role",:"bootstrap_role",:"operator_role";
INSERT INTO en66_private.target_identity VALUES(1,:'project_ref',:'target_id'::uuid,'preview',true);
GRANT USAGE ON SCHEMA en66_private TO :"runtime_role",:"bootstrap_role",:"operator_role";
GRANT SELECT ON en66_private.target_identity TO :"runtime_role",:"bootstrap_role",:"operator_role";
-- Global revoke is necessary: schema-only revoke does not cancel PUBLIC's global EXECUTE default.
-- Restricted to the dedicated EN66 migration owner; do not alter Supabase internal owners' defaults.
ALTER DEFAULT PRIVILEGES FOR ROLE :"migration_role" REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
ALTER DEFAULT PRIVILEGES FOR ROLE :"migration_role" IN SCHEMA public REVOKE ALL ON TABLES FROM PUBLIC,anon,authenticated,service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE :"migration_role" IN SCHEMA public REVOKE ALL ON SEQUENCES FROM PUBLIC,anon,authenticated,service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE :"migration_role" IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM anon,authenticated,service_role;
COMMIT;
