export const BRAND = {
  name: "JACK OF STACKS",
  compact: "JACKOFSTACKS",
  monogram: "JOS",
  tagline: "Built Beyond Boundaries.",
  coreIdea: "Different skills. One powerful stack.",
  email: "work.swastikchauhan@gmail.com",
  calUrl: "https://cal.com/swastik-chauhan",
  location: "Haryana, India · Working globally",
  responseWindow: "Within 1–2 business days",
  hero: {
    primaryCta: "Start a Project",
  },
} as const;

export const CAPABILITY_STRIP = [
  "Website Design",
  "React & Next.js",
  "TypeScript",
  "Tailwind CSS",
  "Three.js & 3D",
  "Figma UI/UX",
  "Brand Identity",
  "Node.js",
  "Responsive Layouts",
  "SEO Foundations",
] as const;

export interface ServiceLine {
  id: string;
  code: string;
  name: string;
  status: string;
  priority: "now" | "phase2" | "phase3" | "optional";
  summary: string;
  deliverables: string[];
}

export const SERVICE_LINES: ServiceLine[] = [
  {
    id: "digital",
    code: "01",
    name: "JOS DIGITAL",
    status: "NOW — Core Offer",
    priority: "now",
    summary:
      "Purpose-built business websites, landing pages, portfolio sites, storefronts, UI implementation, redesigns and ongoing maintenance.",
    deliverables: [
      "Business & service websites",
      "High-clarity launch pages",
      "Portfolio & personal brand sites",
      "E-commerce storefronts & care plans",
    ],
  },
  {
    id: "creative",
    code: "02",
    name: "JOS CREATIVE",
    status: "PHASE 2 — Selective",
    priority: "phase2",
    summary:
      "Identity foundations, logo systems, visual direction and presentation design added carefully alongside web engagements.",
    deliverables: [
      "Brand identity systems",
      "Wordmarks & graphic language",
      "Art direction & UI moodboards",
      "Pitch decks & social templates",
    ],
  },
  {
    id: "labs",
    code: "03",
    name: "JOS LABS",
    status: "PHASE 3 — Project-Led",
    priority: "phase3",
    summary:
      "Custom web applications, SaaS prototypes, dashboards, AI-assisted workflows and practical automation when scope calls for it.",
    deliverables: [
      "Product interfaces & dashboards",
      "Interactive SaaS prototypes",
      "Workflow automation",
      "Internal digital tools",
    ],
  },
  {
    id: "media",
    code: "04",
    name: "JOS MEDIA",
    status: "OPTIONAL — On Demand",
    priority: "optional",
    summary:
      "Campaign assets, structured content systems and digital creative production introduced only where there is clear client need.",
    deliverables: [
      "Launch campaign visuals",
      "Modular content systems",
      "Product showcase assets",
      "Creative production support",
    ],
  },
];

export interface LaunchPackage {
  id: string;
  name: string;
  bestFor: string;
  deliverables: string;
  note: string;
  serviceOption: string;
  budgetOption: string;
  priceCents: number;
  billingType: "one_time" | "monthly";
  depositPercent: number;
  deliveryEstimate: string;
  summaryTemplate: string;
}

