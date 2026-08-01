import { startOfDay, endOfDay } from "date-fns";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { Card } from "@/components/ui/Card";

export default async function SummaryPage() {
  const session = await getSession();
  const userId = session.userId as string;
  const today = new Date();

  const totals = await db.paymentEntry.groupBy({
    by: ["paymentType"],
    where: {
      organizationId: session.organizationId,
      collectedById: userId,
      createdAt: { gte: startOfDay(today), lte: endOfDay(today) },
    },
    _sum: { amount: true },
  });

  const cashTotal = Number(totals.find((t) => t.paymentType === "CASH")?._sum.amount ?? 0);
  const gpayTotal = Number(totals.find((t) => t.paymentType === "GPAY")?._sum.amount ?? 0);

  return (
    <div className="mx-auto max-w-md space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Today&apos;s Summary</h1>
        <p className="text-sm text-slate-500">Match this against the cash in your bag.</p>
      </div>

      <Card className="text-center">
        <p className="text-sm font-medium text-slate-500">Cash Collected</p>
        <p className="mt-1 text-3xl font-bold text-slate-900">₹{cashTotal.toLocaleString("en-IN")}</p>
      </Card>

      <Card className="text-center">
        <p className="text-sm font-medium text-slate-500">GPay Collected</p>
        <p className="mt-1 text-3xl font-bold text-slate-900">₹{gpayTotal.toLocaleString("en-IN")}</p>
      </Card>

      <Card className="text-center !bg-slate-900">
        <p className="text-sm font-medium text-slate-300">Total</p>
        <p className="mt-1 text-3xl font-bold text-white">₹{(cashTotal + gpayTotal).toLocaleString("en-IN")}</p>
      </Card>
    </div>
  );
}
