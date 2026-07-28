import { z } from "zod";

export const createEmployeeSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters."),
  password: z.string().min(6, "Password must be at least 6 characters."),
  name: z.string().min(1, "Name is required."),
  role: z.enum(["ADMIN", "COLLECTOR"]),
});

export const PAYMENT_TYPES = ["CASH", "GPAY"] as const;

export const paymentEntrySchema = z.object({
  clinicId: z.string().min(1, "Please select a clinic."),
  patientRef: z.string().min(1, "Enter patient name or bill number."),
  paymentType: z.enum(PAYMENT_TYPES),
  amount: z.coerce.number().positive("Amount must be greater than zero."),
});

export const adminPaymentEntryUpdateSchema = paymentEntrySchema.extend({
  id: z.string().min(1),
});

export const createClinicSchema = z.object({
  name: z.string().min(1, "Clinic name is required."),
});
