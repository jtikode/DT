import { requireOrgRole } from "@/lib/permissions";
import { db } from "@/lib/db";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { DoctorNav } from "@/components/doctor/DoctorNav";

export const dynamic = "force-dynamic";

export default async function DoctorLayout({ children }: { children: React.ReactNode }) {
  const session = await requireOrgRole(["DOCTOR"]);
  const doctor = session.doctorId
    ? await db.doctor.findFirst({
        where: { id: session.doctorId, organizationId: session.organizationId },
        include: { clinic: true },
      })
    : null;

  return (
    <div className="flex min-h-screen flex-col bg-slate-100">
      <AppHeader title={doctor ? `${doctor.clinic.name} — Doctor` : "Doctor"} name={session.name ?? ""} />
      <DoctorNav />
      <main className="flex-1 p-4 sm:p-6">{children}</main>
      <AppFooter />
    </div>
  );
}
