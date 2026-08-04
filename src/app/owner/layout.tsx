import { requireOrgRole } from "@/lib/permissions";
import { db } from "@/lib/db";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { OwnerNav } from "@/components/owner/OwnerNav";

export const dynamic = "force-dynamic";

export default async function OwnerLayout({ children }: { children: React.ReactNode }) {
  const session = await requireOrgRole(["CLINIC_OWNER"]);
  const clinic = session.clinicId
    ? await db.clinic.findFirst({ where: { id: session.clinicId, organizationId: session.organizationId } })
    : null;

  return (
    <div className="flex min-h-screen flex-col bg-slate-100">
      <AppHeader title={clinic ? `${clinic.name} — Owner` : "Clinic Owner"} name={session.name ?? ""} />
      <OwnerNav />
      <main className="flex-1 p-4 sm:p-6">{children}</main>
      <AppFooter />
    </div>
  );
}
