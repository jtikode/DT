import { NextResponse, type NextRequest } from "next/server";
import * as XLSX from "xlsx";
import { db } from "@/lib/db";
import { buildPaymentEntryWhere } from "@/lib/entryFilters";
import { assertRole } from "@/lib/permissions";

export async function GET(request: NextRequest) {
  await assertRole(["ADMIN"]);

  const params = Object.fromEntries(request.nextUrl.searchParams);
  const where = buildPaymentEntryWhere(params);

  const entries = await db.paymentEntry.findMany({
    where,
    include: { clinic: true, collectedBy: true },
    orderBy: { createdAt: "desc" },
  });

  const rows = entries.map((entry) => ({
    Date: entry.createdAt.toLocaleString(),
    Clinic: entry.clinic.name,
    "Patient / Bill": entry.patientRef,
    Type: entry.paymentType === "CASH" ? "Cash" : "GPay",
    Amount: Number(entry.amount),
    "Collected By": entry.collectedBy.name,
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Entries");
  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="clinic-entries-${Date.now()}.xlsx"`,
    },
  });
}
