"use client";

import { useRouter } from "next/navigation";

interface AppHeaderProps {
  title: string;
  name: string;
}

export function AppHeader({ title, name }: AppHeaderProps) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-700 text-sm font-bold text-white">
          M
        </span>
        <div>
          <p className="text-lg font-bold text-slate-900">
            MedPilot <span className="font-normal text-slate-400">·</span> {title}
          </p>
          <p className="text-sm text-slate-500">{name}</p>
        </div>
      </div>
      <button
        onClick={handleLogout}
        className="min-h-11 rounded-lg border-2 border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
      >
        Log out
      </button>
    </header>
  );
}
