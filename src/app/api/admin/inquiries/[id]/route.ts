import { updateInquiryStatus } from "@/lib/actions/admin-inquiries";
import { requireAdmin } from "@/lib/auth/server";
import { adminErrorResponse } from "@/lib/auth/route-errors";
import { inquiryUpdateSchema } from "@/lib/validation/admin";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin();
    const { id } = await params;

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const parsed = inquiryUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }

    const result = await updateInquiryStatus(id, parsed.data.status);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return adminErrorResponse("api/admin/inquiries/[id]", err);
  }
}
