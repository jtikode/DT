import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";

interface Option {
  id: string;
  label: string;
}

interface ClinicFilterBarProps {
  clinics: Option[];
  values: {
    from?: string;
    to?: string;
    clinicId?: string;
    paymentType?: string;
  };
}

export function ClinicFilterBar({ clinics, values }: ClinicFilterBarProps) {
  const queryString = new URLSearchParams(
    Object.entries(values).filter((entry): entry is [string, string] => Boolean(entry[1])),
  ).toString();

  return (
    <form method="get" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">From</label>
        <input
          type="date"
          name="from"
          defaultValue={values.from}
          className="min-h-11 w-full rounded-lg border-2 border-slate-300 px-3 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">To</label>
        <input
          type="date"
          name="to"
          defaultValue={values.to}
          className="min-h-11 w-full rounded-lg border-2 border-slate-300 px-3 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">Clinic</label>
        <Select name="clinicId" defaultValue={values.clinicId ?? ""} className="min-h-11 text-sm">
          <option value="">All clinics</option>
          {clinics.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">Payment Type</label>
        <Select name="paymentType" defaultValue={values.paymentType ?? ""} className="min-h-11 text-sm">
          <option value="">All</option>
          <option value="CASH">Cash</option>
          <option value="GPAY">GPay</option>
          <option value="CREDIT">Credit</option>
        </Select>
      </div>

      <div className="col-span-full flex flex-wrap gap-2">
        <Button type="submit" className="min-h-11 px-6 py-2 text-sm">
          Apply filters
        </Button>
        <a
          href="/admin/entries"
          className="flex min-h-11 items-center rounded-xl border-2 border-slate-300 px-6 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Clear
        </a>
        <a
          href={`/admin/entries/export${queryString ? `?${queryString}` : ""}`}
          className="flex min-h-11 items-center rounded-xl border-2 border-slate-300 px-6 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Export to Excel
        </a>
      </div>
    </form>
  );
}