export const LAUNCH_PACKAGES: LaunchPackage[] = [
  {
    id: "launch-page",
    name: "Launch Page",
    bestFor: "New product, event or service",
    deliverables:
      "Single-page responsive website, enquiry CTA, basic SEO setup and analytics-ready structure.",
    note: "Indicative starting price",
    serviceOption: "Launch Page",
    budgetOption: "Starter / Single-page scope",
    priceCents: 1500000,
    billingType: "one_time",
    depositPercent: 50,
    deliveryEstimate: "5–7 days",
    summaryTemplate:
      "Package selected: Launch Page (single-page responsive website, enquiry CTA, basic SEO setup & analytics-ready structure).\n\nWhat we're launching: \nTarget launch window: ",
  },
  {
    id: "business-website",
    name: "Business Website",
    bestFor: "Local or service business",
    deliverables:
      "4–6 pages, contact form, mobile-first design, on-page SEO basics and launch support.",
    note: "Indicative starting price",
    serviceOption: "Business Website",
    budgetOption: "Multi-page business website",
    priceCents: 3500000,
    billingType: "one_time",
    depositPercent: 50,
    deliveryEstimate: "2–3 weeks",
    summaryTemplate:
      "Package selected: Business Website (4–6 pages, contact form, mobile-first design, on-page SEO basics & launch support).\n\nAbout our business: \nKey pages or goals: ",
  },
  {
    id: "portfolio-site",
    name: "Portfolio / Personal Site",
    bestFor: "Creator, freelancer or professional",
    deliverables:
      "About, work/projects, services, contact and optional CMS setup where useful.",
    note: "Indicative starting price",
    serviceOption: "Portfolio / Personal Site",
    budgetOption: "Portfolio / Personal brand scope",
    priceCents: 2200000,
    billingType: "one_time",
    depositPercent: 50,
    deliveryEstimate: "1–2 weeks",
    summaryTemplate:
      "Package selected: Portfolio / Personal Site (About, work/projects, services, contact & optional CMS setup).\n\nType of work to showcase: \nNeed CMS / easy editing?: ",
  },
  {
    id: "storefront",
    name: "Storefront",
    bestFor: "Small product business",
    deliverables:
      "Product catalogue, cart and checkout integration, essential store pages and handover.",
    note: "Indicative starting price",
    serviceOption: "Storefront / E-Commerce",
    budgetOption: "Custom / Storefront / Ongoing",
    priceCents: 6000000,
    billingType: "one_time",
    depositPercent: 50,
    deliveryEstimate: "3–4 weeks",
    summaryTemplate:
      "Package selected: Storefront (product catalogue, cart & checkout integration, essential store pages & handover).\n\nProducts & rough count: \nPreferred platform or payment setup: ",
  },
  {
    id: "care-plan",
    name: "Care Plan",
    bestFor: "Existing clients",
    deliverables:
      "Updates, backups where applicable, small content edits, uptime checks and clear support boundaries.",
    note: "Recurring monthly plan",
    serviceOption: "Care Plan / Maintenance",
    budgetOption: "Ongoing monthly care plan",
    priceCents: 450000,
    billingType: "monthly",
    depositPercent: 100,
    deliveryEstimate: "Monthly",
    summaryTemplate:
      "Package selected: Care Plan (updates, backups where applicable, small content edits & uptime checks).\n\nCurrent website URL: \nSupport needed: ",
  },
];

export interface WorkProject {
  slot: string;
  index: string;
  title: string;
  category: string;
  status: string;
  note: string;
  href: string;
  ctaLabel: string;
  willShow: string[];
}

export const WORK_PLACEHOLDERS: WorkProject[] = [
  {
    slot: "PROJECT 01",
    index: "J",
    title: "Food Ordering Website",
    category: "UI/UX · Web Design · Development",
    status: "Personal Project",
    note: "Self-initiated ordering experience focused on clear menu discovery, responsive layout flow, and intuitive cart-friendly navigation.",
    href: "https://swastik645.github.io/Food_Ordering_Website/",
    ctaLabel: "View Live Site",
    willShow: ["UI/UX Design", "Responsive Web", "Menu Flow", "Live Demo"],
  },
  {
    slot: "PROJECT 02",
    index: "J",
    title: "3D Portfolio Website",
    category: "Blender · Three.js · React · Tailwind",
    status: "Personal Project",
    note: "Interactive 3D web portfolio blending custom Blender modelling, Three.js scenes, and crisp React/Tailwind engineering.",
    href: "https://swastik645.github.io/Swastik.Chauhan/",
    ctaLabel: "View Live Site",
    willShow: ["Blender 3D", "Three.js", "React & Tailwind", "Live Demo"],
  },
  {
    slot: "PROJECT 03",
    index: "J",
    title: "E-Wallet App UI",
    category: "UI/UX · Figma · App Design",
    status: "Concept Design",
    note: "Clean fintech mobile wallet interface concept exploring clear balance hierarchy, quick transfer paths, and accessible typography in Figma.",
    href: "https://www.figma.com/design/i7dYHuDIwdFNXv6jdNnip6/E-Wallet",
    ctaLabel: "Open Figma File",
    willShow: ["Figma UI", "App Flows", "Typography", "Prototype"],
  },
];

export const APPROACH_PILLARS = [
  {
    number: "01",
    label: "Strategy",
    title: "Clear purpose before pixels.",
    body: "Every page starts with audience intent, hierarchy and what the site genuinely needs to do—never decoration looking for a reason.",
  },
  {
    number: "02",
    label: "Design",
    title: "Editorial restraint with character.",
    body: "Distinctive typography, disciplined spacing and thoughtful motion create presence without turning the interface into noise.",
  },
  {
    number: "03",
    label: "Technology",
    title: "Dependable, maintainable code.",
    body: "Built mobile-first with modern frameworks, clean component tokens, semantic markup, accessibility and honest performance habits.",
  },
] as const;

