import * as XLSX from "xlsx";
import { paymentTypeLabel } from "@/lib/validators";
import { formatDateTime } from "@/lib/dateTime";

interface ExportableEntry {
  createdAt: Date;
  patientName: string;
  phone: string | null;
  paymentType: string;
  procedures: string[];
  amount: unknown;
  remark: string | null;
  clinic: { name: string };
  doctor: { name: string };
  collectedBy: { name: string };
}

/** Shared by the super-admin and clinic-owner export routes so the sheet layout stays identical. */
export function buildEntriesWorkbookBuffer(entries: ExportableEntry[], includeClinicColumn: boolean) {
  const rows = entries.map((entry) => ({
    Date: formatDateTime(entry.createdAt),
    ...(includeClinicColumn ? { Clinic: entry.clinic.name } : {}),
    Doctor: entry.doctor.name,
    Patient: entry.patientName,
    Phone: entry.phone ?? "",
    Procedure: entry.procedures.join(", "),
    Type: paymentTypeLabel(entry.paymentType),
    Amount: Number(entry.amount),
    Remark: entry.remark ?? "",
    "Collected By": entry.collectedBy.name,
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Entries");
  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;
  // NextResponse's body type wants a BodyInit (Uint8Array etc.), not Node's
  // ambient Buffer type, even though Buffer is a Uint8Array at runtime.
  return new Uint8Array(buffer);
}
