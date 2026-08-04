"use client";

import { useActionState } from "react";
import { createClinic } from "@/actions/adminActions";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const initialState = { ok: false, error: undefined };

export function ClinicForm() {
  const [state, formAction, pending] = useActionState(createClinic, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="flex-1">
        <label className="mb-1 block text-sm font-medium text-slate-700">Clinic name</label>
        <Input name="name" placeholder="e.g. Andheri West Branch" required />
      </div>
      <Button type="submit" disabled={pending} loading={pending}>
        {pending ? "Adding..." : "Add clinic"}
      </Button>
      {state.error && <p className="text-sm font-medium text-red-600">{state.error}</p>}
    </form>
  );
}
