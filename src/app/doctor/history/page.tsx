import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { Card } from "@/components/ui/Card";
import { DoctorFilterBar } from "@/components/doctor/DoctorFilterBar";
import { PaymentEntriesTable } from "@/components/admin/PaymentEntriesTable";

export default async function DoctorHistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const session = await getSession();
  const organizationId = session.organizationId as string;
  const doctorId = session.doctorId;
  const params = await searchParams;

  if (!doctorId) {
    return <p className="text-center text-slate-400">No doctor profile linked to this account.</p>;
  }

  const gte = params.from ? new Date(params.from) : undefined;
  const lte = params.to ? new Date(`${params.to}T23:59:59.999`) : undefined;

  const entries = await db.paymentEntry.findMany({
    where: {
      organizationId,
      doctorId,
      ...(gte || lte ? { createdAt: { gte, lte } } : {}),
    },
    include: { clinic: true, doctor: true, collectedBy: true },
    orderBy: { createdAt: "desc" },
  });

  const cashTotal = entries
    .filter((e) => e.paymentType === "CASH")
    .reduce((sum, e) => sum + Number(e.amount), 0);
  const gpayTotal = entries
    .filter((e) => e.paymentType === "GPAY")
    .reduce((sum, e) => sum + Number(e.amount), 0);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Card>
        <DoctorFilterBar values={params} />
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="text-center">
          <p className="text-sm font-medium text-slate-500">Cash</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">₹{cashTotal.toLocaleString("en-IN")}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm font-medium text-slate-500">GPay</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">₹{gpayTotal.toLocaleString("en-IN")}</p>
        </Card>
        <Card className="text-center !bg-slate-900">
          <p className="text-sm font-medium text-slate-300">Total</p>
          <p className="mt-1 text-2xl font-bold text-white">₹{(cashTotal + gpayTotal).toLocaleString("en-IN")}</p>
        </Card>
      </div>

      <Card className="overflow-x-auto">
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          {entries.length} entr{entries.length === 1 ? "y" : "ies"}
        </h2>
        <PaymentEntriesTable entries={entries} showClinic={false} showActions={false} />
      </Card>
    </div>
  );
}
