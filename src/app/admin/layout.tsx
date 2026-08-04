import { requireOrgRole } from "@/lib/permissions";
import { db } from "@/lib/db";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { AdminNav } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireOrgRole(["ADMIN"]);
  const org = await db.organization.findUnique({ where: { id: session.organizationId } });

  return (
    <div className="flex min-h-screen flex-col bg-slate-100">
      <AppHeader title={org ? `${org.name} — Admin` : "Clinic Admin"} name={session.name ?? ""} />
      <AdminNav />
      <main className="flex-1 p-4 sm:p-6">{children}</main>
      <AppFooter />
    </div>
  );
}
