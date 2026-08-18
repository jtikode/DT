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

  const [clinics, doctors, todaysEntries] = await Promise.all([
    db.clinic.findMany({ where: { organizationId, active: true }, orderBy: { name: "asc" } }),
    db.doctor.findMany({ where: { organizationId, active: true }, orderBy: { name: "asc" } }),
    db.paymentEntry.findMany({
      where: { organizationId, createdAt: todayRange },
      orderBy: { createdAt: "desc" },
      include: { doctor: true, collectedBy: { select: { name: true } } },
    }),
  ]);

  const cashTotal = todaysEntries
    .filter((e) => e.paymentType === "CASH")
    .reduce((sum, e) => sum + Number(e.amount), 0);
  const gpayTotal = todaysEntries
    .filter((e) => e.paymentType === "GPAY")
    .reduce((sum, e) => sum + Number(e.amount), 0);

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
      <RecentEntries entries={todaysEntries} />
    </div>
  );
}
