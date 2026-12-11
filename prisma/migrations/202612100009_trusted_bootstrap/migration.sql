CREATE TABLE "BrowserBootstrap" ("tokenHash" TEXT PRIMARY KEY,"expiresAt" TIMESTAMP(3) NOT NULL);
CREATE INDEX "BrowserBootstrap_expiresAt_idx" ON "BrowserBootstrap"("expiresAt");
