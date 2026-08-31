import { z } from "zod";

export const PROCEDURE_TAGS = [
  "Consultation",
  "Follow Up",
  "Dressing",
  "Surgery",
  "Chemotherapy",
  "Medicines",
  "Biopsy",
  "Investigations",
  "Misc",
  "Change",
] as const;

export const createEmployeeSchema = z
  .object({
    username: z.string().min(3, "Username must be at least 3 characters."),
    password: z.string().min(6, "Password must be at least 6 characters."),
    name: z.string().min(1, "Name is required."),
    role: z.enum(["ADMIN", "CLINIC_OWNER", "COLLECTOR", "DOCTOR"]),
    clinicId: z.string().optional(),
    doctorId: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.role === "CLINIC_OWNER" && !data.clinicId) {
      ctx.addIssue({
        code: "custom",
        path: ["clinicId"],
        message: "Select which clinic this owner belongs to.",
      });
    }
    if (data.role === "DOCTOR" && !data.doctorId) {
      ctx.addIssue({
        code: "custom",
        path: ["doctorId"],
        message: "Select which doctor this login belongs to.",
      });
    }
  });

// CREDIT = insurance/credit visit, nothing collected on the spot. Kept out
// of every Cash/GPay collection total/chart (see entryFilters.ts and every
// `groupBy` that sums by paymentType) until an admin settles it — see
// SETTLEABLE_PAYMENT_TYPES below.
export const PAYMENT_TYPES = ["CASH", "GPAY", "CREDIT"] as const;

// What a pending CREDIT entry can actually be settled as — insurance always
// pays out as real money, never as another credit.
export const SETTLEABLE_PAYMENT_TYPES = ["CASH", "GPAY"] as const;

export function paymentTypeLabel(type: string): string {
  if (type === "CASH") return "Cash";
  if (type === "GPAY") return "GPay";
  if (type === "CREDIT") return "Credit";
  return type;
}

export const paymentEntrySchema = z.object({
  clinicId: z.string().min(1, "Please select a clinic."),
  doctorId: z.string().min(1, "Please select a doctor."),
  patientName: z.string().min(1, "Enter the patient's name."),
  phone: z.string().optional(),
  paymentType: z.enum(PAYMENT_TYPES),
  procedures: z.array(z.enum(PROCEDURE_TAGS)).min(1, "Select at least one procedure."),
  // Negative amounts are allowed on purpose — a collector reverses a
  // mistaken entry by submitting the same amount negated, rather than
  // editing or deleting the original row. Zero is allowed too, for a known
  // patient seen free of charge — the visit still gets a record.
  amount: z.coerce.number(),
  remark: z.string().optional(),
});

export const settleCreditEntrySchema = z.object({
  id: z.string().min(1),
  settledType: z.enum(SETTLEABLE_PAYMENT_TYPES),
});

export const adminPaymentEntryUpdateSchema = paymentEntrySchema.extend({
  id: z.string().min(1),
});

export const createClinicSchema = z.object({
  name: z.string().min(1, "Clinic name is required."),
});

export const renameClinicSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1, "Clinic name is required."),
});

export const createDoctorSchema = z.object({
  clinicId: z.string().min(1, "Please select a clinic."),
  name: z.string().min(1, "Doctor name is required."),
});

export const renameDoctorSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1, "Doctor name is required."),
});

export const createOrganizationSchema = z.object({
  organizationName: z.string().min(1, "Company name is required."),
  adminName: z.string().min(1, "Admin's name is required."),
  adminUsername: z.string().min(3, "Username must be at least 3 characters."),
  adminPassword: z.string().min(6, "Password must be at least 6 characters."),
});
