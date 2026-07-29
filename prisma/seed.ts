import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "../src/lib/auth";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL as string });
const db = new PrismaClient({ adapter });

async function seedClinics() {
  const clinicNames = ["Clinic 1", "Clinic 2", "Clinic 3", "Clinic 4"];
  for (const name of clinicNames) {
    const clinic = await db.clinic.upsert({ where: { name }, update: {}, create: { name } });
    await db.doctor.upsert({
      where: { clinicId_name: { clinicId: clinic.id, name: "Doctor 1" } },
      update: {},
      create: { clinicId: clinic.id, name: "Doctor 1" },
    });
  }
  console.log(`Seeded clinics: ${clinicNames.join(", ")} (rename from Admin → Clinics).`);
  console.log(`Seeded one placeholder doctor per clinic (rename/add more from Admin → Doctors).`);
}

async function seedUsers() {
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
  await seedClinics();
  await seedUsers();
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
