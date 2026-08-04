import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { Card } from "@/components/ui/Card";
import { EmployeeForm } from "@/components/admin/EmployeeForm";
import { toggleEmployeeActive } from "@/actions/adminActions";

export default async function AdminEmployeesPage() {
  const session = await getSession();
  const organizationId = session.organizationId as string;
  const [employees, clinics, doctors] = await Promise.all([
    db.user.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      include: { clinic: true, doctorAccount: { include: { clinic: true } } },
    }),
    db.clinic.findMany({ where: { organizationId }, orderBy: { name: "asc" } }),
    db.doctor.findMany({
      where: { organizationId, active: true },
      orderBy: { name: "asc" },
      include: { clinic: true },
    }),
  ]);
  const doctorOptions = doctors.map((d) => ({ id: d.id, name: d.name, clinicName: d.clinic.name }));
  const roleLabels: Record<string, string> = {
    ADMIN: "Super Admin",
    CLINIC_OWNER: "Clinic Owner",
    COLLECTOR: "Collector",
    DOCTOR: "Doctor",
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Card>
        <h2 className="mb-4 text-lg font-bold text-slate-900">Add employee</h2>
        <EmployeeForm clinics={clinics} doctors={doctorOptions} />
      </Card>

      <Card className="overflow-x-auto">
        <h2 className="mb-4 text-lg font-bold text-slate-900">All employees</h2>
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2 pr-4">Name</th>
              <th className="py-2 pr-4">Username</th>
              <th className="py-2 pr-4">Role</th>
              <th className="py-2 pr-4">Clinic</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2 pr-4"></th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp.id} className="border-b border-slate-100">
                <td className="py-2 pr-4 font-medium text-slate-900">{emp.name}</td>
                <td className="py-2 pr-4 text-slate-600">{emp.username}</td>
                <td className="py-2 pr-4 text-slate-600">{roleLabels[emp.role] ?? emp.role}</td>
                <td className="py-2 pr-4 text-slate-600">{emp.clinic?.name ?? emp.doctorAccount?.clinic.name ?? "—"}</td>
                <td className="py-2 pr-4">
                  <span
                    className={
                      emp.active
                        ? "rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-700"
                        : "rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500"
                    }
                  >
                    {emp.active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="py-2 pr-4">
                  <form action={toggleEmployeeActive.bind(null, emp.id, !emp.active)}>
                    <button type="submit" className="text-sm font-semibold text-teal-700 hover:underline">
                      {emp.active ? "Deactivate" : "Activate"}
                    </button>
                  </form>
                </td>
              </tr>
            ))}
            {employees.length === 0 && (
              <tr>
                <td colSpan={6} className="py-4 text-center text-slate-400">
                  No employees yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
