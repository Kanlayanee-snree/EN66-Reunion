\set ON_ERROR_STOP on
-- Apply AFTER all14 migrations, while Data API is disabled. Only EN66 objects are altered.
-- Use the four role variables from supabase-target.sql. No real roles are created here.
BEGIN;
CREATE TEMP TABLE en66_security_roles AS SELECT :'migration_role' AS migration_role, :'runtime_role' AS runtime_role,
 :'bootstrap_role' AS bootstrap_role, :'operator_role' AS operator_role, :'project_ref' AS project_ref, :'target_id' AS target_id;
DO $$
DECLARE item record; v record; name text; total int:=0;
BEGIN
 SELECT * INTO v FROM en66_security_roles;
 IF current_database()<>'postgres' OR NOT EXISTS(SELECT 1 FROM en66_private.target_identity WHERE id=1 AND project_ref=v.project_ref AND target_id=v.target_id::uuid AND environment='preview' AND synthetic_only) THEN RAISE EXCEPTION 'Synthetic target marker required'; END IF;
 -- Includes _prisma_migrations: the Data API must not expose migration metadata.
 FOR item IN SELECT c.relname,c.relowner FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
  WHERE n.nspname='public' AND c.relkind='r' AND c.relname IN ('_prisma_migrations','Participant','DrawEntry','BrowserSession','QuestionnaireVersion','Playthrough','AcceptedResponse','FinalizationOperation','EventPolicy','Organizer','OrganizerSession','RequestLimit','OrganizerAudit','AnswerReview','PublicPublication','RetentionExecution','BrowserBootstrap','AnonymousSnapshot','DrawClosure') LOOP
  total:=total+1;
  IF pg_get_userbyid(item.relowner)<>v.migration_role THEN RAISE EXCEPTION 'Migrations must run as the dedicated migration owner'; END IF;
  EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC,anon,authenticated,service_role',item.relname);
  EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',item.relname);
  IF item.relname<>'_prisma_migrations' THEN
   EXECUTE format('DROP POLICY IF EXISTS en66_backend_only ON public.%I',item.relname);
   EXECUTE format('CREATE POLICY en66_backend_only ON public.%I FOR ALL TO %I,%I,%I USING(true) WITH CHECK(true)',item.relname,v.runtime_role,v.bootstrap_role,v.operator_role);
  END IF;
 END LOOP;
 IF total<>19 THEN RAISE EXCEPTION 'All14 migrations and19 EN66 tables required'; END IF;
 FOR item IN SELECT p.oid::regprocedure AS signature,pg_get_userbyid(p.proowner) AS owner,p.prosecdef FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.proname LIKE 'en66\_%' ESCAPE '\' LOOP
  IF item.owner<>v.migration_role OR item.prosecdef THEN RAISE EXCEPTION 'Only migration-owned invoker functions expected'; END IF;
  EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC,anon,authenticated,service_role',item.signature);
  EXECUTE format('ALTER FUNCTION %s SET search_path=pg_catalog,public',item.signature);
 END LOOP;
 -- Runtime/operator/bootstrap logins must never inherit/set an owner or Data API role.
 FOREACH name IN ARRAY ARRAY[v.runtime_role,v.bootstrap_role,v.operator_role] LOOP
  IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname=name AND (rolsuper OR rolcreatedb OR rolcreaterole OR rolbypassrls OR rolreplication OR rolinherit)) OR
   EXISTS(SELECT 1 FROM pg_auth_members a JOIN pg_roles r ON r.oid=a.member WHERE r.rolname=name) THEN RAISE EXCEPTION 'Unsafe backend role'; END IF;
 END LOOP;
END $$;
\ir runtime-role.sql
\ir bootstrap-role.sql
\ir operator-role.sql
COMMIT;
-- Re-run after future authorized migrations; table grants alone do not close Data API bypass.
