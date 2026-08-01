import { startOfDay, endOfDay } from "date-fns";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { Card } from "@/components/ui/Card";

export default async function OwnerDashboardPage() {
  const session = await getSession();
  const today = new Date();

  // If a CLINIC_OWNER account somehow has no clinic assigned, show zeros
  // rather than falling through to an unfiltered (all-clinics) query.
  const totals = session.clinicId
    ? await db.paymentEntry.groupBy({
        by: ["paymentType"],
        where: {
          organizationId: session.organizationId,
          clinicId: session.clinicId,
          createdAt: { gte: startOfDay(today), lte: endOfDay(today) },
        },
        _sum: { amount: true },
      })
    : [];

  const cashTotal = Number(totals.find((t) => t.paymentType === "CASH")?._sum.amount ?? 0);
  const gpayTotal = Number(totals.find((t) => t.paymentType === "GPAY")?._sum.amount ?? 0);

  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Today&apos;s Collections</h1>

      <Card className="text-center">
        <p className="text-sm font-medium text-slate-500">Cash</p>
        <p className="mt-1 text-3xl font-bold text-slate-900">₹{cashTotal.toLocaleString("en-IN")}</p>
      </Card>

      <Card className="text-center">
        <p className="text-sm font-medium text-slate-500">GPay</p>
        <p className="mt-1 text-3xl font-bold text-slate-900">₹{gpayTotal.toLocaleString("en-IN")}</p>
      </Card>

      <Card className="text-center !bg-slate-900">
        <p className="text-sm font-medium text-slate-300">Total</p>
        <p className="mt-1 text-3xl font-bold text-white">₹{(cashTotal + gpayTotal).toLocaleString("en-IN")}</p>
      </Card>
    </div>
  );
}
