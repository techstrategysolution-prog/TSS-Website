import type { Metadata } from "next";

import { Placeholder } from "@/components/Placeholder";

export const metadata: Metadata = {
  title: "Contact",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Placeholder title="Contact" builtIn="Phase 3" />;
}
