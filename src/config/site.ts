/**
 * Central brand and business configuration (docs/IMPLEMENTATION.md §2).
 * Every component reads contact details from here — never hardcode them.
 * Values are supplied facts from the project owner.
 */
export const siteConfig = {
  name: "TSS",
  fullName: "Tech Strategy Solution",
  contact: {
    whatsapp: "+254714965716",
    whatsappUrl: "https://wa.me/254714965716",
    email: "techstrategysolution@gmail.com",
    location: "Kitengela, Kajiado, Kenya",
  },
} as const;
