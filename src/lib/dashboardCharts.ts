import { db } from "@/lib/db";

export interface DailyTotal {
  day: string;
  cash: number;
  gpay: number;
  total: number;
}

/**
 * Day-wise Cash/GPay totals for the trailing `days` days (including today),
 * with every day present even if it had zero entries — recharts needs a
 * contiguous x-axis, not just the days that happened to have data.
 */
export async function getDailyCollectionTotals(
  organizationId: string,
  days = 14,
  clinicId?: string,
): Promise<DailyTotal[]> {
  const since = new Date();
  since.setDate(since.getDate() - (days - 1));
  since.setHours(0, 0, 0, 0);

  const rows = clinicId
    ? await db.$queryRaw<Array<{ day: Date; paymentType: string; total: string }>>`
        SELECT date_trunc('day', "createdAt") as day, "paymentType", SUM(amount)::text as total
        FROM "PaymentEntry"
        WHERE "organizationId" = ${organizationId} AND "clinicId" = ${clinicId} AND "createdAt" >= ${since}
        GROUP BY day, "paymentType"
        ORDER BY day ASC
      `
    : await db.$queryRaw<Array<{ day: Date; paymentType: string; total: string }>>`
        SELECT date_trunc('day', "createdAt") as day, "paymentType", SUM(amount)::text as total
        FROM "PaymentEntry"
        WHERE "organizationId" = ${organizationId} AND "createdAt" >= ${since}
        GROUP BY day, "paymentType"
        ORDER BY day ASC
      `;

  const map = new Map<string, { cash: number; gpay: number }>();
  for (let i = 0; i < days; i++) {
    const d = new Date(since);
    d.setDate(d.getDate() + i);
    map.set(d.toISOString().slice(0, 10), { cash: 0, gpay: 0 });
  }
  for (const row of rows) {
    const key = row.day.toISOString().slice(0, 10);
    const entry = map.get(key) ?? { cash: 0, gpay: 0 };
    if (row.paymentType === "CASH") entry.cash = Number(row.total);
    else if (row.paymentType === "GPAY") entry.gpay = Number(row.total);
    map.set(key, entry);
  }

  return Array.from(map.entries()).map(([day, v]) => ({
    day,
    cash: v.cash,
    gpay: v.gpay,
    total: v.cash + v.gpay,
  }));
}
