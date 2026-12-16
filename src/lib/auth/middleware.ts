import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Supabase SSR middleware — refreshes session and protects /admin/* routes.
 * Redirects unauthenticated users to /admin/login.
 * Redirects authenticated non-admins to / (or could show 403).
 */
export async function updateSession(request: NextRequest) {
  const response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set({ name, value, ...options });
            response.cookies.set({ name, value, ...options });
          });
        },
      },
    },
  );

  // Refresh session if expired — required for SSR auth
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isAdminRoute = pathname.startsWith("/admin");

  // Protect /admin/* (except /admin/login)
  if (isAdminRoute && pathname !== "/admin/login") {
    if (!user) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Check admin role
    const role = (user.app_metadata?.role as string) ?? undefined;
    if (role !== "admin") {
      // Authenticated but not admin — redirect home (or 403)
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // If admin tries to access /admin/login, redirect to dashboard
  if (pathname === "/admin/login" && user) {
    const role = (user.app_metadata?.role as string) ?? undefined;
    if (role === "admin") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
  }

  return response;
}
