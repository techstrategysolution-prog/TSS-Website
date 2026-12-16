import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Logo } from "@/components/Logo";
import { Accordion } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/Card";
import { FadeIn } from "@/components/ui/FadeIn";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Styleguide",
  robots: { index: false, follow: false },
};

const colors = [
  { name: "Ink", hex: "#082B52", use: "Text, dark sections (logo navy)" },
  { name: "Paper", hex: "#F7F5F0", use: "Page background" },
  { name: "Stone", hex: "#E7E3DA", use: "Alternating sections, borders" },
  {
    name: "Slate",
    hex: "#3A4656",
    use: "Muted text on light only (1.48:1 on Ink — never)",
  },
  {
    name: "Amber",
    hex: "#F2A23A",
    use: "Booking button fill only — never text (1.93:1 on Paper)",
  },
  {
    name: "Teal",
    hex: "#1F8A70",
    use: "Icons, large accents (3.91:1 on Paper)",
  },
  {
    name: "Teal Text",
    hex: "#166B57",
    use: "Small text/eyebrows on light (5.89:1)",
  },
] as const;

/**
 * Full contrast matrix, computed with the WCAG relative-luminance formula
 * (Ink = owner's logo navy #082B52). FAIL rows document pairs that are
 * forbidden by the design rules, not pairs in use.
 */
const contrastPairs = [
  { label: "Ink text on Paper", ratio: "13.04:1", pass: "PASS" },
  { label: "Ink text on Stone", ratio: "11.10:1", pass: "PASS" },
  { label: "Slate text on Paper", ratio: "8.80:1", pass: "PASS" },
  { label: "Slate text on Stone", ratio: "7.49:1", pass: "PASS" },
  { label: "Ink label on Amber button", ratio: "6.77:1", pass: "PASS" },
  { label: "Amber accent on Ink", ratio: "6.77:1", pass: "PASS" },
  { label: "Paper text on Ink", ratio: "13.04:1", pass: "PASS" },
  { label: "Stone text on Ink", ratio: "11.10:1", pass: "PASS" },
  { label: "Teal-text on Paper", ratio: "5.89:1", pass: "PASS" },
  { label: "Teal-text on Stone", ratio: "5.01:1", pass: "PASS" },
  {
    label: "Teal icon on Paper (large/graphic only)",
    ratio: "3.91:1",
    pass: "PASS",
  },
  { label: "Amber text on Paper — forbidden", ratio: "1.93:1", pass: "FAIL" },
  { label: "Slate text on Ink — forbidden", ratio: "1.48:1", pass: "FAIL" },
] as const;

const faqs = [
  {
    question: "Is this accordion keyboard accessible?",
    answer:
      "Yes — it uses native details/summary elements, so Tab, Enter and Space all work with no JavaScript.",
  },
  {
    question: "When is real FAQ content added?",
    answer:
      "In the content phase, sourced from the plan document. These are sample items only.",
  },
];

export default function StyleguidePage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <div className="space-y-0">
      <Section>
        <SectionHeading
          eyebrow="Development only"
          title="TSS Styleguide"
          intro="Every component and token in one place. This route returns 404 in production builds and is excluded from search engines."
        />
        <div className="mt-8 flex flex-wrap items-center gap-6">
          <Logo />
          <Logo href={null} />
        </div>
      </Section>

      <Section variant="stone">
        <SectionHeading
          title="Colour tokens"
          intro="Contrast ratios verified against the palette."
        />
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {colors.map((color) => (
            <div
              key={color.name}
              className="border-stone bg-paper rounded-lg border p-4"
            >
              <div
                className="mb-3 h-12 rounded border border-black/10"
                style={{ backgroundColor: color.hex }}
              />
              <p className="text-sm font-semibold">
                {color.name}{" "}
                <span className="text-slate font-normal">{color.hex}</span>
              </p>
              <p className="text-slate mt-1 text-xs">{color.use}</p>
            </div>
          ))}
        </div>

        <h3 className="mt-10 text-lg font-semibold">
          Verified contrast matrix (WCAG 2.1)
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[36rem] border-collapse text-sm">
            <thead>
              <tr className="border-slate/30 border-b text-left">
                <th className="py-2 pr-4 font-semibold">Pair</th>
                <th className="py-2 pr-4 font-semibold">Ratio</th>
                <th className="py-2 font-semibold">Verdict</th>
              </tr>
            </thead>
            <tbody>
              {contrastPairs.map((pair) => (
                <tr key={pair.label} className="border-slate/20 border-b">
                  <td className="py-2 pr-4">{pair.label}</td>
                  <td className="py-2 pr-4 font-mono">{pair.ratio}</td>
                  <td
                    className={
                      pair.pass === "PASS"
                        ? "text-teal-text py-2 font-semibold"
                        : "text-destructive py-2 font-semibold"
                    }
                  >
                    {pair.pass}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section>
        <SectionHeading title="Typography" />
        <div className="mt-6 space-y-4">
          <h1 className="text-h1">H1 — Know your market</h1>
          <h2 className="text-h2">H2 — then build for it</h2>
          <p className="text-body">
            Body copy at 17–18px with 1.6 line height, Fraunces 600 for
            headings, Inter 400/600 for everything else.
          </p>
          <p className="text-body font-semibold">
            Inter 600 — emphasised body text.
          </p>
        </div>
      </Section>

      <Section variant="dark">
        <SectionHeading
          title="Buttons"
          intro="Primary uses Amber with Ink labels (6.77:1). Focus rings flip to Paper on dark sections."
        />
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Button size="cta">Book a free discovery call</Button>
          <Button size="cta" variant="secondary">
            Secondary
          </Button>
          <Button size="cta" variant="ghost">
            Ghost
          </Button>
          <Button size="cta" variant="outline">
            Outline
          </Button>
          <Button size="cta" disabled>
            Disabled
          </Button>
        </div>
      </Section>

      <Section>
        <SectionHeading title="Badges and cards" />
        <div className="mt-6 flex flex-wrap gap-3">
          <Badge>Neutral</Badge>
          <Badge variant="sample">Sample project</Badge>
          <Badge variant="teal">Teal</Badge>
        </div>
        <Card className="mt-6 max-w-md">
          <h3 className="text-lg font-semibold">Card title</h3>
          <p className="text-body text-slate mt-2">
            Cards use a 1px Stone border, 8px radius and a minimal shadow — no
            heavy shadows.
          </p>
        </Card>
      </Section>

      <Section variant="stone">
        <SectionHeading title="Accordion" />
        <Accordion items={faqs} className="mt-6 max-w-2xl" />
      </Section>

      <Section>
        <SectionHeading
          title="Motion"
          intro="FadeIn respects prefers-reduced-motion — content appears instantly when it is set."
        />
        <FadeIn className="mt-6">
          <Card className="max-w-md">
            <p className="text-body">
              This card faded in on scroll (unless reduced motion is on).
            </p>
          </Card>
        </FadeIn>
      </Section>
    </div>
  );
}
