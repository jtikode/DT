import { getIronSession, type IronSession } from "iron-session";
import { cookies } from "next/headers";
import type { Role } from "@/generated/prisma/client";

export interface SessionData {
  userId?: string;
  role?: Role;
  name?: string;
  // Set for every role except PLATFORM_ADMIN — every query scopes to this
  // organization, server-side, never trusting a client-supplied value.
  organizationId?: string;
  // Only set for CLINIC_OWNER — narrows further to this one clinic.
  clinicId?: string;
  // Only set for DOCTOR — narrows every query that role can run to this one
  // Doctor row's own entries.
  doctorId?: string;
}

const sessionOptions = {
  password: process.env.SESSION_SECRET as string,
  cookieName: "clinic_session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax" as const,
  },
};

export async function getSession(): Promise<IronSession<SessionData>> {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, sessionOptions);
}

export { sessionOptions };
