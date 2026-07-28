import { db } from "@/lib/db";
import { Card } from "@/components/ui/Card";
import { ClinicEntryForm } from "@/components/ClinicEntryForm";
import { LiveClock } from "@/components/LiveClock";

export default async function EntryPage() {
  const clinics = await db.clinic.findMany({ where: { active: true }, orderBy: { name: "asc" } });

  return (
    <div className="mx-auto max-w-md space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Log a Payment</h1>
        <LiveClock />
      </div>
      <Card>
        <ClinicEntryForm clinics={clinics} />
      </Card>
    </div>
  );
}
