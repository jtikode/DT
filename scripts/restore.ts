import "dotenv/config";
import { readFileSync } from "node:fs";
import { PrismaClient, Prisma } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL as string });
const db = new PrismaClient({ adapter });

// Manual, last-resort recovery tool — not run automatically by anything.
// Usage: npx tsx scripts/restore.ts backups/backup-2026-07-31T....json
// Wipes the current database and replaces it with the contents of the
// given backup file. Confirm you're pointed at the right DATABASE_URL
// before running this.
async function main() {
  const filePath = process.argv[2];
  if (!filePath) {
    console.error("Usage: npx tsx scripts/restore.ts <path-to-backup.json>");
    process.exitCode = 1;
    return;
  }

  const data = JSON.parse(readFileSync(filePath, "utf-8"));

  console.log(`Restoring from ${filePath} (taken at ${data.takenAt}).`);
  console.log(
    `This will DELETE everything currently in the database and replace it with ${data.organizations.length} organizations, ${data.paymentEntries.length} payment entries, ${data.users.length} users, ${data.clinics.length} clinics, ${data.doctors.length} doctors, ${data.patients.length} patients.`,
  );

  // Children first, then parents, mirroring FK dependency order in reverse.
  await db.paymentEntry.deleteMany({});
  await db.importBatch.deleteMany({});
  await db.patient.deleteMany({});
  await db.doctor.deleteMany({});
  await db.user.deleteMany({});
  await db.clinic.deleteMany({});
  await db.organization.deleteMany({});

  // Organization first — everything else has a foreign key into it.
  await db.organization.createMany({ data: data.organizations });
  await db.clinic.createMany({ data: data.clinics });
  await db.doctor.createMany({ data: data.doctors });
  await db.patient.createMany({ data: data.patients });
  await db.user.createMany({ data: data.users });
  await db.paymentEntry.createMany({
    data: data.paymentEntries.map((e: Record<string, unknown>) => ({ ...e, amount: new Prisma.Decimal(e.amount as string) })),
  });
  await db.importBatch.createMany({ data: data.importBatches });

  console.log("Restore complete.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
