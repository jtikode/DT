import type { ButtonHTMLAttributes } from "react";
import { clsx } from "@/lib/clsx";

type Variant = "primary" | "secondary" | "danger" | "outline";

const VARIANT_CLASSES: Record<Variant, string> = {
  primary: "bg-teal-700 text-white hover:bg-teal-800 active:bg-teal-900",
  secondary: "bg-slate-700 text-white hover:bg-slate-800 active:bg-slate-900",
  danger: "bg-red-700 text-white hover:bg-red-800 active:bg-red-900",
  outline: "bg-white text-slate-900 border-2 border-slate-300 hover:bg-slate-50",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
}

export function Button({ variant = "primary", loading = false, disabled, className, children, ...props }: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={clsx(
        "min-h-14 px-6 py-3 rounded-xl text-lg font-semibold shadow-sm transition-colors",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      <span className="inline-flex items-center justify-center gap-2">
        {loading && (
          <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        )}
        {children}
      </span>
    </button>
  );
}
