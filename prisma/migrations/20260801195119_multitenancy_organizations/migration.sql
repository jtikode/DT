-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'PLATFORM_ADMIN';

-- CreateTable
CREATE TABLE "Organization" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Organization_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Organization_name_key" ON "Organization"("name");

-- Seed the first tenant so every existing row has somewhere to point.
-- Existing production data (clinics, doctors, users, entries) predates
-- multi-tenancy and all belongs to this one company.
INSERT INTO "Organization" ("id", "name") VALUES ('org_drishyam_seed_0001', 'Drishyam');

-- AlterTable: add organizationId as NULLABLE first (existing rows have none
-- yet), backfill, then tighten to NOT NULL below — a direct NOT NULL ADD
-- COLUMN would fail immediately against any existing row.
ALTER TABLE "Clinic" ADD COLUMN "organizationId" TEXT;
ALTER TABLE "Doctor" ADD COLUMN "organizationId" TEXT;
ALTER TABLE "ImportBatch" ADD COLUMN "organizationId" TEXT;
ALTER TABLE "Patient" ADD COLUMN "organizationId" TEXT;
ALTER TABLE "PaymentEntry" ADD COLUMN "organizationId" TEXT;
ALTER TABLE "User" ADD COLUMN "organizationId" TEXT;

UPDATE "Clinic" SET "organizationId" = 'org_drishyam_seed_0001';
UPDATE "Doctor" SET "organizationId" = 'org_drishyam_seed_0001';
UPDATE "ImportBatch" SET "organizationId" = 'org_drishyam_seed_0001';
UPDATE "Patient" SET "organizationId" = 'org_drishyam_seed_0001';
UPDATE "PaymentEntry" SET "organizationId" = 'org_drishyam_seed_0001';
-- PLATFORM_ADMIN users (none exist yet) are meant to keep organizationId
-- NULL; every existing user today is ADMIN/COLLECTOR, so all get backfilled.
UPDATE "User" SET "organizationId" = 'org_drishyam_seed_0001';

ALTER TABLE "Clinic" ALTER COLUMN "organizationId" SET NOT NULL;
ALTER TABLE "Doctor" ALTER COLUMN "organizationId" SET NOT NULL;
ALTER TABLE "ImportBatch" ALTER COLUMN "organizationId" SET NOT NULL;
ALTER TABLE "Patient" ALTER COLUMN "organizationId" SET NOT NULL;
ALTER TABLE "PaymentEntry" ALTER COLUMN "organizationId" SET NOT NULL;
-- User.organizationId stays nullable (PLATFORM_ADMIN has none).

-- DropIndex: old global-uniqueness constraints, replaced by per-org ones.
DROP INDEX "Clinic_name_key";
DROP INDEX "Patient_phone_key";
DROP INDEX "Patient_phone_idx";

-- CreateIndex
CREATE INDEX "Clinic_organizationId_idx" ON "Clinic"("organizationId");
CREATE UNIQUE INDEX "Clinic_organizationId_name_key" ON "Clinic"("organizationId", "name");
CREATE INDEX "Doctor_organizationId_idx" ON "Doctor"("organizationId");
CREATE INDEX "ImportBatch_organizationId_idx" ON "ImportBatch"("organizationId");
CREATE INDEX "Patient_organizationId_phone_idx" ON "Patient"("organizationId", "phone");
CREATE UNIQUE INDEX "Patient_organizationId_phone_key" ON "Patient"("organizationId", "phone");
CREATE INDEX "PaymentEntry_organizationId_createdAt_idx" ON "PaymentEntry"("organizationId", "createdAt");
CREATE INDEX "User_organizationId_idx" ON "User"("organizationId");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Clinic" ADD CONSTRAINT "Clinic_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Doctor" ADD CONSTRAINT "Doctor_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Patient" ADD CONSTRAINT "Patient_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "PaymentEntry" ADD CONSTRAINT "PaymentEntry_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ImportBatch" ADD CONSTRAINT "ImportBatch_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
