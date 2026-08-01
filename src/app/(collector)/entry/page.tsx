import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { Card } from "@/components/ui/Card";
import { ClinicEntryForm } from "@/components/ClinicEntryForm";
import { LiveClock } from "@/components/LiveClock";
import { RecentEntries } from "@/components/RecentEntries";

export default async function EntryPage() {
  const session = await getSession();
  const organizationId = session.organizationId as string;

  const [clinics, doctors, recentEntries] = await Promise.all([
    db.clinic.findMany({ where: { organizationId, active: true }, orderBy: { name: "asc" } }),
    db.doctor.findMany({ where: { organizationId, active: true }, orderBy: { name: "asc" } }),
    db.paymentEntry.findMany({
      where: { organizationId, collectedById: session.userId as string },
      orderBy: { createdAt: "desc" },
      take: 3,
      include: { doctor: true },
    }),
  ]);

  return (
    <div className="mx-auto max-w-md space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Log a Payment</h1>
        <LiveClock />
      </div>
      <Card>
        <ClinicEntryForm clinics={clinics} doctors={doctors} />
      </Card>
      <RecentEntries entries={recentEntries} />
    </div>
  );
}
