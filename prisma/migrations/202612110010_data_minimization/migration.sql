-- Preserve voluntary registry identity before removing names from survey profiles.
ALTER TABLE "DrawEntry" ADD COLUMN "name" TEXT, ADD COLUMN "major" TEXT;
UPDATE "DrawEntry" d SET "name"=p."name", "major"=p."major" FROM "Participant" p WHERE p.id=d."participantId";
ALTER TABLE "DrawEntry" ALTER COLUMN "name" SET NOT NULL, ALTER COLUMN "major" SET NOT NULL;
ALTER TABLE "Participant" DROP COLUMN "name";
-- Old registration fingerprints may bind names or withdrawn suffixes. Never retain them.
UPDATE "BrowserSession" SET "registrationHash"=NULL;
CREATE TABLE "AnonymousSnapshot" ("id" TEXT PRIMARY KEY, "payload" JSONB NOT NULL);
CREATE TABLE "DrawClosure" ("id" TEXT PRIMARY KEY, "reason" TEXT NOT NULL CHECK (reason IN ('distribution_complete','retention_deadline')), "closedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE FUNCTION en66_draw_open() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF EXISTS (SELECT 1 FROM "DrawClosure" WHERE id='en66') OR
    EXISTS (SELECT 1 FROM "EventPolicy" WHERE id='en66' AND "actualEndsAt" IS NOT NULL AND CURRENT_TIMESTAMP >= "actualEndsAt" + INTERVAL '90 days') THEN
  RAISE EXCEPTION 'Lucky Draw registry closed' USING ERRCODE='23514';
 END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER en66_draw_open_trigger BEFORE INSERT OR UPDATE ON "DrawEntry" FOR EACH ROW EXECUTE FUNCTION en66_draw_open();
CREATE FUNCTION en66_snapshot_immutable() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'Anonymous snapshot is immutable' USING ERRCODE='23514'; END;
$$;
CREATE TRIGGER en66_snapshot_immutable_trigger BEFORE UPDATE OR DELETE ON "AnonymousSnapshot" FOR EACH ROW EXECUTE FUNCTION en66_snapshot_immutable();
