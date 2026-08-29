import type { Prisma } from "@/generated/prisma/client";

export interface EntryFilters {
  from?: string;
  to?: string;
  clinicId?: string;
  paymentType?: string;
}

/**
 * Shared by the admin/owner entries pages and their Excel export routes so
 * filtering stays identical. organizationId is a required, separate
 * parameter (not folded into the optional filters object) specifically so
 * every call site is forced to pass it explicitly from the session — never
 * from a client-controlled query param.
 */
export function buildPaymentEntryWhere(organizationId: string, filters: EntryFilters): Prisma.PaymentEntryWhereInput {
  const gte = filters.from ? new Date(filters.from) : undefined;
  const lte = filters.to ? new Date(`${filters.to}T23:59:59.999`) : undefined;

  return {
    organizationId,
    ...(filters.clinicId ? { clinicId: filters.clinicId } : {}),
    ...(filters.paymentType === "CASH" || filters.paymentType === "GPAY" || filters.paymentType === "CREDIT"
      ? { paymentType: filters.paymentType }
      : {}),
    ...(gte || lte ? { createdAt: { gte, lte } } : {}),
  };
}