export interface ProcessStep {
  step: string;
  title: string;
  short: string;
  detail: string;
  output: string;
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    step: "01",
    title: "Discovery",
    short: "Understand the goal, audience and constraints.",
    detail:
      "We start with a direct conversation or short brief to align on what you are building, who it needs to reach and what success looks like.",
    output: "Shared brief & key questions",
  },
  {
    step: "02",
    title: "Proposal",
    short: "Written scope, timeline and transparent fees.",
    detail:
      "Before any work begins, page count, features, integrations, revision rounds, content responsibilities and milestone payments are clearly written down.",
    output: "Fixed written scope & schedule",
  },
  {
    step: "03",
    title: "Design",
    short: "Structure, visual direction and responsive layout.",
    detail:
      "Wireframes and interface direction establish typography, rhythm and interaction early so there are no surprises during engineering.",
    output: "Reviewable layouts & design tokens",
  },
  {
    step: "04",
    title: "Build",
    short: "Clean frontend implementation and integrations.",
    detail:
      "Approved direction becomes fast, accessible, responsive code with purposeful motion, SEO foundations and working enquiry flows.",
    output: "Staging preview link",
  },
  {
    step: "05",
    title: "Review",
    short: "Cross-device checks, edits and QA polish.",
    detail:
      "We test across screen widths, keyboard focus, reduced-motion preferences, forms and error states—then complete agreed refinement rounds.",
    output: "QA-checked release candidate",
  },
  {
    step: "06",
    title: "Launch",
    short: "Domain, deployment, analytics and handover.",
    detail:
      "Your site goes live cleanly with metadata, sitemap, robots setup and clear documentation so you understand how everything works.",
    output: "Live website & handover notes",
  },
  {
    step: "07",
    title: "Support",
    short: "Optional ongoing care and measured iterations.",
    detail:
      "Post-launch support stays straightforward through clearly bounded care plans or scoped updates whenever your business evolves.",
    output: "Optional Care Plan",
  },
];

export const STUDIO_VALUES = [
  {
    title: "Craft",
    text: "Careful typography, responsive layouts, clean code and attention to detail.",
  },
  {
    title: "Versatility",
    text: "Comfort across design, development and emerging tech—without claiming unproven expertise.",
  },
  {
    title: "Clarity",
    text: "Simple proposals, transparent scope, realistic timelines and plain language.",
  },
  {
    title: "Curiosity",
    text: "Thoughtful experimentation, continuous learning and testing better approaches.",
  },
  {
    title: "Reliability",
    text: "Consistent updates, documented decisions, thorough testing and post-launch care.",
  },
] as const;

export const NOT_LIST = [
  "Not a generic social-media-only marketing agency.",
  "Not a big agency pretending to have a large team before one exists.",
  "Not a pile of unrelated services with no quality bar.",
  "Not a template-flipping shop—every project gets real thought.",
] as const;

export const FOUNDER = {
  name: "Swastik Chauhan",
  role: "Software Engineer · Graphics Designer · 3D Modeller",
} as const;

export const FOUNDER_HONORS = [
  {
    title: "Made In 3D Seed The Future Entrepreneurs Program",
    org: "La Fondation Dassault Systèmes",
    period: "2023–2024",
  },
  {
    title: "ATL Marathon — National Level Top 300",
    org: "Robotics & Arduino",
    period: "2022–2024",
  },
  {
    title: "INSPIRE Award – MANAK — National Level Top 200",
    org: "Automatic Pothole Repairing System · Prototyping",
    period: "2020–2022",
  },
] as const;

export const SOCIAL_LINKS = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/swastik.chauhan645/",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/swastikchauhan/",
  },
  {
    label: "GitHub",
    href: "https://github.com/Swastik645",
  },
] as const;

export const AUDIENCES = [
  {
    group: "Local businesses",
    message: "Make your business easier to discover and choose.",
  },
  {
    group: "Startups & founders",
    message: "Turn the idea into a clear digital experience.",
  },
  {
    group: "Creators & professionals",
    message: "Give your work a home that does it justice.",
  },
  {
    group: "Growing small teams",
    message: "Build a digital foundation that can grow with you.",
  },
] as const;
