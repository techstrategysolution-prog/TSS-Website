import type { Metadata } from "next";

import { Placeholder } from "@/components/Placeholder";

export const metadata: Metadata = {
  title: "Book a Discovery Call",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Placeholder title="Book a Discovery Call" builtIn="Phase 3" />;
}
