import { NextResponse, type NextRequest } from "next/server";
import { searchPatientsByPhone } from "@/lib/patientSearch";
import { assertOrgRole } from "@/lib/permissions";

export async function GET(request: NextRequest) {
  const session = await assertOrgRole(["COLLECTOR"]);
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const patients = await searchPatientsByPhone(session.organizationId, query);
  return NextResponse.json(patients.map((p) => ({ phone: p.phone, name: p.name })));
}
