"use client";

import { useActionState, useState } from "react";
import { createPaymentEntry } from "@/actions/entryActions";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { PatientAutocomplete } from "@/components/PatientAutocomplete";

const initialState = { ok: false, error: undefined };

interface ClinicEntryFormProps {
  clinics: Array<{ id: string; name: string }>;
}

export function ClinicEntryForm({ clinics }: ClinicEntryFormProps) {
  const [state, formAction, pending] = useActionState(createPaymentEntry, initialState);
  const [paymentType, setPaymentType] = useState<"CASH" | "GPAY">("CASH");
  // Bumping this key remounts the form (clearing every field, including
  // PatientAutocomplete's own internal state) after each successful,
  // now-locked submission.
  const [formKey, setFormKey] = useState(0);
  // Tracks whether we've already reacted to the current state.ok=true, so the
  // reset below runs once per successful submission — done during render
  // (React's documented pattern for "adjusting state when a value changes"),
  // not in an effect.
  const [handledOk, setHandledOk] = useState(state.ok);
  if (state.ok !== handledOk) {
    setHandledOk(state.ok);
    if (state.ok) {
      setPaymentType("CASH");
      setFormKey((k) => k + 1);
    }
  }

  return (
    <form key={formKey} action={formAction} className="flex flex-col gap-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Clinic</label>
        <Select name="clinicId" required defaultValue="">
          <option value="" disabled>
            Choose a clinic
          </option>
          {clinics.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Patient Name / Bill Number</label>
        <PatientAutocomplete name="patientRef" />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Payment Type</label>
        <div className="flex gap-3">
          <label className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-slate-300 py-3 text-lg font-semibold has-[:checked]:border-teal-600 has-[:checked]:bg-teal-50 has-[:checked]:text-teal-700">
            <input
              type="radio"
              name="paymentType"
              value="CASH"
              checked={paymentType === "CASH"}
              onChange={() => setPaymentType("CASH")}
              className="sr-only"
            />
            Cash
          </label>
          <label className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-slate-300 py-3 text-lg font-semibold has-[:checked]:border-teal-600 has-[:checked]:bg-teal-50 has-[:checked]:text-teal-700">
            <input
              type="radio"
              name="paymentType"
              value="GPAY"
              checked={paymentType === "GPAY"}
              onChange={() => setPaymentType("GPAY")}
              className="sr-only"
            />
            GPay
          </label>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Amount</label>
        <Input name="amount" type="number" inputMode="decimal" step="0.01" min="0" placeholder="0.00" required />
      </div>

      {state.error && <p className="text-sm font-medium text-red-600">{state.error}</p>}
      {state.ok && (
        <p className="text-sm font-medium text-green-700">Saved — this entry is now locked and cannot be edited.</p>
      )}

      <Button type="submit" disabled={pending} className="mt-2">
        {pending ? "Saving..." : "Submit"}
      </Button>
    </form>
  );
}
