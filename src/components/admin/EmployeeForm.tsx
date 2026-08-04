"use client";

import { useActionState, useState } from "react";
import { createEmployee } from "@/actions/adminActions";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";

const initialState = { ok: false, error: undefined };

interface DoctorOption {
  id: string;
  name: string;
  clinicName: string;
}

export function EmployeeForm({
  clinics,
  doctors,
}: {
  clinics: Array<{ id: string; name: string }>;
  doctors: DoctorOption[];
}) {
  const [state, formAction, pending] = useActionState(createEmployee, initialState);
  const [role, setRole] = useState("COLLECTOR");

  return (
    <form action={formAction} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">Name</label>
        <Input name="name" placeholder="e.g. Priya Deshmukh" required />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">Username</label>
        <Input name="username" placeholder="e.g. priya.d" required />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">Password</label>
        <Input name="password" type="password" placeholder="min. 6 characters" required />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">Role</label>
        <Select name="role" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="COLLECTOR">Collector</option>
          <option value="CLINIC_OWNER">Clinic Owner</option>
          <option value="DOCTOR">Doctor</option>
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
      {role === "DOCTOR" && (
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">Doctor</label>
          <Select name="doctorId" required defaultValue="">
            <option value="" disabled>
              Choose a doctor
            </option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.clinicName} — {d.name}
              </option>
            ))}
          </Select>
        </div>
      )}
      <div className="flex items-end">
        <Button type="submit" disabled={pending} loading={pending} className="w-full">
          {pending ? "Adding..." : "Add"}
        </Button>
      </div>
      {state.error && <p className="col-span-full text-sm font-medium text-red-600">{state.error}</p>}
    </form>
  );
}
