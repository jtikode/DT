"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { assertRole } from "@/lib/permissions";
import { hashPassword } from "@/lib/auth";
import {
  adminPaymentEntryUpdateSchema,
  createClinicSchema,
  createEmployeeSchema,
} from "@/lib/validators";
import { parseSpreadsheet, findColumn } from "@/lib/csv";
import type { ActionResult } from "@/actions/shared";

// This file is the ONLY place db.paymentEntry.update / .delete are ever
// called — both gated by ADMIN, matching the collector side never exposing
// a mutation path at all (see entryActions.ts).
export async function updatePaymentEntry(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  await assertRole(["ADMIN"]);

  const parsed = adminPaymentEntryUpdateSchema.safeParse({
    id: formData.get("id"),
    clinicId: formData.get("clinicId"),
    patientRef: formData.get("patientRef"),
    paymentType: formData.get("paymentType"),
    amount: formData.get("amount"),
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the details." };
  }

  await db.paymentEntry.update({
    where: { id: parsed.data.id },
    data: {
      clinicId: parsed.data.clinicId,
      patientRef: parsed.data.patientRef,
      paymentType: parsed.data.paymentType,
      amount: parsed.data.amount,
    },
  });

  revalidatePath("/admin/entries");
  revalidatePath("/admin/dashboard");
  return { ok: true };
}

export async function deletePaymentEntry(id: string): Promise<ActionResult> {
  await assertRole(["ADMIN"]);

  await db.paymentEntry.delete({ where: { id } });

  revalidatePath("/admin/entries");
  revalidatePath("/admin/dashboard");
  return { ok: true };
}

const PATIENT_ALIASES = {
  phone: ["phone", "phone number", "mobile", "contact"],
  name: ["name", "patient name", "patient"],
};

export async function importPatients(
  _prevState: (ActionResult & { rowCount?: number }) | null,
  formData: FormData,
): Promise<ActionResult & { rowCount?: number }> {
  const session = await assertRole(["ADMIN"]);

  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) {
    return { ok: false, error: "Please choose a file to upload." };
  }

  const buffer = await file.arrayBuffer();
  const rows = parseSpreadsheet(file.name, buffer);

  const parsedRows: Array<{ phone: string; name: string }> = [];
  for (const row of rows) {
    const phone = findColumn(row, PATIENT_ALIASES.phone);
    const name = findColumn(row, PATIENT_ALIASES.name);
    if (!phone || !name) continue;
    parsedRows.push({ phone, name });
  }

  if (parsedRows.length === 0) {
    return { ok: false, error: "No phone/name rows could be read from that file." };
  }

  const batch = await db.importBatch.create({
    data: {
      importType: "PATIENTS",
      fileName: file.name,
      rowCount: 0,
      uploadedById: session.userId as string,
    },
  });

  // Each upload is the full current patient roster — replace it entirely.
  await db.patient.deleteMany({});
  await db.patient.createMany({
    data: parsedRows.map((row) => ({ phone: row.phone, name: row.name, uploadBatchId: batch.id })),
  });

  await db.importBatch.update({ where: { id: batch.id }, data: { rowCount: parsedRows.length } });

  revalidatePath("/admin/patients");
  return { ok: true, rowCount: parsedRows.length };
}

export async function createClinic(_prevState: ActionResult | null, formData: FormData): Promise<ActionResult> {
  await assertRole(["ADMIN"]);

  const parsed = createClinicSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const existing = await db.clinic.findUnique({ where: { name: parsed.data.name } });
  if (existing) {
    return { ok: false, error: "A clinic with that name already exists." };
  }

  await db.clinic.create({ data: { name: parsed.data.name } });
  revalidatePath("/admin/clinics");
  return { ok: true };
}

export async function toggleClinicActive(id: string, active: boolean): Promise<void> {
  await assertRole(["ADMIN"]);
  await db.clinic.update({ where: { id }, data: { active } });
  revalidatePath("/admin/clinics");
}

export async function createEmployee(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  await assertRole(["ADMIN"]);

  const parsed = createEmployeeSchema.safeParse({
    username: formData.get("username"),
    password: formData.get("password"),
    name: formData.get("name"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const existing = await db.user.findUnique({ where: { username: parsed.data.username } });
  if (existing) {
    return { ok: false, error: "That username is already taken." };
  }

  await db.user.create({
    data: {
      username: parsed.data.username,
      passwordHash: await hashPassword(parsed.data.password),
      name: parsed.data.name,
      role: parsed.data.role,
    },
  });

  revalidatePath("/admin/employees");
  return { ok: true };
}

export async function toggleEmployeeActive(userId: string, active: boolean): Promise<void> {
  await assertRole(["ADMIN"]);
  await db.user.update({ where: { id: userId }, data: { active } });
  revalidatePath("/admin/employees");
}
