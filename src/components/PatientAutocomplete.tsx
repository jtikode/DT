"use client";

import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/Input";

interface PatientSuggestion {
  phone: string;
  name: string;
}

interface PatientAutocompleteProps {
  name: string;
  defaultValue?: string;
}

export function PatientAutocomplete({ name, defaultValue = "" }: PatientAutocompleteProps) {
  const [value, setValue] = useState(defaultValue);
  const [suggestions, setSuggestions] = useState<PatientSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const looksLikePhone = /^\d{2,}$/.test(value);

  useEffect(() => {
    // Only worth querying once it looks like the start of a phone number.
    // Stale suggestions are filtered out at render time below rather than
    // cleared here, so this effect only ever fetches — it never sets state
    // synchronously from its own body.
    if (!looksLikePhone) return;

    const timeout = setTimeout(async () => {
      const res = await fetch(`/api/patients/search?q=${encodeURIComponent(value)}`);
      if (!res.ok) return;
      const data: PatientSuggestion[] = await res.json();
      setSuggestions(data);
      setOpen(data.length > 0);
    }, 300);

    return () => clearTimeout(timeout);
  }, [value, looksLikePhone]);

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
    <div ref={containerRef} className="relative">
      <Input
        name={name}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onFocus={() => setOpen(suggestions.length > 0)}
        placeholder="Phone number, patient name, or bill number"
        required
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
                  setValue(s.name);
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
  );
}
