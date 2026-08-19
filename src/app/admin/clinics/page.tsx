import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { Card } from "@/components/ui/Card";
import { ClinicForm } from "@/components/admin/ClinicForm";
import { RenameInline } from "@/components/admin/RenameInline";
import { toggleClinicActive, toggleClinicChartsVisibility, renameClinic } from "@/actions/adminActions";

export default async function AdminClinicsPage() {
  const session = await getSession();
  const clinics = await db.clinic.findMany({
    where: { organizationId: session.organizationId as string },
    orderBy: { name: "asc" },
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card>
        <h2 className="mb-4 text-lg font-bold text-slate-900">Add clinic</h2>
        <ClinicForm />
      </Card>

      <Card className="overflow-x-auto">
        <h2 className="mb-4 text-lg font-bold text-slate-900">All clinics</h2>
        <table className="w-full min-w-[500px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2 pr-4">Name</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2 pr-4">Charts visible to doctors</th>
              <th className="py-2 pr-4"></th>
              <th className="py-2 pr-4"></th>
            </tr>
          </thead>
          <tbody>
            {clinics.map((clinic) => (
              <tr key={clinic.id} className="border-b border-slate-100">
                <td className="py-2 pr-4 font-medium text-slate-900">{clinic.name}</td>
                <td className="py-2 pr-4">
                  <span
                    className={
                      clinic.active
                        ? "rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-700"
                        : "rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500"
                    }
                  >
                    {clinic.active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="py-2 pr-4">
                  <form action={toggleClinicChartsVisibility.bind(null, clinic.id, !clinic.showChartsToDoctors)}>
                    <button
                      type="submit"
                      className={
                        clinic.showChartsToDoctors
                          ? "rounded-full bg-teal-100 px-2 py-1 text-xs font-semibold text-teal-700"
                          : "rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500"
                      }
                    >
                      {clinic.showChartsToDoctors ? "On" : "Off"}
                    </button>
                  </form>
                </td>
                <td className="py-2 pr-4">
                  <RenameInline id={clinic.id} currentName={clinic.name} action={renameClinic} />
                </td>
                <td className="py-2 pr-4">
                  <form action={toggleClinicActive.bind(null, clinic.id, !clinic.active)}>
                    <button type="submit" className="text-sm font-semibold text-teal-700 hover:underline">
                      {clinic.active ? "Deactivate" : "Activate"}
                    </button>
                  </form>
                </td>
              </tr>
            ))}
            {clinics.length === 0 && (
              <tr>
                <td colSpan={5} className="py-4 text-center text-slate-400">
                  No clinics yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
