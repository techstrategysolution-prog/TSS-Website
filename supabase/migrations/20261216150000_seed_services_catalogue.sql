-- Official TSS service catalogue seed (tss-landing-page Part 1 §4).
-- Owner-approved: replaces the three [PLACEHOLDER] rows with the ten
-- official services. No schema change — these UUIDs are the stable ids in
-- src/data/services.ts and the foreign-key targets for booking_requests.
-- Idempotent: placeholder delete is repeatable, inserts skip existing ids.

delete from public.services
where slug in ('placeholder-1', 'placeholder-2', 'placeholder-3');

insert into public.services (id, slug, name, summary, sort_order, is_published)
values
  (
    '1a7c4e02-5b31-4d6a-8e9f-2c4b6d8a0f11',
    'web-design-development',
    'Web Design & Development',
    'Custom, responsive, conversion-focused websites built for speed, user experience (UX), and search engine optimization (SEO).',
    1,
    true
  ),
  (
    '2b8d5f13-6c42-4e7b-9f0a-3d5c7e9b1a22',
    'tech-stack-optimization-automation',
    'Tech Stack Optimization & Automation',
    'We audit your current software tools and integrate modern workflows to save time and reduce overhead.',
    2,
    true
  ),
  (
    '3c9e6a24-7d53-4f8c-a01b-4e6d8f0c2b33',
    'cybersecurity-data-management',
    'Basic Cybersecurity & Data Management',
    'We make sure your websites and databases are secure, backed up, and compliant.',
    3,
    true
  ),
  (
    '4d0f7b35-8e64-4a9d-b12c-5f7e9a1d3c44',
    'ai-business-automation',
    'AI & Business Automation',
    'We help businesses leverage artificial intelligence and intelligent automation to streamline workflows, improve productivity, reduce operational costs and deliver better customer experiences.',
    4,
    true
  ),
  (
    '5e1a8c46-9f75-4bae-823d-6a8f0b2e4d55',
    'data-analysis',
    'Data Analysis',
    'We turn raw business metrics, customer behavior, and sales numbers into actionable visual reports and profit-maximizing insights.',
    5,
    true
  ),
  (
    '6f2b9d57-a086-4cbf-934e-7b9a0c3f5e66',
    'market-competitor-research',
    'Market & Competitor Research',
    'Deep-dive industry analysis that uncovers market gaps, pricing strategies, and customer pain points before you launch new initiatives.',
    6,
    true
  ),
  (
    '703cae68-b197-4dc0-a45f-8cab1d4a6f77',
    'proposal-grant-writing',
    'Proposal & Grant Writing',
    'Persuasive, data-backed business proposals, investor pitches, and tender documents that help you secure funding and partnerships.',
    7,
    true
  ),
  (
    '814dbf79-c2a8-4ed1-b56a-9dbc2e5b7a88',
    'transcription-data-entry',
    'Transcription & Data Entry',
    'High-accuracy digitization, database organization, and audio/video transcription that keep your business records clean and searchable.',
    8,
    true
  ),
  (
    '925ec08a-d3b9-4fe2-867b-aecd3f6c8b99',
    'marketing-strategies',
    'Marketing Strategies',
    'Multi-channel digital marketing plans (SEO, content, social media, and paid ads) tailored to capture your target demographics.',
    9,
    true
  ),
  (
    'a36fd19b-e4ca-40f3-978c-bfde4a7d9caa',
    'business-growth-techniques',
    'Business Growth Techniques',
    'Strategic consulting on pricing models, customer retention, sales funnels, and operational scaling.',
    10,
    true
  )
on conflict (id) do nothing;
