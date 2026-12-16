import { Section } from "@/components/ui/Section";

/**
 * Honest holding page for routes whose real content is built in a later
 * phase (docs/IMPLEMENTATION.md copy rules: clearly marked placeholders,
 * no invented content). Pages using this are noindex.
 */
export function Placeholder({
  title,
  builtIn,
}: {
  title: string;
  builtIn: string;
}) {
  return (
    <Section>
      <p className="text-teal-text text-sm font-semibold tracking-widest uppercase">
        [PLACEHOLDER]
      </p>
      <h1 className="text-h1 mt-2">{title}</h1>
      <p className="text-body text-slate mt-4 max-w-xl">
        This page is under construction. It will be replaced with real content
        in {builtIn}. Nothing on this page is final.
      </p>
    </Section>
  );
}
