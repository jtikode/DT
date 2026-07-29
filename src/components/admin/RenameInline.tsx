"use client";

import { useActionState, useState } from "react";
import type { ActionResult } from "@/actions/shared";

const initialState = { ok: false, error: undefined };

interface RenameInlineProps {
  id: string;
  currentName: string;
  action: (prevState: ActionResult | null, formData: FormData) => Promise<ActionResult>;
}

export function RenameInline({ id, currentName, action }: RenameInlineProps) {
  const [editing, setEditing] = useState(false);
  const [state, formAction, pending] = useActionState(action, initialState);
  // Adjusting state during render (React's documented pattern) rather than
  // an effect: once a save succeeds, drop back to display mode.
  const [handledOk, setHandledOk] = useState(state.ok);
  if (state.ok !== handledOk) {
    setHandledOk(state.ok);
    if (state.ok) setEditing(false);
  }

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="text-sm font-semibold text-teal-700 hover:underline"
      >
        Rename
      </button>
    );
  }

  return (
    <form action={formAction} className="flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <input
        name="name"
        defaultValue={currentName}
        autoFocus
        className="min-h-9 rounded-lg border-2 border-slate-300 px-2 text-sm"
      />
      <button type="submit" disabled={pending} className="text-sm font-semibold text-teal-700 hover:underline">
        {pending ? "..." : "Save"}
      </button>
      <button
        type="button"
        onClick={() => setEditing(false)}
        className="text-sm font-semibold text-slate-500 hover:underline"
      >
        Cancel
      </button>
      {state.error && <span className="text-xs text-red-600">{state.error}</span>}
    </form>
  );
}
