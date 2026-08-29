import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { PendingCreditList } from "@/components/PendingCreditList";

export default async function PendingPaymentsPage() {
  const session = await getSession();
  const organizationId = session.organizationId as string;

  const entries = await db.paymentEntry.findMany({
    where: { organizationId, paymentType: "CREDIT", creditSettledAt: null },
    orderBy: { createdAt: "asc" },
    include: { clinic: true, doctor: true, collectedBy: { select: { name: true } } },
  });

  return (
    <div className="mx-auto max-w-md space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Pending Payments ({entries.length})</h1>
        <p className="text-sm text-slate-500">
          Insurance/credit visits still awaiting payment, across all collectors. Only an admin can mark these
          received.
        </p>
      </div>
      <PendingCreditList entries={entries} canSettle={false} />
    </div>
  );
}
