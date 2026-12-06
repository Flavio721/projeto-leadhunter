ALTER TABLE "Company"
ADD COLUMN "phone" TEXT,
ADD COLUMN "email" TEXT,
ADD COLUMN "city" TEXT,
ADD COLUMN "state" TEXT,
ADD COLUMN "address" TEXT,
ADD COLUMN "hasWebsite" BOOLEAN,
ADD COLUMN "notes" TEXT,
ADD COLUMN "performance" INTEGER,
ADD COLUMN "seo" INTEGER,
ADD COLUMN "accessibility" INTEGER,
ADD COLUMN "bestPractices" INTEGER;

UPDATE "Company" SET "hasWebsite" = ("website" IS NOT NULL);

ALTER TABLE "Audit" ADD COLUMN "bestPractices" INTEGER;
