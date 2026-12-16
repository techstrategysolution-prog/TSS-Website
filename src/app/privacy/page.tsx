import type { Metadata } from "next";

import { Placeholder } from "@/components/Placeholder";

export const metadata: Metadata = {
  title: "Privacy Policy",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <Placeholder title="Privacy Policy" builtIn="a later legal-content phase" />
  );
}
