import { Card } from "@/components/ui/Card";
import { summarizeEntries } from "@/lib/entryTotals";

function rupees(value: number) {
  return `${value < 0 ? "-" : ""}₹${Math.abs(value).toLocaleString("en-IN")}`;
}

export function EntryTotals({ entries }: { entries: Parameters<typeof summarizeEntries>[0] }) {
  const totals = summarizeEntries(entries);
  const items = [
    { label: "Cash", value: totals.cash },
    { label: "GPay", value: totals.gpay },
    { label: "Credit pending", value: totals.creditPending },
    { label: "Credit received", value: totals.creditReceived },
  ];

  return (
    <Card>
      <p className="text-sm font-medium text-slate-500">Total collected (Cash + GPay) for these filters</p>
      <p className="mt-1 text-3xl font-bold text-slate-900">{rupees(totals.collected)}</p>
      <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-4">
        {items.map((item) => (
          <div key={item.label}>
            <dt className="text-sm text-slate-500">{item.label}</dt>
            <dd className="text-xl font-bold tabular-nums text-slate-900">{rupees(item.value)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-slate-500">
        Credit is not included in the collected total. Correction (minus) entries are already deducted.
      </p>
    </Card>
  );
}
