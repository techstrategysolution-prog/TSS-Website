/**
 * The official TSS service catalogue — the single source of truth for the
 * homepage services section, /services, service detail pages, and the
 * booking/contact service pickers.
 *
 * Source: tss-landing-page, Part 1 §4 (Core Services) — three pillars and
 * ten services, including the approved AI & Business Automation addition.
 * Service titles and descriptions are the approved originals; do not reword
 * them here. The `id` values are stable UUIDs and double as the foreign key
 * targets in the `services` table (seeded by migration
 * 20261216150000_seed_services_catalogue.sql).
 */

export type ServiceIconName =
  | "MonitorSmartphone"
  | "Workflow"
  | "ShieldCheck"
  | "Bot"
  | "ChartColumn"
  | "Search"
  | "FileText"
  | "Keyboard"
  | "Megaphone"
  | "TrendingUp";

export type Service = {
  /** Stable identifier — a UUID, also stored as booking_requests.service_id. */
  id: string;
  /** URL slug, e.g. /services/web-design-development */
  slug: string;
  title: string;
  description: string;
  icon: ServiceIconName;
  pillarId: string;
  /** Approved extra copy, rendered only on the detail page (AI service). */
  offerings?: string[];
};

export type ServicePillar = {
  id: string;
  title: string;
  description: string;
  services: Service[];
};

/** Contact-form option for people who don't need a specific service. */
export const GENERAL_INQUIRY_ID = "general-inquiry";
export const GENERAL_INQUIRY_LABEL = "General inquiry";

