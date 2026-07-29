import { db } from "@/lib/db";
import { Card } from "@/components/ui/Card";
import { ClinicFilterBar } from "@/components/admin/ClinicFilterBar";
import { PaymentEntriesTable } from "@/components/admin/PaymentEntriesTable";
import { buildPaymentEntryWhere } from "@/lib/entryFilters";

export default async function AdminEntriesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) {
  const params = await searchParams;
  const where = buildPaymentEntryWhere(params);

  const [clinics, entries] = await Promise.all([
    db.clinic.findMany({ orderBy: { name: "asc" } }),
    db.paymentEntry.findMany({
      where,
      include: { clinic: true, doctor: true, collectedBy: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Card>
        <ClinicFilterBar clinics={clinics.map((c) => ({ id: c.id, label: c.name }))} values={params} />
      </Card>

      <Card className="overflow-x-auto">
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          {entries.length} entr{entries.length === 1 ? "y" : "ies"}
        </h2>
        <PaymentEntriesTable entries={entries} />
      </Card>
    </div>
  );
}
