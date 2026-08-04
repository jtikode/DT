import { requireRole } from "@/lib/permissions";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";

export const dynamic = "force-dynamic";

export default async function PlatformLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole(["PLATFORM_ADMIN"]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-100">
      <AppHeader title="Platform Admin" name={session.name ?? ""} />
      <main className="flex-1 p-4 sm:p-6">{children}</main>
      <AppFooter />
    </div>
  );
}
