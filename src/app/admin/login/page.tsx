import { Suspense } from "react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

import { LoginForm } from "./LoginForm";

export default function AdminLoginPage() {
  return (
    <div className="bg-stone flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-h1 text-ink">Sign in to Admin</h1>
          <p className="text-slate mt-2">
            Enter your credentials to access the dashboard.
          </p>
        </div>

        <Suspense
          fallback={
            <p
              className={cn(
                buttonVariants({ size: "cta" }),
                "w-full opacity-50",
              )}
            >
              Loading…
            </p>
          }
        >
          <LoginForm />
        </Suspense>

        <p className="text-slate mt-6 text-center text-sm">
          Only administrators can access this area.
        </p>
      </div>
    </div>
  );
}
