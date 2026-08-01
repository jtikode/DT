import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { buildPaymentEntryWhere } from "@/lib/entryFilters";
import { buildEntriesWorkbookBuffer } from "@/lib/exportEntries";
import { assertOrgRole } from "@/lib/permissions";

export async function GET(request: NextRequest) {
  const session = await assertOrgRole(["ADMIN"]);

  const params = Object.fromEntries(request.nextUrl.searchParams);
  const where = buildPaymentEntryWhere(session.organizationId, params);

  const entries = await db.paymentEntry.findMany({
    where,
    include: { clinic: true, doctor: true, collectedBy: true },
    orderBy: { createdAt: "desc" },
  });

  const buffer = buildEntriesWorkbookBuffer(entries, true);

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="clinic-entries-${Date.now()}.xlsx"`,
    },
  });
}
