import type { Metadata } from "next";

import { Placeholder } from "@/components/Placeholder";

export const metadata: Metadata = {
  title: "Services",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Placeholder title="Services" builtIn="a later content phase" />;
}
