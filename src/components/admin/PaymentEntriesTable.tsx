import Link from "next/link";
import { paymentTypeLabel } from "@/lib/validators";
import { formatDateTime } from "@/lib/dateTime";

interface PaymentEntryRow {
  id: string;
  createdAt: Date;
  patientName: string;
  phone: string | null;
  paymentType: string;
  procedures: string[];
  amount: unknown;
  remark: string | null;
  clinic: { name: string };
  doctor: { name: string };
  collectedBy: { name: string };
}

interface PaymentEntriesTableProps {
  entries: PaymentEntryRow[];
  showClinic?: boolean;
  showActions?: boolean;
}

export function PaymentEntriesTable({ entries, showClinic = true, showActions = true }: PaymentEntriesTableProps) {
  return (
    <table className="w-full min-w-[900px] text-left text-sm">
      <thead>
        <tr className="border-b border-slate-200 text-slate-500">
          <th className="py-2 pr-4">Date</th>
          {showClinic && <th className="py-2 pr-4">Clinic</th>}
          <th className="py-2 pr-4">Doctor</th>
          <th className="py-2 pr-4">Patient</th>
          <th className="py-2 pr-4">Phone</th>
          <th className="py-2 pr-4">Procedure</th>
          <th className="py-2 pr-4">Type</th>
          <th className="py-2 pr-4">Amount</th>
          <th className="py-2 pr-4">Remark</th>
          <th className="py-2 pr-4">Collected By</th>
          {showActions && <th className="py-2 pr-4">Actions</th>}
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => {
          const amount = Number(entry.amount);
          const isCorrection = amount < 0;
          return (
            <tr key={entry.id} className="border-b border-slate-100">
              <td className="py-2 pr-4 text-slate-600">{formatDateTime(entry.createdAt)}</td>
              {showClinic && <td className="py-2 pr-4 text-slate-600">{entry.clinic.name}</td>}
              <td className="py-2 pr-4 text-slate-600">{entry.doctor.name}</td>
              <td className="py-2 pr-4 text-slate-600">{entry.patientName}</td>
              <td className="py-2 pr-4 text-slate-600">{entry.phone ?? "—"}</td>
              <td className="py-2 pr-4 text-slate-600">{entry.procedures.join(", ")}</td>
              <td className="py-2 pr-4 text-slate-600">{paymentTypeLabel(entry.paymentType)}</td>
              <td className={isCorrection ? "py-2 pr-4 font-semibold text-red-600" : "py-2 pr-4 text-slate-600"}>
                {isCorrection ? "-" : ""}₹{Math.abs(amount).toLocaleString("en-IN")}
                {isCorrection && <span className="ml-1 text-xs font-normal">(correction)</span>}
              </td>
              <td className="py-2 pr-4 text-slate-600">{entry.remark ?? "—"}</td>
              <td className="py-2 pr-4 text-slate-600">{entry.collectedBy.name}</td>
              {showActions && (
                <td className="py-2 pr-4">
                  <Link
                    href={`/admin/entries/${entry.id}/edit`}
                    className="min-h-11 min-w-11 rounded-lg px-3 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-50 hover:underline"
                  >
                    Edit
                  </Link>
                </td>
              )}
            </tr>
          );
        })}
        {entries.length === 0 && (
          <tr>
            <td colSpan={showClinic ? (showActions ? 11 : 10) : showActions ? 10 : 9} className="py-4 text-center text-slate-400">
              No entries match these filters.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
