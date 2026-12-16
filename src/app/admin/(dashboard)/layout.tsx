import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthError, createAuthClient, requireAdmin } from "@/lib/auth/server";
import { siteConfig } from "@/config/site";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

// The admin area is session-gated and always renders per request.
export const instant = false;

const NAV_ITEMS = [
  { href: "/admin/bookings", label: "Bookings" },
  { href: "/admin/inquiries", label: "Inquiries" },
  { href: "/admin/services", label: "Services" },
] as const;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Middleware already guards /admin/*; this is the defense-in-depth check.
  let adminUser;
  try {
    adminUser = await requireAdmin();
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/admin/login");
    }
    throw error;
  }

  const supabase = await createAuthClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="bg-stone flex min-h-screen">
      {/* Sidebar */}
      <aside className="bg-ink text-paper hidden w-64 flex-col lg:flex">
        <div className="border-b border-white/10 p-6">
          <Link href="/admin" className="text-xl font-semibold tracking-tight">
            TSS Admin
          </Link>
          <p className="mt-1 text-xs text-white/50">{siteConfig.fullName}</p>
        </div>

        <nav className="flex-1 space-y-1 p-4" aria-label="Admin">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-paper flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/80 transition-colors hover:bg-white/10"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4">
          <form action={signOutAction} className="w-full">
            <button
              type="submit"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "hover:text-paper w-full justify-start text-white/80",
              )}
            >
              Sign out
            </button>
          </form>
          <p className="mt-3 text-xs text-white/40">
            Signed in as{" "}
            <span className="font-mono">{user?.email ?? adminUser.email}</span>
          </p>
        </div>
      </aside>

      {/* Mobile header */}
      <header className="bg-ink border-b border-white/10 px-4 py-3 lg:hidden">
        <div className="flex items-center justify-between">
          <Link href="/admin" className="text-lg font-semibold">
            TSS Admin
          </Link>
          <form action={signOutAction}>
            <button
              type="submit"
              className="hover:text-paper text-sm text-white/80"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-auto p-6 lg:p-10">{children}</main>
    </div>
  );
}

// Server Action for sign out (used in the admin layout)
async function signOutAction() {
  "use server";
  const supabase = await createAuthClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
