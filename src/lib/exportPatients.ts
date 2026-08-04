import * as XLSX from "xlsx";

interface ExportablePatient {
  patientCode: string | null;
  name: string;
  address: string | null;
  phone: string;
  age: number | null;
  sex: string | null;
}

const HEADERS = ["Patient Code", "Name", "Address", "Phone", "Age", "Sex"] as const;

function buildWorkbookBuffer(rows: Record<(typeof HEADERS)[number], string | number>[]) {
  const worksheet = XLSX.utils.json_to_sheet(rows, { header: [...HEADERS] });
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Patients");
  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;
  return new Uint8Array(buffer);
}

/** Full current patient roster for one organization, in the same column shape the importer reads back. */
export function buildPatientsWorkbookBuffer(patients: ExportablePatient[]) {
  const rows = patients.map((p) => ({
    "Patient Code": p.patientCode ?? "",
    Name: p.name,
    Address: p.address ?? "",
    Phone: p.phone,
    Age: p.age ?? "",
    Sex: p.sex ?? "",
  }));
  return buildWorkbookBuffer(rows);
}

/** Blank example file admins can download to see the expected import columns. */
export function buildPatientTemplateWorkbookBuffer() {
  return buildWorkbookBuffer([
    { "Patient Code": "PT-1001", Name: "Anita Kulkarni", Address: "12 MG Road, Pune", Phone: "9820012345", Age: 42, Sex: "F" },
  ]);
}
