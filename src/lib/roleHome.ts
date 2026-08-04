import type { Role } from "@/generated/prisma/client";

// Deliberately its own module with zero dependencies (no db, no
// next/navigation): middleware.ts runs on the Edge Runtime and cannot load
// Prisma's Node-only APIs, so this must stay importable there in isolation
// from permissions.ts's db-touching helpers.
export const ROLE_HOME: Record<Role, string> = {
  PLATFORM_ADMIN: "/platform/organizations",
  COLLECTOR: "/entry",
  ADMIN: "/admin/dashboard",
  CLINIC_OWNER: "/owner/dashboard",
  DOCTOR: "/doctor/dashboard",
};
