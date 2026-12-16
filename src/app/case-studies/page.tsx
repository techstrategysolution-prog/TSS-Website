import type { Metadata } from "next";

import { Placeholder } from "@/components/Placeholder";

export const metadata: Metadata = {
  title: "Case Studies",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Placeholder title="Case Studies" builtIn="a later content phase" />;
}
