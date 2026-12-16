import type { Metadata } from "next";

import { Placeholder } from "@/components/Placeholder";

export const metadata: Metadata = {
  title: "Terms of Service",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <Placeholder
      title="Terms of Service"
      builtIn="a later legal-content phase"
    />
  );
}
