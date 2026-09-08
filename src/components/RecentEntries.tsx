import { Card } from "@/components/ui/Card";
import { paymentTypeLabel } from "@/lib/validators";
import { formatDateTime } from "@/lib/dateTime";

interface RecentEntry {
  id: string;
  patientName: string;
  paymentType: string;
  procedures: string[];
  amount: unknown;
  remark: string | null;
  createdAt: Date;
  doctor: { name: string };
  collectedBy: { name: string };
}

export function RecentEntries({ entries }: { entries: RecentEntry[] }) {
  if (entries.length === 0) return null;

  return (
    <Card>
      <h2 className="mb-3 text-sm font-bold text-slate-500">Today&apos;s entries ({entries.length})</h2>
      <div className="flex flex-col gap-3">
        {entries.map((entry) => {
          const amount = Number(entry.amount);
          return (
            <div key={entry.id} className="rounded-xl border border-slate-200 p-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900">{entry.patientName}</span>
                <span className={amount < 0 ? "font-bold text-red-600" : "font-bold text-slate-900"}>
                  {amount < 0 ? "-" : ""}₹{Math.abs(amount).toLocaleString("en-IN")}
                </span>
              </div>
              <p className="mt-1 text-slate-500">
                {entry.doctor.name} · {paymentTypeLabel(entry.paymentType)} ·{" "}
                {entry.procedures.join(", ")}
              </p>
              {entry.remark && <p className="mt-1 text-slate-400">{entry.remark}</p>}
              <p className="mt-1 text-xs text-slate-400">
                {entry.collectedBy.name} · {formatDateTime(entry.createdAt)}
              </p>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
