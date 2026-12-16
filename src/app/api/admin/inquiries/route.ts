import { getInquiries } from "@/lib/actions/admin-inquiries";
import { adminErrorResponse } from "@/lib/auth/route-errors";
import { inquiryFiltersSchema } from "@/lib/validation/admin";
import { connection, NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  // Admin data is per-request only — never prerendered.
  await connection();
  try {
    const { searchParams } = new URL(request.url);
    const filters = inquiryFiltersSchema.parse({
      status: searchParams.get("status") ?? undefined,
      search: searchParams.get("search") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      pageSize: searchParams.get("pageSize") ?? undefined,
    });

    const result = await getInquiries(filters);
    return NextResponse.json(result);
  } catch (err) {
    return adminErrorResponse("api/admin/inquiries", err);
  }
}
