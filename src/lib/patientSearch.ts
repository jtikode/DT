import { db } from "@/lib/db";

export async function searchPatientsByPhone(query: string) {
  if (!query) return [];
  return db.patient.findMany({
    where: { phone: { startsWith: query } },
    take: 8,
    orderBy: { phone: "asc" },
  });
}