export const servicePillars: ServicePillar[] = [
  {
    id: "technology-digital-infrastructure",
    title: "Technology & Digital Infrastructure",
    description:
      "The websites, systems and automation your business runs on — built, connected and kept secure.",
    services: [
      {
        id: "1a7c4e02-5b31-4d6a-8e9f-2c4b6d8a0f11",
        slug: "web-design-development",
        title: "Web Design & Development",
        description:
          "Custom, responsive, conversion-focused websites built for speed, user experience (UX), and search engine optimization (SEO).",
        icon: "MonitorSmartphone",
        pillarId: "technology-digital-infrastructure",
      },
      {
        id: "2b8d5f13-6c42-4e7b-9f0a-3d5c7e9b1a22",
        slug: "tech-stack-optimization-automation",
        title: "Tech Stack Optimization & Automation",
        description:
          "We audit your current software tools and integrate modern workflows to save time and reduce overhead.",
        icon: "Workflow",
        pillarId: "technology-digital-infrastructure",
      },
      {
        id: "3c9e6a24-7d53-4f8c-a01b-4e6d8f0c2b33",
        slug: "cybersecurity-data-management",
        title: "Basic Cybersecurity & Data Management",
        description:
          "We make sure your websites and databases are secure, backed up, and compliant.",
        icon: "ShieldCheck",
        pillarId: "technology-digital-infrastructure",
      },
      {
        id: "4d0f7b35-8e64-4a9d-b12c-5f7e9a1d3c44",
        slug: "ai-business-automation",
        title: "AI & Business Automation",
        description:
          "We help businesses leverage artificial intelligence and intelligent automation to streamline workflows, improve productivity, reduce operational costs and deliver better customer experiences.",
        icon: "Bot",
        pillarId: "technology-digital-infrastructure",
        offerings: [
          "AI-powered business assistants and chatbots.",
          "WhatsApp Business automation.",
          "Automated customer support and lead qualification.",
          "Business workflow automation.",
          "AI integration into existing business systems.",
          "Document processing and data automation.",
          "AI-powered reporting and business insights.",
          "Custom AI solutions and integrations.",
        ],
      },
    ],
  },
  {
    id: "research-intelligence-documentation",
    title: "Research, Intelligence & Documentation",
    description:
      "Research, analysis and documentation that show you what is happening in your market and what to do about it.",
    services: [
      {
        id: "5e1a8c46-9f75-4bae-823d-6a8f0b2e4d55",
        slug: "data-analysis",
        title: "Data Analysis",
        description:
          "We turn raw business metrics, customer behavior, and sales numbers into actionable visual reports and profit-maximizing insights.",
        icon: "ChartColumn",
        pillarId: "research-intelligence-documentation",
      },
      {
        id: "6f2b9d57-a086-4cbf-934e-7b9a0c3f5e66",
        slug: "market-competitor-research",
        title: "Market & Competitor Research",
        description:
          "Deep-dive industry analysis that uncovers market gaps, pricing strategies, and customer pain points before you launch new initiatives.",
        icon: "Search",
        pillarId: "research-intelligence-documentation",
      },
      {
        id: "703cae68-b197-4dc0-a45f-8cab1d4a6f77",
        slug: "proposal-grant-writing",
        title: "Proposal & Grant Writing",
        description:
          "Persuasive, data-backed business proposals, investor pitches, and tender documents that help you secure funding and partnerships.",
        icon: "FileText",
        pillarId: "research-intelligence-documentation",
      },
      {
        id: "814dbf79-c2a8-4ed1-b56a-9dbc2e5b7a88",
        slug: "transcription-data-entry",
        title: "Transcription & Data Entry",
        description:
          "High-accuracy digitization, database organization, and audio/video transcription that keep your business records clean and searchable.",
        icon: "Keyboard",
        pillarId: "research-intelligence-documentation",
      },
    ],
  },
  {
    id: "growth-commercial-strategy",
    title: "Growth & Commercial Strategy",
    description:
      "Strategy for pricing, marketing and growing the business you already have.",
    services: [
      {
        id: "925ec08a-d3b9-4fe2-867b-aecd3f6c8b99",
        slug: "marketing-strategies",
        title: "Marketing Strategies",
        description:
          "Multi-channel digital marketing plans (SEO, content, social media, and paid ads) tailored to capture your target demographics.",
        icon: "Megaphone",
        pillarId: "growth-commercial-strategy",
      },
      {
        id: "a36fd19b-e4ca-40f3-978c-bfde4a7d9caa",
        slug: "business-growth-techniques",
        title: "Business Growth Techniques",
        description:
          "Strategic consulting on pricing models, customer retention, sales funnels, and operational scaling.",
        icon: "TrendingUp",
        pillarId: "growth-commercial-strategy",
      },
    ],
  },
];

/** All ten services in pillar order. */
export const allServices: Service[] = servicePillars.flatMap(
  (pillar) => pillar.services,
);

export function getServiceBySlug(slug: string): Service | undefined {
  return allServices.find((service) => service.slug === slug);
}

export function getServiceById(id: string): Service | undefined {
  return allServices.find((service) => service.id === id);
}

export function isServiceId(id: string): boolean {
  return allServices.some((service) => service.id === id);
}

export function getPillarByService(service: Service): ServicePillar {
  const pillar = servicePillars.find((p) => p.id === service.pillarId);
  // Every service declares a pillarId that exists in servicePillars.
  if (!pillar) {
    throw new Error(`Service "${service.slug}" has an unknown pillarId`);
  }
  return pillar;
}

/**
 * The contact form's service-of-interest options: the ten catalogue
 * services plus the free-text "General inquiry" choice.
 */
export function contactServiceOptions(): { id: string; label: string }[] {
  return [
    ...allServices.map((service) => ({
      id: service.id,
      label: service.title,
    })),
    { id: GENERAL_INQUIRY_ID, label: GENERAL_INQUIRY_LABEL },
  ];
}

/** Canonical display name for a submitted contact-form service value. */
export function contactServiceLabel(id: string): string {
  if (id === GENERAL_INQUIRY_ID) return GENERAL_INQUIRY_LABEL;
  return getServiceById(id)?.title ?? GENERAL_INQUIRY_LABEL;
}
