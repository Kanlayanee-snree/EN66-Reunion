-- Existing rows retain unknown provenance; do not infer historical activity.
ALTER TABLE "Playthrough" ADD COLUMN kind TEXT;
ALTER TABLE "Playthrough" ADD CONSTRAINT "playthrough_kind_valid" CHECK (kind IS NULL OR kind IN ('story','preference_edit'));
CREATE INDEX "Playthrough_participantId_kind_createdAt_idx" ON "Playthrough"("participantId",kind,"createdAt");
