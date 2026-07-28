import { NextResponse, type NextRequest } from "next/server";
import { searchPatientsByPhone } from "@/lib/patientSearch";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const patients = await searchPatientsByPhone(query);
  return NextResponse.json(patients.map((p) => ({ phone: p.phone, name: p.name })));
}
