import "dotenv/config";
import { mkdirSync, writeFileSync, readdirSync, statSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { uploadBackupToDrive } from "./driveUpload";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL as string });
const db = new PrismaClient({ adapter });

const RETENTION_DAYS = 30;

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

  // Second, offsite copy — survives even if this machine is lost. No-ops
  // cleanly if the Drive service account key isn't set up.
  await uploadBackupToDrive(filePath, fileName);

  // Prune old backups so a daily-run schedule doesn't grow this folder
  // forever — keeps a rolling window instead of every backup ever taken.
  const cutoff = Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000;
  let pruned = 0;
  for (const entry of readdirSync(dir)) {
    if (!entry.startsWith("backup-") || !entry.endsWith(".json")) continue;
    const entryPath = join(dir, entry);
    if (statSync(entryPath).mtimeMs < cutoff) {
      unlinkSync(entryPath);
      pruned++;
    }
  }
  if (pruned > 0) console.log(`Pruned ${pruned} backup(s) older than ${RETENTION_DAYS} days.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
