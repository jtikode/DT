"use client";

import { useActionState } from "react";
import { createDoctor } from "@/actions/adminActions";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";

const initialState = { ok: false, error: undefined };

export function DoctorForm({ clinics }: { clinics: Array<{ id: string; name: string }> }) {
  const [state, formAction, pending] = useActionState(createDoctor, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="flex-1">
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
      <div className="flex-1">
        <label className="mb-1 block text-sm font-medium text-slate-700">Doctor name</label>
        <Input name="name" placeholder="e.g. Dr. Sharma" required />
      </div>
      <Button type="submit" disabled={pending} loading={pending}>
        {pending ? "Adding..." : "Add doctor"}
      </Button>
      {state.error && <p className="text-sm font-medium text-red-600">{state.error}</p>}
    </form>
  );
}
