import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { AuthError } from "@/lib/auth/server";

/**
 * Map thrown errors from admin actions to HTTP responses.
 * Auth errors keep their status (401/403); validation errors return 400;
 * anything else is logged and returned as a generic 500.
 */
export function adminErrorResponse(
  scope: string,
  error: unknown,
): NextResponse {
  if (error instanceof AuthError) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status },
    );
  }
  if (error instanceof ZodError) {
    return NextResponse.json(
      { error: error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }
  console.error(`[${scope}] error:`, error);
  return NextResponse.json({ error: "Request failed" }, { status: 500 });
}
