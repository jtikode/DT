"use client";

import { useActionState, useState } from "react";
import { updatePaymentEntry } from "@/actions/adminActions";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const initialState = { ok: false, error: undefined };

interface EditEntryFormProps {
  entry: {
    id: string;
    clinicId: string;
    patientRef: string;
    paymentType: string;
    amount: number;
  };
  clinics: Array<{ id: string; name: string }>;
}

export function EditEntryForm({ entry, clinics }: EditEntryFormProps) {
  const [state, formAction, pending] = useActionState(updatePaymentEntry, initialState);
  const [paymentType, setPaymentType] = useState(entry.paymentType);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="id" value={entry.id} />

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Clinic</label>
        <Select name="clinicId" required defaultValue={entry.clinicId}>
          {clinics.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Patient Name / Bill Number</label>
        <Input name="patientRef" defaultValue={entry.patientRef} required />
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
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Amount</label>
        <Input name="amount" type="number" step="0.01" min="0" defaultValue={entry.amount} required />
      </div>

      {state.error && <p className="text-sm font-medium text-red-600">{state.error}</p>}
      {state.ok && <p className="text-sm font-medium text-green-700">Saved.</p>}

      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}
