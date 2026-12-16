import { getServicesAdmin, createService } from "@/lib/actions/admin-services";
import { requireAdmin } from "@/lib/auth/server";
import { adminErrorResponse } from "@/lib/auth/route-errors";
import { serviceCreateSchema } from "@/lib/validation/admin";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  try {
    const services = await getServicesAdmin();
    return NextResponse.json({ data: services });
  } catch (err) {
    return adminErrorResponse("api/admin/services", err);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const parsed = serviceCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }

    const result = await createService(parsed.data);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (err) {
    return adminErrorResponse("api/admin/services", err);
  }
}
