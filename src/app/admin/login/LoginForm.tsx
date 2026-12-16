"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

/** Only allow redirects to admin paths (no open redirect). */
function safeRedirect(value: string | null): string {
  if (!value || !value.startsWith("/admin")) return "/admin";
  if (value.startsWith("//")) return "/admin";
  return value;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = safeRedirect(searchParams.get("redirect"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          typeof data.error === "string" ? data.error : "Login failed",
        );
      }

      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {error && (
        <div
          className="bg-destructive/10 border-destructive/30 text-destructive rounded-lg border p-4 text-sm"
          role="alert"
        >
          {error}
        </div>
      )}

      <div>
        <label
          htmlFor="email"
          className="text-ink mb-1.5 block text-sm font-medium"
        >
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={cn(
            "bg-paper text-ink placeholder-slate w-full rounded-lg border px-4 py-3",
            "focus:outline-ink focus:outline-2 focus:outline-offset-2",
            "disabled:opacity-50",
          )}
          disabled={loading}
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="text-ink mb-1.5 block text-sm font-medium"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={cn(
            "bg-paper text-ink placeholder-slate w-full rounded-lg border px-4 py-3",
            "focus:outline-ink focus:outline-2 focus:outline-offset-2",
            "disabled:opacity-50",
          )}
          disabled={loading}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className={cn(
          buttonVariants({ size: "cta" }),
          "w-full disabled:opacity-50",
        )}
      >
        {loading ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
