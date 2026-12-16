import type { Metadata } from "next";

import { Placeholder } from "@/components/Placeholder";

export const metadata: Metadata = {
  title: "How We Work",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Placeholder title="How We Work" builtIn="a later content phase" />;
}
