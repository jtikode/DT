"use client";

import { useState } from "react";
import { clsx } from "@/lib/clsx";
import { PROCEDURE_TAGS } from "@/lib/validators";

interface ProcedureTagsProps {
  name: string;
  defaultValue?: string[];
}

export function ProcedureTags({ name, defaultValue = [] }: ProcedureTagsProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set(defaultValue));

  function toggle(tag: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) next.delete(tag);
      else next.add(tag);
      return next;
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      {PROCEDURE_TAGS.map((tag) => (
        <button
          key={tag}
          type="button"
          onClick={() => toggle(tag)}
          className={clsx(
            "rounded-full border-2 px-4 py-2 text-sm font-semibold transition-colors",
            selected.has(tag)
              ? "border-teal-600 bg-teal-600 text-white"
              : "border-slate-300 bg-white text-slate-700 hover:border-slate-400",
          )}
        >
          {tag}
        </button>
      ))}
      {Array.from(selected).map((tag) => (
        <input key={tag} type="hidden" name={name} value={tag} />
      ))}
    </div>
  );
}
