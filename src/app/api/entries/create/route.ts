import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { assertOrgRole } from "@/lib/permissions";
import { createPaymentEntryForCollector } from "@/actions/entryActions";

// Plain JSON endpoint (not a Server Action) so both the normal online submit
// and the offline sync queue in ClinicEntryForm can call it via fetch() and
// distinguish a network failure (queue it) from a validation error (show it).
export async function POST(request: Request) {
  const session = await assertOrgRole(["COLLECTOR"]);

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const { clientId, ...data } = body as Record<string, unknown>;

  const result = await createPaymentEntryForCollector(
    session,
    data,
    typeof clientId === "string" ? clientId : undefined,
  );

  if (!result.ok) {
    return NextResponse.json(result, { status: 400 });
  }

  revalidatePath("/summary");
  revalidatePath("/entry");
  return NextResponse.json(result);
}
