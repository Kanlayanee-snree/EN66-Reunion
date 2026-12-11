-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "Participant" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "major" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Participant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DrawEntry" (
    "participantId" UUID NOT NULL,
    "digits" CHAR(4) NOT NULL,

    CONSTRAINT "DrawEntry_pkey" PRIMARY KEY ("participantId")
);

-- CreateTable
CREATE TABLE "BrowserSession" (
    "id" UUID NOT NULL,
    "participantId" UUID NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "BrowserSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuestionnaireVersion" (
    "id" TEXT NOT NULL,
    "contentHash" TEXT NOT NULL,

    CONSTRAINT "QuestionnaireVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Playthrough" (
    "id" UUID NOT NULL,
    "participantId" UUID NOT NULL,
    "questionnaireVersionId" TEXT NOT NULL,
    "seed" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "revision" INTEGER NOT NULL DEFAULT 0,
    "avatar" JSONB NOT NULL,
    "state" JSONB NOT NULL,
    "score" JSONB,
    "scoreInput" JSONB,
    "scoringVersion" TEXT,
    "submittedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Playthrough_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AcceptedResponse" (
    "participantId" UUID NOT NULL,
    "playthroughId" UUID NOT NULL,
    "revision" INTEGER NOT NULL DEFAULT 1,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AcceptedResponse_pkey" PRIMARY KEY ("participantId")
);

-- CreateTable
CREATE TABLE "FinalizationOperation" (
    "playthroughId" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "requestHash" TEXT NOT NULL,
    "result" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FinalizationOperation_pkey" PRIMARY KEY ("playthroughId","key")
);

-- CreateTable
CREATE TABLE "EventPolicy" (
    "id" TEXT NOT NULL,
    "actualEndsAt" TIMESTAMP(3),
    "noticeVersion" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EventPolicy_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BrowserSession_tokenHash_key" ON "BrowserSession"("tokenHash");

-- CreateIndex
CREATE INDEX "BrowserSession_participantId_idx" ON "BrowserSession"("participantId");

-- CreateIndex
CREATE UNIQUE INDEX "QuestionnaireVersion_contentHash_key" ON "QuestionnaireVersion"("contentHash");

-- CreateIndex
CREATE INDEX "Playthrough_participantId_createdAt_idx" ON "Playthrough"("participantId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Playthrough_id_participantId_key" ON "Playthrough"("id", "participantId");

-- CreateIndex
CREATE UNIQUE INDEX "AcceptedResponse_playthroughId_key" ON "AcceptedResponse"("playthroughId");

-- CreateIndex
CREATE UNIQUE INDEX "AcceptedResponse_playthroughId_participantId_key" ON "AcceptedResponse"("playthroughId", "participantId");

-- AddForeignKey
ALTER TABLE "DrawEntry" ADD CONSTRAINT "DrawEntry_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "Participant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BrowserSession" ADD CONSTRAINT "BrowserSession_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "Participant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Playthrough" ADD CONSTRAINT "Playthrough_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "Participant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Playthrough" ADD CONSTRAINT "Playthrough_questionnaireVersionId_fkey" FOREIGN KEY ("questionnaireVersionId") REFERENCES "QuestionnaireVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AcceptedResponse" ADD CONSTRAINT "AcceptedResponse_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "Participant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AcceptedResponse" ADD CONSTRAINT "AcceptedResponse_playthroughId_participantId_fkey" FOREIGN KEY ("playthroughId", "participantId") REFERENCES "Playthrough"("id", "participantId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FinalizationOperation" ADD CONSTRAINT "FinalizationOperation_playthroughId_fkey" FOREIGN KEY ("playthroughId") REFERENCES "Playthrough"("id") ON DELETE CASCADE ON UPDATE CASCADE;


ALTER TABLE "DrawEntry" ADD CONSTRAINT "draw_digits_ascii" CHECK (digits ~ '^[0-9]{4}$');
ALTER TABLE "Playthrough" ADD CONSTRAINT "playthrough_revision_nonnegative" CHECK (revision >= 0);
ALTER TABLE "Playthrough" ADD CONSTRAINT "playthrough_seed_positive" CHECK (seed > 0);
ALTER TABLE "Playthrough" ADD CONSTRAINT "playthrough_status_valid" CHECK (status IN ('draft', 'completed', 'abandoned'));
ALTER TABLE "BrowserSession" ADD CONSTRAINT "session_hash_sha256" CHECK ("tokenHash" ~ '^[0-9a-f]{64}$');
