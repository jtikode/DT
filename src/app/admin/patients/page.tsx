import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { Card } from "@/components/ui/Card";
import { FileImportForm } from "@/components/admin/FileImportForm";
import { importPatients } from "@/actions/adminActions";

export default async function AdminPatientsPage() {
  const session = await getSession();
  const organizationId = session.organizationId as string;
  const batches = await db.importBatch.findMany({
    where: { organizationId, importType: "PATIENTS" },
    orderBy: { createdAt: "desc" },
    include: { uploadedBy: true },
    take: 10,
  });
  const patientCount = await db.patient.count({ where: { organizationId } });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card>
        <h2 className="mb-1 text-lg font-bold text-slate-900">Import patient list</h2>
        <p className="mb-4 text-sm text-slate-500">
          CSV or Excel file with phone number and patient name columns. Powers the phone-number
          autocomplete on the collector&apos;s entry form. Each upload replaces the whole list
          ({patientCount} currently loaded).
        </p>
        <FileImportForm action={importPatients} buttonLabel="Upload patient list" itemLabel="patients" />
      </Card>

      <Card className="overflow-x-auto">
        <h2 className="mb-4 text-lg font-bold text-slate-900">Recent uploads</h2>
        <table className="w-full min-w-[500px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2 pr-4">Date</th>
              <th className="py-2 pr-4">File</th>
              <th className="py-2 pr-4">Rows</th>
              <th className="py-2 pr-4">By</th>
            </tr>
          </thead>
          <tbody>
            {batches.map((b) => (
              <tr key={b.id} className="border-b border-slate-100">
                <td className="py-2 pr-4 text-slate-600">{b.createdAt.toLocaleString()}</td>
                <td className="py-2 pr-4 text-slate-600">{b.fileName}</td>
                <td className="py-2 pr-4 text-slate-600">{b.rowCount}</td>
                <td className="py-2 pr-4 text-slate-600">{b.uploadedBy.name}</td>
              </tr>
            ))}
            {batches.length === 0 && (
              <tr>
                <td colSpan={4} className="py-4 text-center text-slate-400">
                  No uploads yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
