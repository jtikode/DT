"use client";

import { useActionState, useState } from "react";
import { createPaymentEntry } from "@/actions/entryActions";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { PatientFields } from "@/components/PatientFields";
import { ProcedureTags } from "@/components/ProcedureTags";

const initialState = { ok: false, error: undefined };

interface ClinicEntryFormProps {
  clinics: Array<{ id: string; name: string }>;
  doctors: Array<{ id: string; name: string; clinicId: string }>;
}

export function ClinicEntryForm({ clinics, doctors }: ClinicEntryFormProps) {
  const [state, formAction, pending] = useActionState(createPaymentEntry, initialState);
  const [paymentType, setPaymentType] = useState<"CASH" | "GPAY">("CASH");
  const [clinicId, setClinicId] = useState("");
  // Bumping this key remounts the whole form (clearing every field, incl.
  // PatientFields/ProcedureTags own internal state) after each successful,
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
      setClinicId("");
      setFormKey((k) => k + 1);
    }
  }

  const doctorsForClinic = doctors.filter((d) => d.clinicId === clinicId);

  return (
    <form key={formKey} action={formAction} className="flex flex-col gap-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Clinic</label>
        <Select name="clinicId" required value={clinicId} onChange={(e) => setClinicId(e.target.value)}>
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
        <label className="mb-1 block text-sm font-medium text-slate-700">Doctor</label>
        <Select name="doctorId" required defaultValue="" disabled={!clinicId}>
          <option value="" disabled>
            {clinicId ? "Choose a doctor" : "Choose a clinic first"}
          </option>
          {doctorsForClinic.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </Select>
        {clinicId && doctorsForClinic.length === 0 && (
          <p className="mt-1 text-sm text-red-600">No doctors set up for this clinic yet — ask admin to add one.</p>
        )}
      </div>

      <PatientFields />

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
        <label className="mb-1 block text-sm font-medium text-slate-700">Procedure</label>
        <ProcedureTags name="procedures" />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Amount</label>
        <Input name="amount" type="number" inputMode="decimal" step="0.01" placeholder="e.g. 500" required />
        <p className="mt-1 text-xs text-slate-500">
          Made a mistake on a previous entry? Enter a negative amount here (e.g. -300) to cancel it out — it will
          show in red to the admin and clinic owner.
        </p>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Remark (optional)</label>
        <Textarea name="remark" rows={2} placeholder="e.g. Follow-up visit next week" />
      </div>

      {state.error && <p className="text-sm font-medium text-red-600">{state.error}</p>}
      {state.ok && (
        <p className="text-sm font-medium text-green-700">Saved — this entry is now locked and cannot be edited.</p>
      )}

      <Button type="submit" disabled={pending} loading={pending} className="mt-2">
        {pending ? "Saving..." : "Submit"}
      </Button>
    </form>
  );
}
