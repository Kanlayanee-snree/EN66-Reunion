ALTER TABLE "EventPolicy"
 ADD COLUMN "surveyOpenedAt" TIMESTAMP(3),
 ADD COLUMN "cancellationAnnouncedAt" TIMESTAMP(3),
 ADD COLUMN "postponedIndefinitely" BOOLEAN NOT NULL DEFAULT FALSE,
 ADD COLUMN "lifecycle" TEXT NOT NULL DEFAULT 'active',
 ADD COLUMN "deletionDeadlineAt" TIMESTAMP(3);

CREATE FUNCTION en66_policy_deadline(opened TIMESTAMP, ended TIMESTAMP, cancelled TIMESTAMP, postponed BOOLEAN)
RETURNS TIMESTAMP LANGUAGE sql STABLE PARALLEL SAFE AS $$
 SELECT min(deadline) FROM (VALUES
  (ended + INTERVAL '90 days'),
  (cancelled + INTERVAL '30 days'),
  (CASE WHEN postponed THEN ((((opened AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Bangkok') + INTERVAL '6 months') AT TIME ZONE 'Asia/Bangkok') AT TIME ZONE 'UTC' END)
 ) AS candidates(deadline);
$$;
CREATE FUNCTION en66_deadline_reached(deadline TIMESTAMP, at_instant TIMESTAMPTZ DEFAULT date_trunc('milliseconds',statement_timestamp()))
RETURNS BOOLEAN LANGUAGE sql STABLE PARALLEL SAFE AS $$
 SELECT deadline IS NOT NULL AND (at_instant AT TIME ZONE 'UTC') >= deadline;
$$;

-- Derive legacy limits without inventing an original opening or announcement.
UPDATE "EventPolicy" SET "deletionDeadlineAt"=en66_policy_deadline("surveyOpenedAt","actualEndsAt","cancellationAnnouncedAt","postponedIndefinitely"),
 lifecycle=CASE WHEN "actualEndsAt" IS NOT NULL THEN 'ended' ELSE 'active' END;
ALTER TABLE "EventPolicy" ADD CONSTRAINT en66_lifecycle_valid CHECK (
 lifecycle IN ('active','ended','cancelled','postponed_indefinitely') AND
 (lifecycle<>'ended' OR "actualEndsAt" IS NOT NULL) AND
 (lifecycle<>'cancelled' OR "cancellationAnnouncedAt" IS NOT NULL) AND
 (lifecycle<>'postponed_indefinitely' OR "postponedIndefinitely") AND
 (NOT "postponedIndefinitely" OR "surveyOpenedAt" IS NOT NULL)
);

CREATE FUNCTION en66_policy_write_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE calculated TIMESTAMP; instant TIMESTAMP:=date_trunc('milliseconds',statement_timestamp()) AT TIME ZONE 'UTC';
BEGIN
 IF EXISTS(SELECT 1 FROM "RetentionExecution" WHERE id='en66') THEN RAISE EXCEPTION 'Event closed' USING ERRCODE='23514'; END IF;
 IF TG_OP='UPDATE' THEN
  IF (OLD."surveyOpenedAt" IS NOT NULL AND NEW."surveyOpenedAt" IS DISTINCT FROM OLD."surveyOpenedAt") OR
     (OLD."actualEndsAt" IS NOT NULL AND NEW."actualEndsAt" IS DISTINCT FROM OLD."actualEndsAt") OR
     (OLD."cancellationAnnouncedAt" IS NOT NULL AND NEW."cancellationAnnouncedAt" IS DISTINCT FROM OLD."cancellationAnnouncedAt") OR
     (OLD."postponedIndefinitely" AND NOT NEW."postponedIndefinitely") THEN
   RAISE EXCEPTION 'Recorded lifecycle facts cannot be reset' USING ERRCODE='23514';
  END IF;
  IF NEW."deletionDeadlineAt" IS DISTINCT FROM OLD."deletionDeadlineAt" THEN RAISE EXCEPTION 'Retention deadline is derived, not editable' USING ERRCODE='23514'; END IF;
 ELSE
  IF NEW."deletionDeadlineAt" IS NOT NULL THEN RAISE EXCEPTION 'Retention deadline is derived, not editable' USING ERRCODE='23514'; END IF;
 END IF;
 IF ((TG_OP='INSERT' OR OLD."surveyOpenedAt" IS NULL) AND NEW."surveyOpenedAt">instant) OR
    ((TG_OP='INSERT' OR OLD."actualEndsAt" IS NULL) AND NEW."actualEndsAt">instant) OR
    ((TG_OP='INSERT' OR OLD."cancellationAnnouncedAt" IS NULL) AND NEW."cancellationAnnouncedAt">instant) THEN
  RAISE EXCEPTION 'Actual lifecycle instants cannot be in the future' USING ERRCODE='23514';
 END IF;
 IF NEW.lifecycle='postponed_indefinitely' THEN NEW."postponedIndefinitely":=TRUE; END IF;
 IF NEW."cancellationAnnouncedAt" IS NOT NULL THEN NEW.lifecycle:='cancelled'; END IF;
 calculated:=en66_policy_deadline(NEW."surveyOpenedAt",NEW."actualEndsAt",NEW."cancellationAnnouncedAt",NEW."postponedIndefinitely");
 IF TG_OP='UPDATE' THEN calculated:=LEAST(OLD."deletionDeadlineAt",calculated); END IF;
 NEW."deletionDeadlineAt":=calculated;
 RETURN NEW;
END;
$$;
CREATE TRIGGER en66_policy_write_guard BEFORE INSERT OR UPDATE ON "EventPolicy" FOR EACH ROW EXECUTE FUNCTION en66_policy_write_guard();

ALTER TABLE "RetentionExecution" ALTER COLUMN "actualEndsAt" DROP NOT NULL,
 ADD COLUMN "deadlineAt" TIMESTAMP(3), ADD COLUMN "basis" TEXT;
UPDATE "RetentionExecution" SET "deadlineAt"="actualEndsAt"+INTERVAL '90 days',basis='event_end';
ALTER TABLE "RetentionExecution" ALTER COLUMN "deadlineAt" SET NOT NULL, ALTER COLUMN basis SET NOT NULL;

CREATE OR REPLACE FUNCTION en66_collection_open() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE policy "EventPolicy"%ROWTYPE;
BEGIN
 SELECT * INTO policy FROM "EventPolicy" WHERE id='en66' FOR SHARE;
 IF EXISTS(SELECT 1 FROM "RetentionExecution" WHERE id='en66') OR policy."cancellationAnnouncedAt" IS NOT NULL OR
    policy.lifecycle='postponed_indefinitely' OR en66_deadline_reached(policy."deletionDeadlineAt") THEN
  RAISE EXCEPTION 'Event collection closed' USING ERRCODE='23514';
 END IF;
 RETURN NEW;
END;
$$;
CREATE OR REPLACE FUNCTION en66_draw_open() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE policy "EventPolicy"%ROWTYPE;
BEGIN
 SELECT * INTO policy FROM "EventPolicy" WHERE id='en66' FOR SHARE;
 IF EXISTS(SELECT 1 FROM "DrawClosure" WHERE id='en66') OR
    EXISTS(SELECT 1 FROM "Participant" WHERE id=NEW."participantId" AND "drawWithdrawn") OR
    policy."cancellationAnnouncedAt" IS NOT NULL OR policy.lifecycle='postponed_indefinitely' OR en66_deadline_reached(policy."deletionDeadlineAt") THEN
  RAISE EXCEPTION 'Lucky Draw registry closed' USING ERRCODE='23514';
 END IF;
 RETURN NEW;
END;
$$;
