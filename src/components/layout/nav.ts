/** Primary navigation. Every target exists (stub routes until their phase). */
export const navLinks = [
  { href: "/services", label: "Services" },
  { href: "/how-we-work", label: "How We Work" },
  { href: "/packages", label: "Packages" },
  { href: "/case-studies", label: "Case Studies" },
  { href: "/contact", label: "Contact" },
] as const;

export const bookCta = {
  href: "/book",
  label: "Book a free discovery call",
} as const;
