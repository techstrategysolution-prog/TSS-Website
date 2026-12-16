import { getInquiries } from "@/lib/actions/admin-inquiries";

import { InquiryTable } from "@/components/admin/InquiryTable";
import { SectionHeading } from "@/components/ui/SectionHeading";

import type { InquiryFilters } from "@/types/admin";

export const instant = false;

export default async function AdminInquiriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters: InquiryFilters = {
    status: (params.status as InquiryFilters["status"]) ?? "all",
    search: (params.search as string) ?? "",
    page: params.page ? parseInt(params.page as string, 10) : 1,
    pageSize: params.pageSize ? parseInt(params.pageSize as string, 10) : 20,
  };

  const inquiries = await getInquiries(filters);

  return (
    <div className="mx-auto max-w-7xl">
      <SectionHeading
        eyebrow="Admin"
        title="Contact Inquiries"
        intro="Review and triage messages submitted through the contact form."
      />

      <InquiryTable initialData={inquiries} initialFilters={filters} />
    </div>
  );
}
