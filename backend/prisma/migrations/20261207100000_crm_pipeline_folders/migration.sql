CREATE TABLE "CompanyFolder" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CompanyFolder_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "Company" ADD COLUMN "folderId" TEXT;
ALTER TABLE "Company" ADD CONSTRAINT "Company_folderId_fkey" FOREIGN KEY ("folderId") REFERENCES "CompanyFolder"("id") ON DELETE SET NULL ON UPDATE CASCADE;

UPDATE "Opportunity" SET "status" = 'first_contact' WHERE "status" = 'contacted';
UPDATE "Opportunity" SET "status" = 'responded' WHERE "status" = 'qualified';
