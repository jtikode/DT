import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { buildPaymentEntryWhere } from "@/lib/entryFilters";
import { buildEntriesWorkbookBuffer } from "@/lib/exportEntries";
import { assertOrgRole } from "@/lib/permissions";

export async function GET(request: NextRequest) {
  const session = await assertOrgRole(["CLINIC_OWNER"]);

  const params = Object.fromEntries(request.nextUrl.searchParams);
  // clinicId always comes from the session, never from query params.
  const where = session.clinicId
    ? buildPaymentEntryWhere(session.organizationId, { ...params, clinicId: session.clinicId })
    : { id: "__no_clinic_assigned__" };

  const entries = await db.paymentEntry.findMany({
    where,
    include: { clinic: true, doctor: true, collectedBy: true },
    orderBy: { createdAt: "desc" },
  });

  const buffer = buildEntriesWorkbookBuffer(entries, false);

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="clinic-entries-${Date.now()}.xlsx"`,
    },
  });
}
