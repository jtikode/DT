"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { assertOrgRole } from "@/lib/permissions";
import { paymentEntrySchema } from "@/lib/validators";
import type { ActionResult } from "@/actions/shared";

// This file intentionally exports no update or delete function for
// PaymentEntry. That absence — not a UI hide — is what makes a collector's
// submission permanently locked: there is no server action a
// COLLECTOR-authenticated request could ever call to mutate or remove a row.
// If a collector makes a mistake, they submit a second entry with the same
// amount negated (e.g. -300 to cancel a wrongly-entered 300) — the negative
// sign is what flags it as a correction in the admin/owner UI, and it nets
// out of every total automatically. Only admin can still edit a row outright
// (see adminActions.ts), for cases like a typo in the patient's name.
export async function createPaymentEntry(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const session = await assertOrgRole(["COLLECTOR"]);

  const parsed = paymentEntrySchema.safeParse({
    clinicId: formData.get("clinicId"),
    doctorId: formData.get("doctorId"),
    patientName: formData.get("patientName"),
    phone: formData.get("phone"),
    paymentType: formData.get("paymentType"),
    procedures: formData.getAll("procedures"),
    amount: formData.get("amount"),
    remark: formData.get("remark"),
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the details." };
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
    },
  });

  revalidatePath("/summary");
  revalidatePath("/entry");
  return { ok: true };
}
