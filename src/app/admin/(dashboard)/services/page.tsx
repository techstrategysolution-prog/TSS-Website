import { getServicesAdmin } from "@/lib/actions/admin-services";

import { ServiceTable } from "@/components/admin/ServiceTable";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const instant = false;

export default async function AdminServicesPage() {
  const services = await getServicesAdmin();

  return (
    <div className="mx-auto max-w-7xl">
      <SectionHeading
        eyebrow="Admin"
        title="Service Catalogue"
        intro="Manage the service catalogue rows used by booking and inquiry records. Rows referenced by bookings are unpublished, not deleted."
      />

      <ServiceTable initialData={services} />
    </div>
  );
}
