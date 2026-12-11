CREATE TABLE "AnswerReview" ("id" UUID PRIMARY KEY,"questionId" TEXT NOT NULL,"original" TEXT NOT NULL,"label" TEXT NOT NULL,"approved" BOOLEAN NOT NULL DEFAULT false,"actorId" UUID NOT NULL,"updatedAt" TIMESTAMP(3) NOT NULL);
CREATE UNIQUE INDEX "AnswerReview_questionId_original_key" ON "AnswerReview"("questionId","original");
CREATE TABLE "PublicPublication" ("id" TEXT PRIMARY KEY,"payload" JSONB NOT NULL,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE "RetentionExecution" ("id" TEXT PRIMARY KEY,"actualEndsAt" TIMESTAMP(3) NOT NULL,"executedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"anonymousTotals" JSONB NOT NULL);
CREATE INDEX "Playthrough_status_kind_idx" ON "Playthrough"("status","kind");
CREATE INDEX "AcceptedResponse_updatedAt_idx" ON "AcceptedResponse"("updatedAt");
CREATE INDEX "BrowserSession_expiresAt_idx" ON "BrowserSession"("expiresAt");
