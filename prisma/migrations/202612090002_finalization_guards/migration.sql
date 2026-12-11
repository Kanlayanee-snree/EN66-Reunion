-- Prevent accepted references to an unfinished run and preserve finalized scoring snapshots.
CREATE FUNCTION en66_accepted_completed() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM "Playthrough" WHERE id = NEW."playthroughId" AND "participantId" = NEW."participantId" AND status = 'completed' AND score IS NOT NULL AND "scoreInput" IS NOT NULL AND "scoringVersion" IS NOT NULL AND "submittedAt" IS NOT NULL) THEN
    RAISE EXCEPTION 'Accepted response requires a completed scored run' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER en66_accepted_completed_trigger BEFORE INSERT OR UPDATE ON "AcceptedResponse" FOR EACH ROW EXECUTE FUNCTION en66_accepted_completed();
CREATE FUNCTION en66_completed_immutable() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.status = 'completed' AND NEW IS DISTINCT FROM OLD THEN
    RAISE EXCEPTION 'Completed playthroughs are immutable' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER en66_completed_immutable_trigger BEFORE UPDATE ON "Playthrough" FOR EACH ROW EXECUTE FUNCTION en66_completed_immutable();
