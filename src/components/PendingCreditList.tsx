import { Card } from "@/components/ui/Card";
import { settleCreditEntry } from "@/actions/adminActions";
import { formatDateTime } from "@/lib/dateTime";

interface PendingCreditEntry {
  id: string;
  createdAt: Date;
  patientName: string;
  phone: string | null;
  procedures: string[];
  amount: unknown;
  remark: string | null;
  clinic: { name: string };
  doctor: { name: string };
  collectedBy: { name: string };
}

// Shared by both the collector-facing (read-only) and admin-facing (with
// settle buttons) Pending Payments pages. Sorted oldest-first by the caller
// so the longest-outstanding insurance balances surface at the top.
export function PendingCreditList({ entries, canSettle }: { entries: PendingCreditEntry[]; canSettle: boolean }) {
  if (entries.length === 0) {
    return (
      <Card>
        <p className="py-6 text-center text-slate-400">No pending credit/insurance payments.</p>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {entries.map((entry) => (
        <Card key={entry.id}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold text-slate-900">{entry.patientName}</p>
              <p className="text-sm text-slate-500">
                {entry.clinic.name} · {entry.doctor.name}
              </p>
            </div>
            <p className="text-xl font-bold text-amber-700">₹{Number(entry.amount).toLocaleString("en-IN")}</p>
          </div>
          <p className="mt-2 text-sm text-slate-500">
            {entry.phone ?? "No phone"} · {entry.procedures.join(", ")}
          </p>
          {entry.remark && <p className="mt-1 text-sm text-slate-400">{entry.remark}</p>}
          <p className="mt-1 text-xs text-slate-400">
            Logged by {entry.collectedBy.name} · {formatDateTime(entry.createdAt)}
          </p>
          {canSettle && (
            <div className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
              <form action={settleCreditEntry.bind(null, entry.id, "CASH")}>
                <button
                  type="submit"
                  className="rounded-lg border-2 border-teal-600 px-3 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-50"
                >
                  Mark Received — Cash
                </button>
              </form>
              <form action={settleCreditEntry.bind(null, entry.id, "GPAY")}>
                <button
                  type="submit"
                  className="rounded-lg border-2 border-teal-600 px-3 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-50"
                >
                  Mark Received — GPay/Cheque
                </button>
              </form>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}
