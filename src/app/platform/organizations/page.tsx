import { db } from "@/lib/db";
import { Card } from "@/components/ui/Card";
import { OrganizationForm } from "@/components/platform/OrganizationForm";
import { toggleOrganizationActive } from "@/actions/platformActions";
import { formatDate } from "@/lib/dateTime";

export default async function PlatformOrganizationsPage() {
  const organizations = await db.organization.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { clinics: true, users: true, paymentEntries: true } },
    },
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Card>
        <h2 className="mb-1 text-lg font-bold text-slate-900">Create company</h2>
        <p className="mb-4 text-sm text-slate-500">
          Sets up a new, fully isolated company with its own clinics, staff, and data — plus its first
          admin login. This account has no visibility into any company&apos;s clinics, entries, or patients;
          it only manages which companies exist.
        </p>
        <OrganizationForm />
      </Card>

      <Card className="overflow-x-auto">
        <h2 className="mb-4 text-lg font-bold text-slate-900">All companies</h2>
        <table className="w-full min-w-[650px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2 pr-4">Company</th>
              <th className="py-2 pr-4">Clinics</th>
              <th className="py-2 pr-4">Staff</th>
              <th className="py-2 pr-4">Entries</th>
              <th className="py-2 pr-4">Created</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2 pr-4"></th>
            </tr>
          </thead>
          <tbody>
            {organizations.map((org) => (
              <tr key={org.id} className="border-b border-slate-100">
                <td className="py-2 pr-4 font-medium text-slate-900">{org.name}</td>
                <td className="py-2 pr-4 text-slate-600">{org._count.clinics}</td>
                <td className="py-2 pr-4 text-slate-600">{org._count.users}</td>
                <td className="py-2 pr-4 text-slate-600">{org._count.paymentEntries}</td>
                <td className="py-2 pr-4 text-slate-600">{formatDate(org.createdAt)}</td>
                <td className="py-2 pr-4">
                  <span
                    className={
                      org.active
                        ? "rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-700"
                        : "rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-700"
                    }
                  >
                    {org.active ? "Active" : "Suspended"}
                  </span>
                </td>
                <td className="py-2 pr-4">
                  <form action={toggleOrganizationActive.bind(null, org.id, !org.active)}>
                    <button type="submit" className="text-sm font-semibold text-teal-700 hover:underline">
                      {org.active ? "Suspend" : "Reactivate"}
                    </button>
                  </form>
                </td>
              </tr>
            ))}
            {organizations.length === 0 && (
              <tr>
                <td colSpan={7} className="py-4 text-center text-slate-400">
                  No companies yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
