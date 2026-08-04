"use client";

import { useActionState } from "react";
import { createOrganization } from "@/actions/platformActions";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const initialState = { ok: false, error: undefined };

export function OrganizationForm() {
  const [state, formAction, pending] = useActionState(createOrganization, initialState);

  return (
    <form action={formAction} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">Company name</label>
        <Input name="organizationName" placeholder="e.g. Sunrise Clinics" required />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">Admin&apos;s name</label>
        <Input name="adminName" placeholder="e.g. Rohan Mehta" required />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">Admin username</label>
        <Input name="adminUsername" placeholder="e.g. rohan.admin" required />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">Admin password</label>
        <Input name="adminPassword" type="password" placeholder="min. 6 characters" required />
      </div>
      <div className="flex items-end">
        <Button type="submit" disabled={pending} loading={pending} className="w-full">
          {pending ? "Creating..." : "Create company"}
        </Button>
      </div>
      {state.error && <p className="col-span-full text-sm font-medium text-red-600">{state.error}</p>}
      {state.ok && (
        <p className="col-span-full text-sm font-medium text-green-700">
          Company created — send the admin login to that customer.
        </p>
      )}
    </form>
  );
}
