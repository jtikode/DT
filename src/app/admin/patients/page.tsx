import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { Card } from "@/components/ui/Card";

export default async function AdminPatientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const session = await getSession();
  const organizationId = session.organizationId as string;
  const { q } = await searchParams;

  const patients = await db.patient.findMany({
    where: {
      organizationId,
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { phone: { contains: q } },
              { patientCode: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { name: "asc" },
    take: 200,
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">Patients</h2>
          <div className="flex flex-wrap gap-2">
            <a
              href="/admin/patients/export"
              className="flex min-h-11 items-center rounded-xl border-2 border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Export to Excel
            </a>
            <a
              href="/admin/patients/import"
              className="flex min-h-11 items-center rounded-xl bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Import / Upload
            </a>
          </div>
        </div>

        <form method="get" className="mb-4 flex gap-2">
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Search by name, phone, or patient code"
            className="min-h-11 w-full rounded-lg border-2 border-slate-300 px-3 text-sm placeholder:text-slate-700"
          />
          <button
            type="submit"
            className="min-h-11 rounded-lg border-2 border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Search
          </button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4">Patient Code</th>
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Phone</th>
                <th className="py-2 pr-4">Address</th>
                <th className="py-2 pr-4">Age</th>
                <th className="py-2 pr-4">Sex</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((p) => (
                <tr key={p.id} className="border-b border-slate-100">
                  <td className="py-2 pr-4 text-slate-600">{p.patientCode ?? "—"}</td>
                  <td className="py-2 pr-4 font-medium text-slate-900">{p.name}</td>
                  <td className="py-2 pr-4 text-slate-600">{p.phone}</td>
                  <td className="py-2 pr-4 text-slate-600">{p.address ?? "—"}</td>
                  <td className="py-2 pr-4 text-slate-600">{p.age ?? "—"}</td>
                  <td className="py-2 pr-4 text-slate-600">{p.sex ?? "—"}</td>
                </tr>
              ))}
              {patients.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-slate-400">
                    {q ? "No patients match that search." : "No patients yet — import a list to get started."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
