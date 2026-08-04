import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { Card } from "@/components/ui/Card";
import { DoctorForm } from "@/components/admin/DoctorForm";
import { RenameInline } from "@/components/admin/RenameInline";
import { toggleDoctorActive, renameDoctor, toggleDoctorClinicVisibility } from "@/actions/adminActions";

export default async function AdminDoctorsPage() {
  const session = await getSession();
  const clinics = await db.clinic.findMany({
    where: { organizationId: session.organizationId as string },
    orderBy: { name: "asc" },
    include: { doctors: { orderBy: { name: "asc" } } },
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card>
        <h2 className="mb-4 text-lg font-bold text-slate-900">Add doctor</h2>
        <DoctorForm clinics={clinics.map((c) => ({ id: c.id, name: c.name }))} />
      </Card>

      {clinics.map((clinic) => (
        <Card key={clinic.id} className="overflow-x-auto">
          <h2 className="mb-4 text-lg font-bold text-slate-900">{clinic.name}</h2>
          <table className="w-full min-w-[400px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 pr-4">Sees clinic total?</th>
                <th className="py-2 pr-4"></th>
                <th className="py-2 pr-4"></th>
                <th className="py-2 pr-4"></th>
              </tr>
            </thead>
            <tbody>
              {clinic.doctors.map((doctor) => (
                <tr key={doctor.id} className="border-b border-slate-100">
                  <td className="py-2 pr-4 font-medium text-slate-900">{doctor.name}</td>
                  <td className="py-2 pr-4">
                    <span
                      className={
                        doctor.active
                          ? "rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-700"
                          : "rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500"
                      }
                    >
                      {doctor.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="py-2 pr-4">
                    <form
                      action={toggleDoctorClinicVisibility.bind(null, doctor.id, !doctor.canViewClinicTotal)}
                    >
                      <button
                        type="submit"
                        className={
                          doctor.canViewClinicTotal
                            ? "rounded-full bg-teal-100 px-2 py-1 text-xs font-semibold text-teal-700 hover:underline"
                            : "rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500 hover:underline"
                        }
                      >
                        {doctor.canViewClinicTotal ? "On" : "Off"}
                      </button>
                    </form>
                  </td>
                  <td className="py-2 pr-4">
                    <RenameInline id={doctor.id} currentName={doctor.name} action={renameDoctor} />
                  </td>
                  <td className="py-2 pr-4">
                    <form action={toggleDoctorActive.bind(null, doctor.id, !doctor.active)}>
                      <button type="submit" className="text-sm font-semibold text-teal-700 hover:underline">
                        {doctor.active ? "Deactivate" : "Activate"}
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
              {clinic.doctors.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-4 text-center text-slate-400">
                    No doctors yet at this clinic.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Card>
      ))}
    </div>
  );
}
