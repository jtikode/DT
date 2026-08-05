import { requireOrgRole } from "@/lib/permissions";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { ClinicNav } from "@/components/ClinicNav";
import { PendingSyncBanner } from "@/components/PendingSyncBanner";

export const dynamic = "force-dynamic";

export default async function CollectorLayout({ children }: { children: React.ReactNode }) {
  const session = await requireOrgRole(["COLLECTOR"]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-100">
      <AppHeader title="Clinic Collector" name={session.name ?? ""} />
      <ClinicNav />
      <PendingSyncBanner />
      <main className="flex-1 p-4 sm:p-6">{children}</main>
      <AppFooter />
    </div>
  );
}
