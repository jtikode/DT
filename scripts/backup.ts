import "dotenv/config";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL as string });
const db = new PrismaClient({ adapter });

// Full logical export of every table, in an order that a restore script can
// safely replay (parents before children). Prisma's Decimal/Date fields are
// serialized via JSON.stringify's default toJSON — the restore script parses
// them back with `new Prisma.Decimal(...)` / `new Date(...)`.
async function main() {
  const [organizations, clinics, doctors, patients, users, paymentEntries, importBatches] = await Promise.all([
    db.organization.findMany(),
    db.clinic.findMany(),
    db.doctor.findMany(),
    db.patient.findMany(),
    db.user.findMany(),
    db.paymentEntry.findMany(),
    db.importBatch.findMany(),
  ]);

  const backup = {
    takenAt: new Date().toISOString(),
    organizations,
    clinics,
    doctors,
    patients,
    users,
    paymentEntries,
    importBatches,
  };

  // process.cwd(), not __dirname: this project has "type": "module" in
  // package.json, where __dirname is unreliable under tsx/ESM. The script
  // is always run from the repo root (npx tsx scripts/backup.ts).
  const dir = join(process.cwd(), "backups");
  mkdirSync(dir, { recursive: true });
  const fileName = `backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  const filePath = join(dir, fileName);
  writeFileSync(filePath, JSON.stringify(backup, null, 2));

  const rowCount =
    organizations.length +
    clinics.length +
    doctors.length +
    patients.length +
    users.length +
    paymentEntries.length +
    importBatches.length;
  console.log(`Backup written to ${filePath} (${rowCount} rows total).`);
  console.log(`FILE_PATH=${filePath}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
