"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { paymentEntrySchema } from "@/lib/validators";
import { queueEntry } from "@/lib/offlineQueue";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { PatientFields } from "@/components/PatientFields";
import { ProcedureTags } from "@/components/ProcedureTags";

interface ClinicEntryFormProps {
  clinics: Array<{ id: string; name: string }>;
  doctors: Array<{ id: string; name: string; clinicId: string }>;
}

type Status = { kind: "idle" } | { kind: "saved" } | { kind: "offline" } | { kind: "error"; message: string };

export function ClinicEntryForm({ clinics, doctors }: ClinicEntryFormProps) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [submitting, setSubmitting] = useState(false);
  const [paymentType, setPaymentType] = useState<"CASH" | "GPAY" | "CREDIT">("CASH");
  const [clinicId, setClinicId] = useState("");
  // Bumping this key remounts the whole form (clearing every field, incl.
  // PatientFields/ProcedureTags own internal state) after each successful,
  // now-locked submission.
  const [formKey, setFormKey] = useState(0);

  const doctorsForClinic = doctors.filter((d) => d.clinicId === clinicId);

  function resetForm() {
    setPaymentType("CASH");
    setClinicId("");
    setFormKey((k) => k + 1);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const parsed = paymentEntrySchema.safeParse({
      clinicId: formData.get("clinicId"),
      doctorId: formData.get("doctorId"),
      patientName: formData.get("patientName"),
      phone: formData.get("phone") || undefined,
      paymentType: formData.get("paymentType"),
      procedures: formData.getAll("procedures"),
      amount: formData.get("amount"),
      remark: formData.get("remark") || undefined,
    });

    if (!parsed.success) {
      setStatus({ kind: "error", message: parsed.error.issues[0]?.message ?? "Please check the details." });
      return;
    }

    // Offline entirely — skip the network round-trip and queue immediately.
    if (!navigator.onLine) {
      queueEntry(parsed.data);
      setStatus({ kind: "offline" });
      resetForm();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/entries/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json().catch(() => null);

      if (res.ok && data?.ok) {
        setStatus({ kind: "saved" });
        resetForm();
        // Server Actions auto-refresh the RSC tree on success; a plain
        // fetch() doesn't, so "Recent Entries" would otherwise stay stale
        // until the next full navigation.
        router.refresh();
      } else {
        setStatus({ kind: "error", message: data?.error ?? "Something went wrong. Please try again." });
      }
    } catch {
      // navigator.onLine said we had a connection but the request still
      // failed (flaky wifi dropping mid-request) — don't lose the entry,
      // queue it the same way a fully-offline submit would be.
      queueEntry(parsed.data);
      setStatus({ kind: "offline" });
      resetForm();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form key={formKey} onSubmit={handleSubmit} className="flex flex-col gap-4">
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
          <label className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-slate-300 py-3 text-lg font-semibold has-[:checked]:border-amber-600 has-[:checked]:bg-amber-50 has-[:checked]:text-amber-700">
            <input
              type="radio"
              name="paymentType"
              value="CREDIT"
              checked={paymentType === "CREDIT"}
              onChange={() => setPaymentType("CREDIT")}
              className="sr-only"
            />
            Credit
          </label>
        </div>
        {paymentType === "CREDIT" && (
          <p className="mt-1 text-xs text-amber-700">
            Insurance/credit visit — nothing collected yet. This will show under Pending Payments until an admin
            marks it received.
          </p>
        )}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Procedure</label>
        <ProcedureTags name="procedures" />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Amount</label>
        <Input name="amount" type="number" inputMode="decimal" step="0.01" placeholder="e.g. 500" required />
        <p className="mt-1 text-xs text-slate-500">
          Known patient seen free of charge? Enter 0 to still record the visit.
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Made a mistake on a previous entry? Enter a negative amount here (e.g. -300) to cancel it out — it will
          show in red to the admin and clinic owner.
        </p>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Remark (optional)</label>
        <Textarea name="remark" rows={2} placeholder="e.g. Follow-up visit next week" />
      </div>

      {status.kind === "error" && <p className="text-sm font-medium text-red-600">{status.message}</p>}
      {status.kind === "saved" && (
        <p className="text-sm font-medium text-green-700">Saved — this entry is now locked and cannot be edited.</p>
      )}
      {status.kind === "offline" && (
        <p className="text-sm font-medium text-amber-700">
          Saved on this device — you&apos;re offline, so it will sync automatically once you&apos;re back online.
        </p>
      )}

      <Button type="submit" disabled={submitting} loading={submitting} className="mt-2">
        {submitting ? "Saving..." : "Submit"}
      </Button>
    </form>
  );
}
