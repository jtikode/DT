import "dotenv/config";
import { randomBytes } from "node:crypto";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "../src/lib/auth";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL as string });
const db = new PrismaClient({ adapter });

function generateStrongPassword(length = 28) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#%^&*";
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) out += chars[bytes[i] % chars.length];
  return out;
}

async function seedPlatformAdmin() {
  const username = "platform_admin";
  const existing = await db.user.findUnique({ where: { username } });
  if (existing) {
    console.log(`Platform admin "${username}" already exists, skipping (password unchanged).`);
    return;
  }

  const password = generateStrongPassword();
  await db.user.create({
    data: {
      username,
      passwordHash: await hashPassword(password),
      name: "Platform Owner",
      role: "PLATFORM_ADMIN",
    },
  });

  console.log("");
  console.log("=== PLATFORM ADMIN (god mode) — SAVE THIS NOW, SHOWN ONLY ONCE ===");
  console.log(`Username: ${username}`);
  console.log(`Password: ${password}`);
  console.log("Store this in a password manager. This account creates/suspends companies");
  console.log("but cannot see any company's clinics, entries, or patient data.");
  console.log("====================================================================");
  console.log("");
}

async function seedDrishyamOrganization() {
  const org = await db.organization.upsert({
    where: { name: "Drishyam" },
    update: {},
    create: { name: "Drishyam" },
  });

  const clinicNames = ["Clinic 1", "Clinic 2", "Clinic 3", "Clinic 4"];
  for (const name of clinicNames) {
    const clinic = await db.clinic.upsert({
      where: { organizationId_name: { organizationId: org.id, name } },
      update: {},
      create: { organizationId: org.id, name },
    });
    await db.doctor.upsert({
      where: { clinicId_name: { clinicId: clinic.id, name: "Doctor 1" } },
      update: {},
      create: { organizationId: org.id, clinicId: clinic.id, name: "Doctor 1" },
    });
  }
  console.log(`Seeded organization "Drishyam" with clinics: ${clinicNames.join(", ")}.`);

  const accounts = [
    { username: "collector", name: "Clinic Collector", role: "COLLECTOR" as const },
    { username: "admin", name: "Clinic Admin", role: "ADMIN" as const },
  ];
  const placeholderPassword = "changeme123";

  for (const account of accounts) {
    const existing = await db.user.findUnique({ where: { username: account.username } });
    if (existing) {
      console.log(`User "${account.username}" already exists, skipping.`);
      continue;
    }

    await db.user.create({
      data: {
        organizationId: org.id,
        username: account.username,
        passwordHash: await hashPassword(placeholderPassword),
        name: account.name,
        role: account.role,
      },
    });
    console.log(`Seeded ${account.role} user -> username: "${account.username}", password: "${placeholderPassword}"`);
  }
  console.log("Change these passwords (Admin -> Employees) before real use.");
}

async function main() {
  await seedPlatformAdmin();
  await seedDrishyamOrganization();
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
