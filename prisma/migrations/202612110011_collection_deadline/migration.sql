-- Refuse new survey writes at the same actual-event deadline even if the
-- separately authorized deletion scheduler has not yet run.
CREATE OR REPLACE FUNCTION en66_collection_open() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF EXISTS (SELECT 1 FROM "RetentionExecution" WHERE id='en66') OR
    EXISTS (SELECT 1 FROM "EventPolicy" WHERE id='en66' AND "actualEndsAt" IS NOT NULL AND CURRENT_TIMESTAMP >= "actualEndsAt" + INTERVAL '90 days') THEN
  RAISE EXCEPTION 'Event collection closed' USING ERRCODE='23514';
 END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER en66_run_collection_open BEFORE INSERT OR UPDATE ON "Playthrough" FOR EACH ROW EXECUTE FUNCTION en66_collection_open();
CREATE TRIGGER en66_answer_collection_open BEFORE INSERT OR UPDATE ON "AcceptedResponse" FOR EACH ROW EXECUTE FUNCTION en66_collection_open();
