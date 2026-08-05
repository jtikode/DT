"use client";

import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/Input";

interface PatientSuggestion {
  phone: string;
  name: string;
}

export function PatientFields() {
  const [phone, setPhone] = useState("");
  const [patientName, setPatientName] = useState("");
  const [suggestions, setSuggestions] = useState<PatientSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const looksLikePhone = /^\d{2,}$/.test(phone);

  useEffect(() => {
    // Only worth querying once it looks like the start of a phone number.
    // Stale suggestions are filtered out at render time below rather than
    // cleared here, so this effect only ever fetches — it never sets state
    // synchronously from its own body.
    if (!looksLikePhone) return;

    const timeout = setTimeout(async () => {
      try {
        const res = await fetch(`/api/patients/search?q=${encodeURIComponent(phone)}`);
        if (!res.ok) return;
        const data: PatientSuggestion[] = await res.json();
        setSuggestions(data);
        setOpen(data.length > 0);
      } catch {
        // Offline or the request otherwise failed — the phone field still
        // works as plain free text, it just won't suggest a saved name.
      }
    }, 300);

    return () => clearTimeout(timeout);
  }, [phone, looksLikePhone]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div ref={containerRef} className="relative">
        <label className="mb-1 block text-sm font-medium text-slate-700">Phone Number</label>
        <Input
          name="phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          onFocus={() => setOpen(suggestions.length > 0)}
          placeholder="e.g. 9820012345"
          inputMode="tel"
          autoComplete="off"
        />
        {open && looksLikePhone && suggestions.length > 0 && (
          <ul className="absolute z-10 mt-1 w-full overflow-hidden rounded-xl border-2 border-slate-300 bg-white shadow-lg">
            {suggestions.map((s) => (
              <li key={s.phone}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between px-4 py-3 text-left text-lg hover:bg-slate-50"
                  onClick={() => {
                    setPatientName(s.name);
                    setPhone(s.phone);
                    setOpen(false);
                  }}
                >
                  <span className="font-medium text-slate-900">{s.name}</span>
                  <span className="text-slate-500">{s.phone}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Patient Name</label>
        <Input
          name="patientName"
          value={patientName}
          onChange={(e) => setPatientName(e.target.value)}
          placeholder="e.g. Anita Kulkarni"
          required
          autoComplete="off"
        />
      </div>
    </div>
  );
}
