"use client";

import { useActionState } from "react";
import { createEmployee } from "@/actions/adminActions";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";

const initialState = { ok: false, error: undefined };

export function EmployeeForm() {
  const [state, formAction, pending] = useActionState(createEmployee, initialState);

  return (
    <form action={formAction} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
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
        <Select name="role" defaultValue="COLLECTOR">
          <option value="COLLECTOR">Collector</option>
          <option value="ADMIN">Admin</option>
        </Select>
      </div>
      <div className="flex items-end">
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Adding..." : "Add"}
        </Button>
      </div>
      {state.error && <p className="col-span-full text-sm font-medium text-red-600">{state.error}</p>}
    </form>
  );
}
