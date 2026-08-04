import { Button } from "@/components/ui/Button";

interface DoctorFilterBarProps {
  values: {
    from?: string;
    to?: string;
  };
}

export function DoctorFilterBar({ values }: DoctorFilterBarProps) {
  return (
    <form method="get" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
      <div className="flex items-end gap-2">
        <Button type="submit" className="min-h-11 px-6 py-2 text-sm">
          Apply
        </Button>
        <a
          href="/doctor/history"
          className="flex min-h-11 items-center rounded-xl border-2 border-slate-300 px-6 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Clear
        </a>
      </div>
    </form>
  );
}
