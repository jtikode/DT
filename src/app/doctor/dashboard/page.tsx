import { startOfDay, endOfDay } from "date-fns";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { Card } from "@/components/ui/Card";

export default async function DoctorDashboardPage() {
  const session = await getSession();
  const organizationId = session.organizationId as string;
  const doctorId = session.doctorId;
  const today = new Date();
  const todayRange = { gte: startOfDay(today), lte: endOfDay(today) };

  if (!doctorId) {
    return <p className="text-center text-slate-400">No doctor profile linked to this account.</p>;
  }

  const doctor = await db.doctor.findFirst({
    where: { id: doctorId, organizationId },
    include: { clinic: true },
  });

  const [myTotals, clinicTotals] = await Promise.all([
    db.paymentEntry.groupBy({
      by: ["paymentType"],
      where: { organizationId, doctorId, createdAt: todayRange },
      _sum: { amount: true },
    }),
    doctor?.canViewClinicTotal
      ? db.paymentEntry.groupBy({
          by: ["paymentType"],
          where: { organizationId, clinicId: doctor.clinicId, createdAt: todayRange },
          _sum: { amount: true },
        })
      : Promise.resolve(null),
  ]);

  const cashTotal = Number(myTotals.find((t) => t.paymentType === "CASH")?._sum.amount ?? 0);
  const gpayTotal = Number(myTotals.find((t) => t.paymentType === "GPAY")?._sum.amount ?? 0);

  const clinicCash = clinicTotals ? Number(clinicTotals.find((t) => t.paymentType === "CASH")?._sum.amount ?? 0) : 0;
  const clinicGpay = clinicTotals ? Number(clinicTotals.find((t) => t.paymentType === "GPAY")?._sum.amount ?? 0) : 0;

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
        <p className="text-sm font-medium text-slate-300">My Total</p>
        <p className="mt-1 text-3xl font-bold text-white">₹{(cashTotal + gpayTotal).toLocaleString("en-IN")}</p>
      </Card>

      {doctor?.canViewClinicTotal && (
        <Card className="text-center border-2 border-teal-200 bg-teal-50">
          <p className="text-sm font-medium text-teal-700">{doctor.clinic.name} — Clinic Total (Today)</p>
          <p className="mt-1 text-2xl font-bold text-teal-900">
            ₹{(clinicCash + clinicGpay).toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-xs text-teal-600">
            Cash ₹{clinicCash.toLocaleString("en-IN")} · GPay ₹{clinicGpay.toLocaleString("en-IN")}
          </p>
        </Card>
      )}
    </div>
  );
}
