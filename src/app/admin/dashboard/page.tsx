import { startOfDay, endOfDay } from "date-fns";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { Card } from "@/components/ui/Card";

export default async function AdminDashboardPage() {
  const session = await getSession();
  const organizationId = session.organizationId as string;
  const today = new Date();
  const todayRange = { gte: startOfDay(today), lte: endOfDay(today) };

  const [clinics, clinicTotals, typeTotals] = await Promise.all([
    db.clinic.findMany({ where: { organizationId, active: true }, orderBy: { name: "asc" } }),
    db.paymentEntry.groupBy({
      by: ["clinicId"],
      where: { organizationId, createdAt: todayRange },
      _sum: { amount: true },
    }),
    db.paymentEntry.groupBy({
      by: ["paymentType"],
      where: { organizationId, createdAt: todayRange },
      _sum: { amount: true },
    }),
  ]);

  const byClinic = new Map(clinicTotals.map((c) => [c.clinicId, Number(c._sum.amount ?? 0)]));
  const cashTotal = Number(typeTotals.find((t) => t.paymentType === "CASH")?._sum.amount ?? 0);
  const gpayTotal = Number(typeTotals.find((t) => t.paymentType === "GPAY")?._sum.amount ?? 0);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="text-center">
          <p className="text-sm font-medium text-slate-500">Today — Cash</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">₹{cashTotal.toLocaleString("en-IN")}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm font-medium text-slate-500">Today — GPay</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">₹{gpayTotal.toLocaleString("en-IN")}</p>
        </Card>
        <Card className="text-center !bg-slate-900">
          <p className="text-sm font-medium text-slate-300">Today — Total</p>
          <p className="mt-1 text-2xl font-bold text-white">₹{(cashTotal + gpayTotal).toLocaleString("en-IN")}</p>
        </Card>
      </div>

      <Card>
        <h2 className="mb-4 text-lg font-bold text-slate-900">Today by Clinic</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {clinics.map((clinic) => (
            <div key={clinic.id} className="rounded-xl border border-slate-200 p-4 text-center">
              <p className="text-sm font-medium text-slate-500">{clinic.name}</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                ₹{(byClinic.get(clinic.id) ?? 0).toLocaleString("en-IN")}
              </p>
            </div>
          ))}
          {clinics.length === 0 && <p className="col-span-full py-6 text-center text-slate-400">No clinics yet.</p>}
        </div>
      </Card>
    </div>
  );
}
