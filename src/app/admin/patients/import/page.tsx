import Link from "next/link";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { Card } from "@/components/ui/Card";
import { FileImportForm } from "@/components/admin/FileImportForm";
import { importPatients } from "@/actions/adminActions";
import { formatDateTime } from "@/lib/dateTime";

export default async function AdminPatientsImportPage() {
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
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Import patient list</h2>
          <a
            href="/admin/patients/template"
            className="text-sm font-semibold text-teal-700 hover:underline"
          >
            Download demo template
          </a>
        </div>
        <p className="mb-4 text-sm text-slate-500">
          CSV or Excel file with Patient Code, Name, Address, Phone, Age and Sex columns (Phone and Name are
          required; the rest are optional). Powers the phone-number autocomplete on the collector&apos;s entry
          form. Each upload replaces the whole list ({patientCount} currently loaded).{" "}
          <Link href="/admin/patients" className="font-semibold text-teal-700 hover:underline">
            View patient list
          </Link>
          .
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
                <td className="py-2 pr-4 text-slate-600">{formatDateTime(b.createdAt)}</td>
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
