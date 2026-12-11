-- Prisma DateTime/TIMESTAMP(3) values represent UTC, without a stored zone.
-- Never implicitly cast them using the caller's PostgreSQL TimeZone.
-- Match JavaScript Date millisecond precision and evaluate each new statement,
-- rather than permitting a transaction opened before the deadline to write later.
CREATE FUNCTION en66_retention_due(
 actual_end TIMESTAMP WITHOUT TIME ZONE,
 at_instant TIMESTAMPTZ DEFAULT date_trunc('milliseconds', statement_timestamp())
) RETURNS BOOLEAN LANGUAGE sql STABLE PARALLEL SAFE AS $$
 SELECT actual_end IS NOT NULL
    AND (at_instant AT TIME ZONE 'UTC') >= actual_end + INTERVAL '90 days';
$$;

CREATE OR REPLACE FUNCTION en66_collection_open() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF EXISTS (SELECT 1 FROM "RetentionExecution" WHERE id='en66') OR
    EXISTS (SELECT 1 FROM "EventPolicy" WHERE id='en66' AND en66_retention_due("actualEndsAt")) THEN
  RAISE EXCEPTION 'Event collection closed' USING ERRCODE='23514';
 END IF;
 RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION en66_draw_open() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF EXISTS (SELECT 1 FROM "DrawClosure" WHERE id='en66') OR
    EXISTS (SELECT 1 FROM "Participant" WHERE id=NEW."participantId" AND "drawWithdrawn") OR
    EXISTS (SELECT 1 FROM "EventPolicy" WHERE id='en66' AND en66_retention_due("actualEndsAt")) THEN
  RAISE EXCEPTION 'Lucky Draw registry closed' USING ERRCODE='23514';
 END IF;
 RETURN NEW;
END;
$$;
