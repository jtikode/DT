import { NextResponse, type NextRequest } from "next/server";
import { getIronSession } from "iron-session";
import type { SessionData } from "@/lib/session";
import { ROLE_HOME } from "@/lib/roleHome";

const sessionOptions = {
  password: process.env.SESSION_SECRET as string,
  cookieName: "clinic_session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax" as const,
  },
};

const ROLE_PREFIX: Record<string, string> = {
  "/platform": "PLATFORM_ADMIN",
  "/admin": "ADMIN",
  "/owner": "CLINIC_OWNER",
  "/doctor": "DOCTOR",
  "/entry": "COLLECTOR",
  "/summary": "COLLECTOR",
  "/pending": "COLLECTOR",
  "/api/patients": "COLLECTOR",
  "/api/entries": "COLLECTOR",
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const matchedPrefix = Object.keys(ROLE_PREFIX).find((prefix) => pathname.startsWith(prefix));
  if (!matchedPrefix) {
    return NextResponse.next();
  }

  const response = NextResponse.next();
  const session = await getIronSession<SessionData>(request, response, sessionOptions);

  if (!session.userId || !session.role) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (session.role !== ROLE_PREFIX[matchedPrefix]) {
    const homeUrl = new URL(ROLE_HOME[session.role], request.url);
    return NextResponse.redirect(homeUrl);
  }

  return response;
}

export const config = {
  matcher: [
    "/platform/:path*",
    "/admin/:path*",
    "/owner/:path*",
    "/doctor/:path*",
    "/entry/:path*",
    "/summary/:path*",
    "/pending/:path*",
    "/api/patients/:path*",
    "/api/entries/:path*",
  ],
};
