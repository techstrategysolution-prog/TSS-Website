import { createAuthClient } from "@/lib/auth/server";
import { loginSchema } from "@/lib/validation/admin";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter a valid email and password" },
      { status: 400 },
    );
  }

  const supabase = await createAuthClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error || !data.user) {
    // Generic message — do not reveal whether the email exists.
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 },
    );
  }

  // Role check: non-admins are signed straight back out.
  if (data.user.app_metadata?.role !== "admin") {
    await supabase.auth.signOut();
    return NextResponse.json(
      { error: "Admin access required" },
      { status: 403 },
    );
  }

  return NextResponse.json({ user: { email: data.user.email } });
}
