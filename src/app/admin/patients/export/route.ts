import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { buildPatientsWorkbookBuffer } from "@/lib/exportPatients";
import { assertOrgRole } from "@/lib/permissions";

export async function GET() {
  const session = await assertOrgRole(["ADMIN"]);

  const patients = await db.patient.findMany({
    where: { organizationId: session.organizationId },
    orderBy: { name: "asc" },
  });

  const buffer = buildPatientsWorkbookBuffer(patients);

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="patients-${Date.now()}.xlsx"`,
    },
  });
}
