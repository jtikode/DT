import { db } from "@/lib/db";
import { paymentEntrySchema } from "@/lib/validators";
import type { ActionResult } from "@/actions/shared";
import type { SessionData } from "@/lib/session";

// This module intentionally exposes no update or delete path for
// PaymentEntry. That absence — not a UI hide — is what makes a collector's
// submission permanently locked: there is no server-side entrypoint a
// COLLECTOR-authenticated request could ever call to mutate or remove a row.
// If a collector makes a mistake, they submit a second entry with the same
// amount negated (e.g. -300 to cancel a wrongly-entered 300) — the negative
// sign is what flags it as a correction in the admin/owner UI, and it nets
// out of every total automatically. Only admin can still edit a row outright
// (see adminActions.ts), for cases like a typo in the patient's name.
//
// Called from the single collector-facing mutation entrypoint,
// src/app/api/entries/create/route.ts — a plain JSON route rather than a
// Server Action so the client's offline queue (ClinicEntryForm) can invoke
// it directly via fetch() and detect network failures itself.
export async function createPaymentEntryForCollector(
  session: SessionData & { organizationId: string },
  data: {
    clinicId?: unknown;
    doctorId?: unknown;
    patientName?: unknown;
    phone?: unknown;
    paymentType?: unknown;
    procedures?: unknown;
    amount?: unknown;
    remark?: unknown;
  },
  clientId?: string,
): Promise<ActionResult> {
  const parsed = paymentEntrySchema.safeParse(data);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the details." };
  }

  // If this exact offline-queued submission was already synced (e.g. a
  // retried sync after the response was lost), treat it as success instead
  // of failing on the unique constraint or writing a duplicate.
  if (clientId) {
    const existing = await db.paymentEntry.findUnique({ where: { clientId } });
    if (existing) {
      return { ok: true };
    }
  }

  // The clinicId/doctorId in the submitted form are just strings from the
  // client — verify they actually belong to this collector's own
  // organization before writing anything. Without this check, a forged
  // clinicId from a different company would silently attribute the entry
  // (and its money) to that other tenant.
  const doctor = await db.doctor.findFirst({
    where: {
      id: parsed.data.doctorId,
      clinicId: parsed.data.clinicId,
      organizationId: session.organizationId,
    },
  });
  if (!doctor) {
    return { ok: false, error: "That clinic/doctor could not be verified. Please reselect and try again." };
  }

  try {
    await db.paymentEntry.create({
      data: {
        organizationId: session.organizationId,
        clinicId: parsed.data.clinicId,
        doctorId: parsed.data.doctorId,
        patientName: parsed.data.patientName,
        phone: parsed.data.phone || undefined,
        paymentType: parsed.data.paymentType,
        procedures: parsed.data.procedures,
        amount: parsed.data.amount,
        remark: parsed.data.remark || undefined,
        collectedById: session.userId as string,
        clientId: clientId || undefined,
      },
    });
  } catch (err: unknown) {
    // Unique constraint on clientId (P2002): a concurrent retry of the same
    // offline-queued entry already landed it — not an error from the
    // caller's point of view.
    if (clientId && typeof err === "object" && err !== null && "code" in err && err.code === "P2002") {
      return { ok: true };
    }
    throw err;
  }

  return { ok: true };
}
