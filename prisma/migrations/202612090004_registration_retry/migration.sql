ALTER TABLE "BrowserSession" ADD COLUMN "registrationHash" TEXT;
ALTER TABLE "BrowserSession" ADD CONSTRAINT "registration_hash_format" CHECK ("registrationHash" IS NULL OR "registrationHash" ~ '^[0-9a-f]{64}$');
