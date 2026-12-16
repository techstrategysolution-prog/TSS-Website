import { updateSession } from "@/lib/auth/middleware";
import type { NextRequest } from "next/server";

/**
 * Entry point for Next.js middleware.
 * Protects /admin/* routes and refreshes Supabase SSR session.
 */
export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, icon.svg (favicon)
     * - public folder
     * - api routes (they handle their own auth)
     */
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|public|api).*)",
  ],
};
