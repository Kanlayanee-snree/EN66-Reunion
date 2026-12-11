-- A pseudonymous withdrawal tombstone prevents accidental re-enrolment and is
-- reconciled before restoring an older backup. It cascades with survey deletion.
ALTER TABLE "Participant" ADD COLUMN "drawWithdrawn" BOOLEAN NOT NULL DEFAULT FALSE;
CREATE OR REPLACE FUNCTION en66_draw_open() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF EXISTS (SELECT 1 FROM "DrawClosure" WHERE id='en66') OR
    EXISTS (SELECT 1 FROM "Participant" WHERE id=NEW."participantId" AND "drawWithdrawn") OR
    EXISTS (SELECT 1 FROM "EventPolicy" WHERE id='en66' AND "actualEndsAt" IS NOT NULL AND CURRENT_TIMESTAMP >= "actualEndsAt" + INTERVAL '90 days') THEN
  RAISE EXCEPTION 'Lucky Draw registry closed' USING ERRCODE='23514';
 END IF;
 RETURN NEW;
END;
$$;
