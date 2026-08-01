import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { Card } from "@/components/ui/Card";
import { OwnerFilterBar } from "@/components/owner/OwnerFilterBar";
import { PaymentEntriesTable } from "@/components/admin/PaymentEntriesTable";
import { buildPaymentEntryWhere } from "@/lib/entryFilters";

export default async function OwnerEntriesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) {
  const session = await getSession();
  const organizationId = session.organizationId as string;
  const params = await searchParams;
  // clinicId always comes from the session, never from query params — an
  // owner can only ever see their own clinic's entries. If a CLINIC_OWNER
  // account somehow has no clinic assigned, show nothing rather than
  // falling through to an unfiltered (whole-organization) query.
  const where = session.clinicId
    ? buildPaymentEntryWhere(organizationId, { ...params, clinicId: session.clinicId })
    : { id: "__no_clinic_assigned__" };

  const entries = await db.paymentEntry.findMany({
    where,
    include: { clinic: true, doctor: true, collectedBy: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Card>
        <OwnerFilterBar values={params} />
      </Card>

      <Card className="overflow-x-auto">
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          {entries.length} entr{entries.length === 1 ? "y" : "ies"}
        </h2>
        <PaymentEntriesTable entries={entries} showClinic={false} showActions={false} />
      </Card>
    </div>
  );
}
