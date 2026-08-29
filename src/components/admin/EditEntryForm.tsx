"use client";

import { useActionState, useState } from "react";
import { updatePaymentEntry } from "@/actions/adminActions";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { ProcedureTags } from "@/components/ProcedureTags";

const initialState = { ok: false, error: undefined };

interface EditEntryFormProps {
  entry: {
    id: string;
    clinicId: string;
    doctorId: string;
    patientName: string;
    phone: string | null;
    paymentType: string;
    procedures: string[];
    amount: number;
    remark: string | null;
  };
  clinics: Array<{ id: string; name: string }>;
  doctors: Array<{ id: string; name: string; clinicId: string }>;
}

export function EditEntryForm({ entry, clinics, doctors }: EditEntryFormProps) {
  const [state, formAction, pending] = useActionState(updatePaymentEntry, initialState);
  const [paymentType, setPaymentType] = useState(entry.paymentType);
  const [clinicId, setClinicId] = useState(entry.clinicId);

  const doctorsForClinic = doctors.filter((d) => d.clinicId === clinicId);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="id" value={entry.id} />

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Clinic</label>
        <Select name="clinicId" required value={clinicId} onChange={(e) => setClinicId(e.target.value)}>
          {clinics.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Doctor</label>
        <Select name="doctorId" required defaultValue={entry.doctorId}>
          {doctorsForClinic.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Patient Name</label>
        <Input name="patientName" defaultValue={entry.patientName} required />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Phone</label>
        <Input name="phone" defaultValue={entry.phone ?? ""} />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Payment Type</label>
        <div className="flex gap-3">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="radio"
              name="paymentType"
              value="CASH"
              checked={paymentType === "CASH"}
              onChange={() => setPaymentType("CASH")}
            />
            Cash
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="radio"
              name="paymentType"
              value="GPAY"
              checked={paymentType === "GPAY"}
              onChange={() => setPaymentType("GPAY")}
            />
            GPay
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="radio"
              name="paymentType"
              value="CREDIT"
              checked={paymentType === "CREDIT"}
              onChange={() => setPaymentType("CREDIT")}
            />
            Credit
          </label>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Procedure</label>
        <ProcedureTags name="procedures" defaultValue={entry.procedures} />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Amount</label>
        <Input name="amount" type="number" step="0.01" defaultValue={entry.amount} required />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Remark</label>
        <Textarea name="remark" rows={2} defaultValue={entry.remark ?? ""} />
      </div>

      {state.error && <p className="text-sm font-medium text-red-600">{state.error}</p>}
      {state.ok && <p className="text-sm font-medium text-green-700">Saved.</p>}

      <Button type="submit" disabled={pending} loading={pending}>
        {pending ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}
