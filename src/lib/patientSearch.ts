import { db } from "@/lib/db";

export async function searchPatientsByPhone(organizationId: string, query: string) {
  if (!query) return [];
  return db.patient.findMany({
    where: { organizationId, phone: { startsWith: query } },
    take: 8,
    orderBy: { phone: "asc" },
  });
}
