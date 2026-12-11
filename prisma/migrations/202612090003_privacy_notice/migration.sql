ALTER TABLE "Participant" ADD COLUMN "privacyNoticeVersion" TEXT, ADD COLUMN "privacyAcknowledgedAt" TIMESTAMP(3);
ALTER TABLE "Participant" ADD CONSTRAINT "notice_acknowledgement_pair" CHECK (("privacyNoticeVersion" IS NULL) = ("privacyAcknowledgedAt" IS NULL));
