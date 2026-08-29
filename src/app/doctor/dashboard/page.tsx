import { startOfDay, endOfDay } from "date-fns";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { Card } from "@/components/ui/Card";
import { DashboardCharts } from "@/components/admin/DashboardCharts";
import { getDailyCollectionTotals } from "@/lib/dashboardCharts";
import { paymentTypeLabel } from "@/lib/validators";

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

  const showCharts = doctor?.clinic.showChartsToDoctors ?? false;

  const [myTotals, clinicTotals, todaysEntries, clinicDoctors, dailyTotals, clinicDoctorTypeTotals] =
    await Promise.all([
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
      db.paymentEntry.findMany({
        where: { organizationId, doctorId, createdAt: todayRange },
        orderBy: { createdAt: "desc" },
      }),
      showCharts && doctor
        ? db.doctor.findMany({ where: { clinicId: doctor.clinicId, active: true }, orderBy: { name: "asc" } })
        : Promise.resolve([]),
      showCharts && doctor ? getDailyCollectionTotals(organizationId, 14, doctor.clinicId) : Promise.resolve([]),
      showCharts && doctor
        ? db.paymentEntry.groupBy({
            by: ["doctorId", "paymentType"],
            where: {
              organizationId,
              clinicId: doctor.clinicId,
              createdAt: todayRange,
              paymentType: { in: ["CASH", "GPAY"] },
            },
            _sum: { amount: true },
          })
        : Promise.resolve([]),
    ]);

  const cashTotal = Number(myTotals.find((t) => t.paymentType === "CASH")?._sum.amount ?? 0);
  const gpayTotal = Number(myTotals.find((t) => t.paymentType === "GPAY")?._sum.amount ?? 0);

  const clinicCash = clinicTotals ? Number(clinicTotals.find((t) => t.paymentType === "CASH")?._sum.amount ?? 0) : 0;
  const clinicGpay = clinicTotals ? Number(clinicTotals.find((t) => t.paymentType === "GPAY")?._sum.amount ?? 0) : 0;

  const doctorCash = new Map<string, number>();
  const doctorGpay = new Map<string, number>();
  for (const row of clinicDoctorTypeTotals) {
    const amount = Number(row._sum.amount ?? 0);
    (row.paymentType === "CASH" ? doctorCash : doctorGpay).set(row.doctorId, amount);
  }

  // Enrich with the imported patient roster (address/age/sex) when the
  // entry's phone matches a known patient — PaymentEntry only ever stores
  // patientName/phone as free text, so this is a best-effort lookup, not a
  // guaranteed match.
  const phones = [...new Set(todaysEntries.map((e) => e.phone).filter((p): p is string => Boolean(p)))];
  const patients = phones.length
    ? await db.patient.findMany({ where: { organizationId, phone: { in: phones } } })
    : [];
  const patientByPhone = new Map(patients.map((p) => [p.phone, p]));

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
          <p className="text-sm font-medium text-teal-700">{doctor.clinic.name} Clinic Total (Today)</p>
          <p className="mt-1 text-2xl font-bold text-teal-900">
            ₹{(clinicCash + clinicGpay).toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-xs text-teal-600">
            Cash ₹{clinicCash.toLocaleString("en-IN")} · GPay ₹{clinicGpay.toLocaleString("en-IN")}
          </p>
        </Card>
      )}

      {showCharts && doctor && (
        <>
          <DashboardCharts data={dailyTotals} />
          <Card>
            <h2 className="mb-3 text-sm font-bold text-slate-500">{doctor.clinic.name} Doctor-wise (Today)</h2>
            <div className="flex flex-col gap-2">
              {clinicDoctors.map((d) => {
                const dCash = doctorCash.get(d.id) ?? 0;
                const dGpay = doctorGpay.get(d.id) ?? 0;
                return (
                  <div key={d.id} className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">{d.name}</span>
                    <span className="text-slate-500">
                      Cash ₹{dCash.toLocaleString("en-IN")} · GPay ₹{dGpay.toLocaleString("en-IN")}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
        </>
      )}

      <Card>
        <h2 className="mb-3 text-sm font-bold text-slate-500">
          Today&apos;s Patients ({todaysEntries.length})
        </h2>
        {todaysEntries.length === 0 ? (
          <p className="py-4 text-center text-sm text-slate-400">No patients seen yet today.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {todaysEntries.map((entry) => {
              const amount = Number(entry.amount);
              const patient = entry.phone ? patientByPhone.get(entry.phone) : undefined;
              return (
                <div key={entry.id} className="rounded-xl border border-slate-200 p-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900">{entry.patientName}</span>
                    <span className={amount < 0 ? "font-bold text-red-600" : "font-bold text-slate-900"}>
                      {amount < 0 ? "-" : ""}₹{Math.abs(amount).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-500">
                    {entry.phone ?? "No phone"}
                    {patient?.age ? ` · ${patient.age}y` : ""}
                    {patient?.sex ? ` · ${patient.sex}` : ""}
                  </p>
                  {patient?.address && <p className="mt-1 text-slate-400">{patient.address}</p>}
                  <p className="mt-1 text-slate-500">
                    {paymentTypeLabel(entry.paymentType)} · {entry.procedures.join(", ")}
                  </p>
                  {entry.remark && <p className="mt-1 text-slate-400">{entry.remark}</p>}
                  <p className="mt-1 text-xs text-slate-400">{entry.createdAt.toLocaleTimeString()}</p>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
