"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { assertOrgRole } from "@/lib/permissions";
import { hashPassword } from "@/lib/auth";
import {
  adminPaymentEntryUpdateSchema,
  createClinicSchema,
  renameClinicSchema,
  createDoctorSchema,
  renameDoctorSchema,
  createEmployeeSchema,
  settleCreditEntrySchema,
} from "@/lib/validators";
import { parseSpreadsheet, findColumn } from "@/lib/csv";
import type { ActionResult } from "@/actions/shared";

// Every mutation in this file is scoped to the caller's own organization —
// via assertOrgRole for who's calling, and by including organizationId (or
// verifying it first) in every where clause for what's being touched. A
// forged id from another tenant must never be writable from here; several
// of the "verify ownership first" checks below exist specifically to close
// that hole (an admin of one company should not be able to edit/rename/
// deactivate another company's rows by guessing an id).
//
// This file is the ONLY place db.paymentEntry.update is ever called —
// matching the collector side never exposing a mutation path at all (see
// entryActions.ts). There is intentionally no delete for PaymentEntry
// anywhere in the app: a collector reverses their own mistake with a
// negative-amount entry instead, so history is never erased.
export async function updatePaymentEntry(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const session = await assertOrgRole(["ADMIN"]);

  const parsed = adminPaymentEntryUpdateSchema.safeParse({
    id: formData.get("id"),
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

  const doctor = await db.doctor.findFirst({
    where: { id: parsed.data.doctorId, clinicId: parsed.data.clinicId, organizationId: session.organizationId },
  });
  if (!doctor) {
    return { ok: false, error: "That clinic/doctor could not be verified. Please reselect and try again." };
  }

  const result = await db.paymentEntry.updateMany({
    where: { id: parsed.data.id, organizationId: session.organizationId },
    data: {
      clinicId: parsed.data.clinicId,
      doctorId: parsed.data.doctorId,
      patientName: parsed.data.patientName,
      phone: parsed.data.phone || undefined,
      paymentType: parsed.data.paymentType,
      procedures: parsed.data.procedures,
      amount: parsed.data.amount,
      remark: parsed.data.remark || undefined,
    },
  });
  if (result.count === 0) {
    return { ok: false, error: "Entry not found." };
  }

  revalidatePath("/admin/entries");
  revalidatePath("/admin/dashboard");
  revalidatePath("/owner/entries");
  revalidatePath("/owner/dashboard");
  return { ok: true };
}

const PATIENT_ALIASES = {
  phone: ["phone", "phone number", "mobile", "contact"],
  name: ["name", "patient name", "patient"],
  patientCode: ["patient code", "code", "patient id", "id"],
  address: ["address"],
  age: ["age"],
  sex: ["sex", "gender"],
};

export async function importPatients(
  _prevState: (ActionResult & { rowCount?: number }) | null,
  formData: FormData,
): Promise<ActionResult & { rowCount?: number }> {
  const session = await assertOrgRole(["ADMIN"]);

  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) {
    return { ok: false, error: "Please choose a file to upload." };
  }

  const buffer = await file.arrayBuffer();
  const rows = parseSpreadsheet(file.name, buffer);

  const parsedRows: Array<{
    phone: string;
    name: string;
    patientCode?: string;
    address?: string;
    age?: number;
    sex?: string;
  }> = [];
  for (const row of rows) {
    const phone = findColumn(row, PATIENT_ALIASES.phone);
    const name = findColumn(row, PATIENT_ALIASES.name);
    if (!phone || !name) continue;
    const age = findColumn(row, PATIENT_ALIASES.age);
    parsedRows.push({
      phone,
      name,
      patientCode: findColumn(row, PATIENT_ALIASES.patientCode),
      address: findColumn(row, PATIENT_ALIASES.address),
      age: age && !Number.isNaN(Number(age)) ? Number(age) : undefined,
      sex: findColumn(row, PATIENT_ALIASES.sex),
    });
  }

  if (parsedRows.length === 0) {
    return { ok: false, error: "No phone/name rows could be read from that file." };
  }

  // Real patient lists routinely contain the same phone number more than
  // once (shared family phones, re-exported rows, etc). Patient.phone is
  // unique per organization, so keep only the first occurrence here rather
  // than letting a duplicate anywhere in a multi-thousand-row file abort
  // the whole import.
  const seenPhones = new Set<string>();
  const dedupedRows = parsedRows.filter((row) => {
    if (seenPhones.has(row.phone)) return false;
    seenPhones.add(row.phone);
    return true;
  });

  const batch = await db.importBatch.create({
    data: {
      organizationId: session.organizationId,
      importType: "PATIENTS",
      fileName: file.name,
      rowCount: 0,
      uploadedById: session.userId as string,
    },
  });

  // Each upload is the full current patient roster for THIS organization —
  // replace it entirely. Scoped deleteMany: without the organizationId
  // filter this would wipe every other company's patient list too.
  await db.patient.deleteMany({ where: { organizationId: session.organizationId } });
  const created = await db.patient.createMany({
    data: dedupedRows.map((row) => ({
      organizationId: session.organizationId,
      phone: row.phone,
      name: row.name,
      patientCode: row.patientCode,
      address: row.address,
      age: row.age,
      sex: row.sex,
      uploadBatchId: batch.id,
    })),
    // Defensive backstop on top of the in-code dedupe above, in case two
    // differently-formatted phone values still collide once normalized.
    skipDuplicates: true,
  });

  await db.importBatch.update({ where: { id: batch.id }, data: { rowCount: created.count } });

  revalidatePath("/admin/patients");
  revalidatePath("/admin/patients/import");
  return { ok: true, rowCount: created.count };
}

export async function createClinic(_prevState: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const session = await assertOrgRole(["ADMIN"]);

  const parsed = createClinicSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const existing = await db.clinic.findUnique({
    where: { organizationId_name: { organizationId: session.organizationId, name: parsed.data.name } },
  });
  if (existing) {
    return { ok: false, error: "A clinic with that name already exists." };
  }

  await db.clinic.create({ data: { organizationId: session.organizationId, name: parsed.data.name } });
  revalidatePath("/admin/clinics");
  return { ok: true };
}

export async function renameClinic(_prevState: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const session = await assertOrgRole(["ADMIN"]);

  const parsed = renameClinicSchema.safeParse({ id: formData.get("id"), name: formData.get("name") });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const result = await db.clinic.updateMany({
    where: { id: parsed.data.id, organizationId: session.organizationId },
    data: { name: parsed.data.name },
  });
  if (result.count === 0) {
    return { ok: false, error: "Clinic not found." };
  }

  revalidatePath("/admin/clinics");
  revalidatePath("/admin/entries");
  revalidatePath("/admin/dashboard");
  return { ok: true };
}

export async function toggleClinicActive(id: string, active: boolean): Promise<void> {
  const session = await assertOrgRole(["ADMIN"]);
  await db.clinic.updateMany({ where: { id, organizationId: session.organizationId }, data: { active } });
  revalidatePath("/admin/clinics");
}

export async function toggleClinicChartsVisibility(id: string, showChartsToDoctors: boolean): Promise<void> {
  const session = await assertOrgRole(["ADMIN"]);
  await db.clinic.updateMany({
    where: { id, organizationId: session.organizationId },
    data: { showChartsToDoctors },
  });
  revalidatePath("/admin/clinics");
  revalidatePath("/doctor/dashboard");
}

// Only ADMIN can settle a pending credit entry — collectors can create and
// view them (see createPaymentEntryForCollector / the Pending Payments
// page) but never mark one received themselves. The paymentType: "CREDIT"
// and creditSettledAt: null guards make this a no-op against an already
// settled or non-credit row rather than an error, so a double-click can't
// corrupt anything.
export async function settleCreditEntry(id: string, settledType: string): Promise<void> {
  const session = await assertOrgRole(["ADMIN"]);
  const parsed = settleCreditEntrySchema.safeParse({ id, settledType });
  if (!parsed.success) {
    return;
  }

  await db.paymentEntry.updateMany({
    where: {
      id: parsed.data.id,
      organizationId: session.organizationId,
      paymentType: "CREDIT",
      creditSettledAt: null,
    },
    data: { creditSettledAt: new Date(), creditSettledType: parsed.data.settledType },
  });

  revalidatePath("/admin/pending");
  revalidatePath("/pending");
}

export async function createDoctor(_prevState: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const session = await assertOrgRole(["ADMIN"]);

  const parsed = createDoctorSchema.safeParse({ clinicId: formData.get("clinicId"), name: formData.get("name") });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const clinic = await db.clinic.findFirst({
    where: { id: parsed.data.clinicId, organizationId: session.organizationId },
  });
  if (!clinic) {
    return { ok: false, error: "Clinic not found." };
  }

  const existing = await db.doctor.findUnique({
    where: { clinicId_name: { clinicId: parsed.data.clinicId, name: parsed.data.name } },
  });
  if (existing) {
    return { ok: false, error: "A doctor with that name already exists at this clinic." };
  }

  await db.doctor.create({
    data: { organizationId: session.organizationId, clinicId: parsed.data.clinicId, name: parsed.data.name },
  });
  revalidatePath("/admin/doctors");
  return { ok: true };
}

export async function renameDoctor(_prevState: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const session = await assertOrgRole(["ADMIN"]);

  const parsed = renameDoctorSchema.safeParse({ id: formData.get("id"), name: formData.get("name") });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const result = await db.doctor.updateMany({
    where: { id: parsed.data.id, organizationId: session.organizationId },
    data: { name: parsed.data.name },
  });
  if (result.count === 0) {
    return { ok: false, error: "Doctor not found." };
  }

  revalidatePath("/admin/doctors");
  return { ok: true };
}

export async function toggleDoctorActive(id: string, active: boolean): Promise<void> {
  const session = await assertOrgRole(["ADMIN"]);
  await db.doctor.updateMany({ where: { id, organizationId: session.organizationId }, data: { active } });
  revalidatePath("/admin/doctors");
}

export async function toggleDoctorClinicVisibility(id: string, canViewClinicTotal: boolean): Promise<void> {
  const session = await assertOrgRole(["ADMIN"]);
  await db.doctor.updateMany({
    where: { id, organizationId: session.organizationId },
    data: { canViewClinicTotal },
  });
  revalidatePath("/admin/doctors");
  revalidatePath("/doctor/dashboard");
}

export async function createEmployee(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const session = await assertOrgRole(["ADMIN"]);

  const parsed = createEmployeeSchema.safeParse({
    username: formData.get("username"),
    password: formData.get("password"),
    name: formData.get("name"),
    role: formData.get("role"),
    clinicId: formData.get("clinicId") || undefined,
    doctorId: formData.get("doctorId") || undefined,
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  if (parsed.data.role === "CLINIC_OWNER") {
    const clinic = await db.clinic.findFirst({
      where: { id: parsed.data.clinicId, organizationId: session.organizationId },
    });
    if (!clinic) {
      return { ok: false, error: "Clinic not found." };
    }
  }

  if (parsed.data.role === "DOCTOR") {
    const doctor = await db.doctor.findFirst({
      where: { id: parsed.data.doctorId, organizationId: session.organizationId },
    });
    if (!doctor) {
      return { ok: false, error: "Doctor not found." };
    }
    const existingLogin = await db.user.findUnique({ where: { doctorId: parsed.data.doctorId } });
    if (existingLogin) {
      return { ok: false, error: "That doctor already has a login." };
    }
  }

  const existing = await db.user.findUnique({ where: { username: parsed.data.username } });
  if (existing) {
    return { ok: false, error: "That username is already taken." };
  }

  await db.user.create({
    data: {
      organizationId: session.organizationId,
      username: parsed.data.username,
      passwordHash: await hashPassword(parsed.data.password),
      name: parsed.data.name,
      role: parsed.data.role,
      clinicId: parsed.data.role === "CLINIC_OWNER" ? parsed.data.clinicId : undefined,
      doctorId: parsed.data.role === "DOCTOR" ? parsed.data.doctorId : undefined,
    },
  });

  revalidatePath("/admin/employees");
  return { ok: true };
}

export async function toggleEmployeeActive(userId: string, active: boolean): Promise<void> {
  const session = await assertOrgRole(["ADMIN"]);
  await db.user.updateMany({ where: { id: userId, organizationId: session.organizationId }, data: { active } });
  revalidatePath("/admin/employees");
}
