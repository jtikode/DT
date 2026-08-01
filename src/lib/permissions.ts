import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { db } from "@/lib/db";
import { ROLE_HOME } from "@/lib/roleHome";
import type { Role } from "@/generated/prisma/client";

export { ROLE_HOME };

/** For use inside Server Actions: throws instead of redirecting. */
export async function assertRole(allowed: Role[]) {
  const session = await getSession();

  if (!session.userId || !session.role || !allowed.includes(session.role)) {
    throw new Error("Not authorized.");
  }

  return session as Required<Pick<typeof session, "userId" | "role">> & typeof session;
}

export async function requireRole(allowed: Role[]) {
  const session = await getSession();

  if (!session.userId || !session.role) {
    redirect("/login");
  }

  if (!allowed.includes(session.role)) {
    redirect(ROLE_HOME[session.role]);
  }

  return session as Required<Pick<typeof session, "userId" | "role">> & typeof session;
}

/**
 * For ADMIN/CLINIC_OWNER/COLLECTOR-only Server Actions that scope every
 * query by organizationId. Throws (rather than silently querying
 * unscoped/all-tenant data) if organizationId is somehow missing — it
 * should be impossible for these roles, but this is the one place a bug
 * upstream would otherwise turn into a cross-tenant data leak.
 *
 * Also re-checks the organization's active flag on every call — a
 * platform-admin suspension must lock out an already-logged-in session
 * immediately, not just block future logins (the session cookie itself
 * only reflects state as of login time).
 */
export async function assertOrgRole(allowed: Exclude<Role, "PLATFORM_ADMIN">[]) {
  const session = await assertRole(allowed);
  if (!session.organizationId) {
    throw new Error("No organization on this account.");
  }
  const org = await db.organization.findUnique({ where: { id: session.organizationId } });
  if (!org || !org.active) {
    throw new Error("This account's access has been suspended.");
  }
  return session as typeof session & { organizationId: string };
}

/** Layout equivalent of assertOrgRole — redirects instead of throwing. */
export async function requireOrgRole(allowed: Exclude<Role, "PLATFORM_ADMIN">[]) {
  const session = await requireRole(allowed);
  if (!session.organizationId) {
    redirect("/login");
  }
  const org = await db.organization.findUnique({ where: { id: session.organizationId } });
  if (!org || !org.active) {
    redirect("/login");
  }
  return session as typeof session & { organizationId: string };
}
