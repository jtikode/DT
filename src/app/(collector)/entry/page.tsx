import { startOfDay, endOfDay } from "date-fns";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { Card } from "@/components/ui/Card";
import { ClinicEntryForm } from "@/components/ClinicEntryForm";
import { LiveClock } from "@/components/LiveClock";
import { RecentEntries } from "@/components/RecentEntries";

export default async function EntryPage() {
  const session = await getSession();
  const organizationId = session.organizationId as string;
  const today = new Date();
  const todayRange = { gte: startOfDay(today), lte: endOfDay(today) };

  const [clinics, doctors, todaysEntries, clinicTypeTotals, doctorTypeTotals] = await Promise.all([
    db.clinic.findMany({
      where: { organizationId, active: true },
      orderBy: { name: "asc" },
      include: { doctors: { where: { active: true }, orderBy: { name: "asc" } } },
    }),
    db.doctor.findMany({ where: { organizationId, active: true }, orderBy: { name: "asc" } }),
    db.paymentEntry.findMany({
      where: { organizationId, createdAt: todayRange },
      orderBy: { createdAt: "desc" },
      include: { doctor: true, collectedBy: { select: { name: true } } },
    }),
    db.paymentEntry.groupBy({
      by: ["clinicId", "paymentType"],
      where: { organizationId, createdAt: todayRange, paymentType: { in: ["CASH", "GPAY"] } },
      _sum: { amount: true },
    }),
    db.paymentEntry.groupBy({
      by: ["doctorId", "paymentType"],
      where: { organizationId, createdAt: todayRange, paymentType: { in: ["CASH", "GPAY"] } },
      _sum: { amount: true },
    }),
  ]);

  const cashTotal = todaysEntries
    .filter((e) => e.paymentType === "CASH")
    .reduce((sum, e) => sum + Number(e.amount), 0);
  const gpayTotal = todaysEntries
    .filter((e) => e.paymentType === "GPAY")
    .reduce((sum, e) => sum + Number(e.amount), 0);

  const clinicCash = new Map<string, number>();
  const clinicGpay = new Map<string, number>();
  for (const row of clinicTypeTotals) {
    const amount = Number(row._sum.amount ?? 0);
    (row.paymentType === "CASH" ? clinicCash : clinicGpay).set(row.clinicId, amount);
  }

  const doctorCash = new Map<string, number>();
  const doctorGpay = new Map<string, number>();
  for (const row of doctorTypeTotals) {
    const amount = Number(row._sum.amount ?? 0);
    (row.paymentType === "CASH" ? doctorCash : doctorGpay).set(row.doctorId, amount);
  }

  return (
    <div className="mx-auto max-w-md space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Log a Payment</h1>
        <LiveClock />
      </div>
      <Card>
        <ClinicEntryForm clinics={clinics} doctors={doctors} />
      </Card>
      <div className="grid grid-cols-3 gap-3">
        <Card className="text-center">
          <p className="text-xs font-medium text-slate-500">Today Cash</p>
          <p className="mt-1 text-lg font-bold text-slate-900">₹{cashTotal.toLocaleString("en-IN")}</p>
        </Card>
        <Card className="text-center">
          <p className="text-xs font-medium text-slate-500">Today GPay</p>
          <p className="mt-1 text-lg font-bold text-slate-900">₹{gpayTotal.toLocaleString("en-IN")}</p>
        </Card>
        <Card className="text-center !bg-slate-900">
          <p className="text-xs font-medium text-slate-300">Today Total</p>
          <p className="mt-1 text-lg font-bold text-white">₹{(cashTotal + gpayTotal).toLocaleString("en-IN")}</p>
        </Card>
      </div>
      <Card>
        <h2 className="mb-4 text-lg font-bold text-slate-900">Today by Clinic</h2>
        <div className="grid grid-cols-1 gap-3">
          {clinics.map((clinic) => {
            const cash = clinicCash.get(clinic.id) ?? 0;
            const gpay = clinicGpay.get(clinic.id) ?? 0;
            return (
              <div key={clinic.id} className="rounded-xl border border-slate-200 p-4">
                <p className="text-center text-sm font-medium text-slate-500">{clinic.name}</p>
                <p className="mt-1 text-center text-xl font-bold text-slate-900">
                  ₹{(cash + gpay).toLocaleString("en-IN")}
                </p>
                <p className="mt-1 text-center text-xs text-slate-400">
                  Cash ₹{cash.toLocaleString("en-IN")} · GPay ₹{gpay.toLocaleString("en-IN")}
                </p>
                {clinic.doctors.length >= 2 && (
                  <div className="mt-3 space-y-1 border-t border-slate-100 pt-2">
                    {clinic.doctors.map((doctor) => {
                      const dCash = doctorCash.get(doctor.id) ?? 0;
                      const dGpay = doctorGpay.get(doctor.id) ?? 0;
                      return (
                        <div key={doctor.id} className="flex items-center justify-between text-xs text-slate-500">
                          <span className="font-medium text-slate-700">{doctor.name}</span>
                          <span>
                            Cash ₹{dCash.toLocaleString("en-IN")} · GPay ₹{dGpay.toLocaleString("en-IN")}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
          {clinics.length === 0 && <p className="py-6 text-center text-slate-400">No clinics yet.</p>}
        </div>
      </Card>
      <RecentEntries entries={todaysEntries} />
    </div>
  );
}
