CREATE TABLE "Organizer" ("id" UUID PRIMARY KEY, "username" TEXT NOT NULL UNIQUE, "passwordHash" TEXT NOT NULL, "role" TEXT NOT NULL CHECK ("role" IN ('admin','analyst','draw_admin')), "disabled" BOOLEAN NOT NULL DEFAULT false, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE "OrganizerSession" ("tokenHash" TEXT PRIMARY KEY, "organizerId" UUID NOT NULL REFERENCES "Organizer"("id") ON DELETE CASCADE, "expiresAt" TIMESTAMP(3) NOT NULL, "revokedAt" TIMESTAMP(3));
CREATE INDEX "OrganizerSession_organizerId_idx" ON "OrganizerSession"("organizerId");
CREATE TABLE "RequestLimit" ("key" TEXT PRIMARY KEY, "count" INTEGER NOT NULL, "until" TIMESTAMP(3) NOT NULL);
CREATE TABLE "OrganizerAudit" ("id" UUID PRIMARY KEY, "actorId" UUID NOT NULL, "action" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
