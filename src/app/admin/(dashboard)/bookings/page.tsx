import { getBookings } from "@/lib/actions/admin-bookings";

import { BookingTable } from "@/components/admin/BookingTable";
import { SectionHeading } from "@/components/ui/SectionHeading";

import type { BookingFilters } from "@/types/admin";

export const instant = false;

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters: BookingFilters = {
    status: (params.status as BookingFilters["status"]) ?? "all",
    search: (params.search as string) ?? "",
    page: params.page ? parseInt(params.page as string, 10) : 1,
    pageSize: params.pageSize ? parseInt(params.pageSize as string, 10) : 20,
  };

  const bookings = await getBookings(filters);

  return (
    <div className="mx-auto max-w-7xl">
      <SectionHeading
        eyebrow="Admin"
        title="Booking Requests"
        intro="Review, approve, reschedule or reject visitor booking requests."
      />

      <BookingTable initialData={bookings} initialFilters={filters} />
    </div>
  );
}
