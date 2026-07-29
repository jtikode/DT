import type { TextareaHTMLAttributes } from "react";
import { clsx } from "@/lib/clsx";

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={clsx(
        "w-full rounded-xl border-2 border-slate-300 px-4 py-3 text-lg",
        "placeholder:text-slate-500",
        "focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-200",
        className,
      )}
      {...props}
    />
  );
}
