"use client";

import { useActionState, useState } from "react";
import { createEmployee } from "@/actions/adminActions";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";

const initialState = { ok: false, error: undefined };

export function EmployeeForm({ clinics }: { clinics: Array<{ id: string; name: string }> }) {
  const [state, formAction, pending] = useActionState(createEmployee, initialState);
  const [role, setRole] = useState("COLLECTOR");

  return (
    <form action={formAction} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">Name</label>
        <Input name="name" required />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">Username</label>
        <Input name="username" required />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">Password</label>
        <Input name="password" type="password" required />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">Role</label>
        <Select name="role" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="COLLECTOR">Collector</option>
          <option value="CLINIC_OWNER">Clinic Owner</option>
          <option value="ADMIN">Admin (super user)</option>
        </Select>
      </div>
      {role === "CLINIC_OWNER" && (
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">Clinic</label>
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
      )}
      <div className="flex items-end">
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Adding..." : "Add"}
        </Button>
      </div>
      {state.error && <p className="col-span-full text-sm font-medium text-red-600">{state.error}</p>}
    </form>
  );
}
