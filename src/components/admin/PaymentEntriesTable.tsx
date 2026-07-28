import Link from "next/link";
import { ConfirmDeleteButton } from "@/components/ui/ConfirmDeleteButton";
import { deletePaymentEntry } from "@/actions/adminActions";

interface PaymentEntryRow {
  id: string;
  createdAt: Date;
  patientRef: string;
  paymentType: string;
  amount: unknown;
  clinic: { name: string };
  collectedBy: { name: string };
}

export function PaymentEntriesTable({ entries }: { entries: PaymentEntryRow[] }) {
  return (
    <table className="w-full min-w-[700px] text-left text-sm">
      <thead>
        <tr className="border-b border-slate-200 text-slate-500">
          <th className="py-2 pr-4">Date</th>
          <th className="py-2 pr-4">Clinic</th>
          <th className="py-2 pr-4">Patient / Bill</th>
          <th className="py-2 pr-4">Type</th>
          <th className="py-2 pr-4">Amount</th>
          <th className="py-2 pr-4">Collected By</th>
          <th className="py-2 pr-4">Actions</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => (
          <tr key={entry.id} className="border-b border-slate-100">
            <td className="py-2 pr-4 text-slate-600">{entry.createdAt.toLocaleString()}</td>
            <td className="py-2 pr-4 text-slate-600">{entry.clinic.name}</td>
            <td className="py-2 pr-4 text-slate-600">{entry.patientRef}</td>
            <td className="py-2 pr-4 text-slate-600">{entry.paymentType === "CASH" ? "Cash" : "GPay"}</td>
            <td className="py-2 pr-4 text-slate-600">₹{Number(entry.amount).toLocaleString("en-IN")}</td>
            <td className="py-2 pr-4 text-slate-600">{entry.collectedBy.name}</td>
            <td className="py-2 pr-4">
              <div className="flex items-center gap-1">
                <Link
                  href={`/admin/entries/${entry.id}/edit`}
                  className="min-h-11 min-w-11 rounded-lg px-3 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-50 hover:underline"
                >
                  Edit
                </Link>
                <ConfirmDeleteButton
                  action={deletePaymentEntry.bind(null, entry.id)}
                  confirmMessage="Delete this entry? This cannot be undone."
                />
              </div>
            </td>
          </tr>
        ))}
        {entries.length === 0 && (
          <tr>
            <td colSpan={7} className="py-4 text-center text-slate-400">
              No entries match these filters.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
