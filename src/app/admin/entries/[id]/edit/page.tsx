import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { Card } from "@/components/ui/Card";
import { EditEntryForm } from "@/components/admin/EditEntryForm";

export default async function EditEntryPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  const organizationId = session.organizationId as string;
  const { id } = await params;

  const [entry, clinics, doctors] = await Promise.all([
    // organizationId in the where clause, not just id — without this, an
    // admin from one company could open/edit another company's entry by
    // guessing/enumerating its id.
    db.paymentEntry.findFirst({ where: { id, organizationId } }),
    db.clinic.findMany({ where: { organizationId }, orderBy: { name: "asc" } }),
    db.doctor.findMany({ where: { organizationId }, orderBy: { name: "asc" } }),
  ]);

  if (!entry) notFound();

  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Edit Entry</h1>
      <Card>
        <EditEntryForm entry={{ ...entry, amount: Number(entry.amount) }} clinics={clinics} doctors={doctors} />
      </Card>
    </div>
  );
}
