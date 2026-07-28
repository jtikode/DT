import type { Prisma } from "@/generated/prisma/client";

export interface EntryFilters {
  from?: string;
  to?: string;
  clinicId?: string;
  paymentType?: string;
}

/** Shared by the entries page and the Excel export route so filtering stays identical. */
export function buildPaymentEntryWhere(filters: EntryFilters): Prisma.PaymentEntryWhereInput {
  const gte = filters.from ? new Date(filters.from) : undefined;
  const lte = filters.to ? new Date(`${filters.to}T23:59:59.999`) : undefined;

  return {
    ...(filters.clinicId ? { clinicId: filters.clinicId } : {}),
    ...(filters.paymentType === "CASH" || filters.paymentType === "GPAY"
      ? { paymentType: filters.paymentType }
      : {}),
    ...(gte || lte ? { createdAt: { gte, lte } } : {}),
  };
}
