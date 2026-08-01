"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { assertRole } from "@/lib/permissions";
import { hashPassword } from "@/lib/auth";
import { createOrganizationSchema } from "@/lib/validators";
import type { ActionResult } from "@/actions/shared";

// PLATFORM_ADMIN-only, and deliberately narrow: this file can create a
// company and its first admin login, and suspend/reactivate a company. It
// has no function anywhere that reads a company's clinics, entries, or
// patients — "god mode" here means control over which companies exist, not
// visibility into what they store. See src/lib/permissions.ts for how every
// other role's queries are scoped to keep that data private per company.
export async function createOrganization(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  await assertRole(["PLATFORM_ADMIN"]);

  const parsed = createOrganizationSchema.safeParse({
    organizationName: formData.get("organizationName"),
    adminName: formData.get("adminName"),
    adminUsername: formData.get("adminUsername"),
    adminPassword: formData.get("adminPassword"),
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const existingOrg = await db.organization.findUnique({ where: { name: parsed.data.organizationName } });
  if (existingOrg) {
    return { ok: false, error: "A company with that name already exists." };
  }

  const existingUser = await db.user.findUnique({ where: { username: parsed.data.adminUsername } });
  if (existingUser) {
    return { ok: false, error: "That admin username is already taken." };
  }

  await db.$transaction(async (tx) => {
    const org = await tx.organization.create({ data: { name: parsed.data.organizationName } });
    await tx.user.create({
      data: {
        organizationId: org.id,
        username: parsed.data.adminUsername,
        passwordHash: await hashPassword(parsed.data.adminPassword),
        name: parsed.data.adminName,
        role: "ADMIN",
      },
    });
  });

  revalidatePath("/platform/organizations");
  return { ok: true };
}

export async function toggleOrganizationActive(id: string, active: boolean): Promise<void> {
  await assertRole(["PLATFORM_ADMIN"]);
  await db.organization.update({ where: { id }, data: { active } });
  revalidatePath("/platform/organizations");
}
