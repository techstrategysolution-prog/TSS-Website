import type { LucideIcon } from "lucide-react";
import {
  Bot,
  ChartColumn,
  FileText,
  Keyboard,
  Megaphone,
  MonitorSmartphone,
  Search,
  ShieldCheck,
  TrendingUp,
  Workflow,
} from "lucide-react";

import type { ServiceIconName } from "@/data/services";

const serviceIconMap = {
  MonitorSmartphone,
  Workflow,
  ShieldCheck,
  Bot,
  ChartColumn,
  Search,
  FileText,
  Keyboard,
  Megaphone,
  TrendingUp,
} satisfies Record<ServiceIconName, LucideIcon>;

/**
 * Catalogue icon resolver. Icons are decorative — the service name is always
 * rendered as text next to them — so they are hidden from assistive tech.
 */
export function ServiceIcon({
  name,
  className,
}: {
  name: ServiceIconName;
  className?: string;
}) {
  const Icon = serviceIconMap[name];
  return <Icon className={className} aria-hidden="true" focusable="false" />;
}
