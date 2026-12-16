import { describe, expect, it } from "vitest";

import {
  allServices,
  contactServiceLabel,
  contactServiceOptions,
  GENERAL_INQUIRY_ID,
  GENERAL_INQUIRY_LABEL,
  getPillarByService,
  getServiceById,
  getServiceBySlug,
  isServiceId,
  servicePillars,
} from "@/data/services";

/**
 * Guards the official catalogue (tss-landing-page Part 1 §4): exactly three
 * pillars and ten services, original titles/descriptions unchanged, stable
 * ids and slugs.
 */

const EXPECTED_SERVICES: {
  slug: string;
  title: string;
  description: string;
}[] = [
  {
    slug: "web-design-development",
    title: "Web Design & Development",
    description:
      "Custom, responsive, conversion-focused websites built for speed, user experience (UX), and search engine optimization (SEO).",
  },
  {
    slug: "tech-stack-optimization-automation",
    title: "Tech Stack Optimization & Automation",
    description:
      "We audit your current software tools and integrate modern workflows to save time and reduce overhead.",
  },
  {
    slug: "cybersecurity-data-management",
    title: "Basic Cybersecurity & Data Management",
    description:
      "We make sure your websites and databases are secure, backed up, and compliant.",
  },
  {
    slug: "ai-business-automation",
    title: "AI & Business Automation",
    description:
      "We help businesses leverage artificial intelligence and intelligent automation to streamline workflows, improve productivity, reduce operational costs and deliver better customer experiences.",
  },
  {
    slug: "data-analysis",
    title: "Data Analysis",
    description:
      "We turn raw business metrics, customer behavior, and sales numbers into actionable visual reports and profit-maximizing insights.",
  },
  {
    slug: "market-competitor-research",
    title: "Market & Competitor Research",
    description:
      "Deep-dive industry analysis that uncovers market gaps, pricing strategies, and customer pain points before you launch new initiatives.",
  },
  {
    slug: "proposal-grant-writing",
    title: "Proposal & Grant Writing",
    description:
      "Persuasive, data-backed business proposals, investor pitches, and tender documents that help you secure funding and partnerships.",
  },
  {
    slug: "transcription-data-entry",
    title: "Transcription & Data Entry",
    description:
      "High-accuracy digitization, database organization, and audio/video transcription that keep your business records clean and searchable.",
  },
  {
    slug: "marketing-strategies",
    title: "Marketing Strategies",
    description:
      "Multi-channel digital marketing plans (SEO, content, social media, and paid ads) tailored to capture your target demographics.",
  },
  {
    slug: "business-growth-techniques",
    title: "Business Growth Techniques",
    description:
      "Strategic consulting on pricing models, customer retention, sales funnels, and operational scaling.",
  },
];

describe("service catalogue shape", () => {
  it("has exactly three pillars", () => {
    expect(servicePillars).toHaveLength(3);
  });

  it("has exactly ten services", () => {
    expect(allServices).toHaveLength(10);
  });

  it("matches the approved slugs, titles and descriptions verbatim", () => {
    const actual = allServices.map(({ slug, title, description }) => ({
      slug,
      title,
      description,
    }));
    expect(actual).toEqual(EXPECTED_SERVICES);
  });

  it("uses unique, valid-uuid ids and unique slugs", () => {
    const ids = allServices.map((service) => service.id);
    const slugs = allServices.map((service) => service.slug);
    expect(new Set(ids).size).toBe(10);
    expect(new Set(slugs).size).toBe(10);
    for (const id of ids) {
      expect(id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
      );
    }
  });

  it("keeps every service's pillarId consistent with its group", () => {
    for (const pillar of servicePillars) {
      for (const service of pillar.services) {
        expect(service.pillarId).toBe(pillar.id);
        expect(getPillarByService(service).id).toBe(pillar.id);
      }
    }
  });

  it("puts AI & Business Automation under Technology & Digital Infrastructure", () => {
    const ai = getServiceBySlug("ai-business-automation");
    expect(ai).toBeDefined();
    expect(ai?.pillarId).toBe("technology-digital-infrastructure");
    // Approved addition ships with its eight approved offerings.
    expect(ai?.offerings).toHaveLength(8);
  });

  it("splits services 4 / 4 / 2 across the pillars", () => {
    expect(servicePillars.map((pillar) => pillar.services.length)).toEqual([
      4, 4, 2,
    ]);
  });
});

describe("service lookups", () => {
  it("resolves by slug and by id", () => {
    const service = getServiceBySlug("data-analysis");
    expect(service).toBeDefined();
    expect(getServiceById(service!.id)?.slug).toBe("data-analysis");
    expect(getServiceBySlug("does-not-exist")).toBeUndefined();
  });

  it("isServiceId only accepts catalogue ids", () => {
    expect(isServiceId(allServices[0]!.id)).toBe(true);
    expect(isServiceId("00000000-0000-4000-8000-000000000001")).toBe(false);
    expect(isServiceId("web-design-development")).toBe(false);
  });
});

describe("contact service options", () => {
  it("offers the ten services plus General inquiry", () => {
    const options = contactServiceOptions();
    expect(options).toHaveLength(11);
    expect(options.at(-1)).toEqual({
      id: GENERAL_INQUIRY_ID,
      label: GENERAL_INQUIRY_LABEL,
    });
  });

  it("maps submitted ids to canonical labels", () => {
    expect(contactServiceLabel(GENERAL_INQUIRY_ID)).toBe(GENERAL_INQUIRY_LABEL);
    expect(contactServiceLabel(allServices[3]!.id)).toBe(
      "AI & Business Automation",
    );
    // Unknown ids fall back to the safe generic label (schema blocks them first).
    expect(contactServiceLabel("nope")).toBe(GENERAL_INQUIRY_LABEL);
  });
});
