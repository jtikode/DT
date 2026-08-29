import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { PendingCreditList } from "@/components/PendingCreditList";

export default async function AdminPendingPaymentsPage() {
  const session = await getSession();
  const organizationId = session.organizationId as string;

  const entries = await db.paymentEntry.findMany({
    where: { organizationId, paymentType: "CREDIT", creditSettledAt: null },
    orderBy: { createdAt: "asc" },
    include: { clinic: true, doctor: true, collectedBy: { select: { name: true } } },
  });

  const totalPending = entries.reduce((sum, e) => sum + Number(e.amount), 0);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Pending Payments ({entries.length})</h1>
        <p className="text-sm text-slate-500">
          Total outstanding: <span className="font-semibold text-amber-700">₹{totalPending.toLocaleString("en-IN")}</span>
        </p>
      </div>
      <PendingCreditList entries={entries} canSettle />
    </div>
  );
}
