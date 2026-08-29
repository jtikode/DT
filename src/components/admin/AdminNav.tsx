"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "@/lib/clsx";

const LINKS = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/entries", label: "Entries" },
  { href: "/admin/pending", label: "Pending Payments" },
  { href: "/admin/patients", label: "Patients" },
  { href: "/admin/clinics", label: "Clinics" },
  { href: "/admin/doctors", label: "Doctors" },
  { href: "/admin/employees", label: "Employees" },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white px-4 sm:px-6">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={clsx(
            "whitespace-nowrap border-b-2 px-3 py-3 text-sm font-semibold",
            pathname.startsWith(link.href)
              ? "border-teal-700 text-teal-700"
              : "border-transparent text-slate-500 hover:text-slate-800",
          )}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
