"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { assertRole } from "@/lib/permissions";
import { paymentEntrySchema } from "@/lib/validators";
import type { ActionResult } from "@/actions/shared";

// This file intentionally exports no update or delete function for
// PaymentEntry. That absence — not a UI hide — is what makes a collector's
// submission permanently locked: there is no server action a
// COLLECTOR-authenticated request could ever call to mutate or remove a row.
// Corrections are only possible via adminActions.ts.
export async function createPaymentEntry(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const session = await assertRole(["COLLECTOR"]);

  const parsed = paymentEntrySchema.safeParse({
    clinicId: formData.get("clinicId"),
    patientRef: formData.get("patientRef"),
    paymentType: formData.get("paymentType"),
    amount: formData.get("amount"),
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the details." };
  }

  await db.paymentEntry.create({
    data: {
      clinicId: parsed.data.clinicId,
      patientRef: parsed.data.patientRef,
      paymentType: parsed.data.paymentType,
      amount: parsed.data.amount,
      collectedById: session.userId as string,
    },
  });

  revalidatePath("/summary");
  return { ok: true };
}
