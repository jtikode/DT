import { NextResponse } from "next/server";
import { buildPatientTemplateWorkbookBuffer } from "@/lib/exportPatients";
import { assertOrgRole } from "@/lib/permissions";

export async function GET() {
  await assertOrgRole(["ADMIN"]);

  const buffer = buildPatientTemplateWorkbookBuffer();

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="patients-demo-template.xlsx"',
    },
  });
}
