import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Card } from "@/components/ui/Card";
import { EditEntryForm } from "@/components/admin/EditEntryForm";

export default async function EditEntryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [entry, clinics, doctors] = await Promise.all([
    db.paymentEntry.findUnique({ where: { id } }),
    db.clinic.findMany({ orderBy: { name: "asc" } }),
    db.doctor.findMany({ orderBy: { name: "asc" } }),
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
