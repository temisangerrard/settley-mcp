/**
 * Verified snapshot of Settley's public pages, captured 24 December 2026.
 * Used only as a fallback when the live sources cannot be fetched or parsed.
 * Every string here is quoted from the live site; nothing is estimated.
 */

export const SNAPSHOT_DATE = "2026-12-24";

export const URLS = {
  site: "https://settley.co",
  listings: "https://settley.co/listings",
  faqs: "https://settley.co/faqs",
  protocol: "https://settley.co/protocol",
  whitepaper: "https://settley.co/papers/settley-conditional-liquidity-infrastructure.pdf",
  docs: "https://settley.gitbook.io/settley",
  docsLlmsTxt: "https://settley.gitbook.io/settley/llms.txt",
  docsMcp: "https://settley.gitbook.io/settley/~gitbook/mcp",
  x: "https://x.com/settleyApp",
  discord: "https://discord.gg/x54J7un2",
  linkedin: "https://www.linkedin.com/company/settleyco/",
  repo: "https://github.com/temisangerrard/settley-mcp",
} as const;

export const CONTACTS = {
  general: "hello@settley.co",
  faqsContact: "temisan@settley.co",
} as const;

/**
 * Settley's own asset-agnostic positioning, used for the framing this server adds.
 * Text quoted from settley.co (below) is kept exactly as published; actual
 * property examples and workflows stay property-specific where published that way.
 */
export const POSITIONING = {
  tagline: "Buy assets. Lend against them. Raise without selling.",
  summary:
    "Settley is asset-agnostic infrastructure for fractional real-world asset (RWA) ownership and onchain deed and settlement recording on Base, spanning assets from property to physical commodities rather than real estate alone.",
  note:
    "Quoted settley.co text below is reproduced as published. Property examples and workflows stay property-specific where settley.co presents them that way.",
} as const;

export interface Faq {
  question: string;
  answer: string;
}

export const OVERVIEW_FALLBACK = {
  title: "Settley | Buy a share in real assets. Raise without selling.",
  tagline: "Buy assets. Lend against them. Raise without selling.",
  summary:
    "Settley gives owners a way to raise capital, buyers a way to own a share, and lenders a way to fund asset-backed opportunities without anyone buying or selling the whole asset.",
  structureNote: "Every asset must be legally structured before it goes live on the platform.",
  paths: [
    {
      audience: "Asset owners",
      label: "I own an asset",
      headline: "Raise without selling the whole asset",
      description:
        "List your asset, set your raise terms, and access capital from buyers and lenders while keeping ownership intact.",
    },
    {
      audience: "Buyers / investors",
      label: "I want to invest",
      headline: "Own a legally structured asset share",
      description:
        "Browse available listings and secure an ownership stake from a fraction of the full asset value.",
    },
    {
      audience: "Asset deployers",
      label: "I deploy assets",
      headline: "Bring asset inventory to ready capital",
      description:
        "Bring your asset inventory to qualified buyers and lenders with the right structure and ownership records already in place.",
    },
  ],
};

export const FAQS_FALLBACK: Faq[] = [
  {
    question: "Is Settley legally safe?",
    answer:
      "Every asset must be legally structured before it goes live. Ownership terms, documents, and participant records are prepared so buyers, owners, and lenders understand what they are entering before they commit.",
  },
  {
    question: "What is Settley?",
    answer:
      "Settley helps people own a share of an asset, fund asset-backed opportunities, or raise capital from assets without forcing a whole-asset sale.",
  },
  {
    question: "How does Settley work?",
    answer:
      "Owners list an asset and set terms. Settley structures the ownership records. Buyers can secure a documented ownership stake, and lenders can fund asset-backed positions where available.",
  },
  {
    question: "How is ownership documented?",
    answer:
      "Ownership is tied to the legal structure and records prepared for each asset. The listing explains what the ownership stake represents before a buyer participates.",
  },
  {
    question: "Can owners raise capital without selling the whole asset?",
    answer:
      "Yes. Owners can set raise terms and make part of the asset available to buyers or lenders while keeping the rest of the asset intact.",
  },
  {
    question: "What is the minimum investment?",
    answer:
      "Minimums can vary by asset, structure, and jurisdiction. Each listing should show the participation terms before you make a decision.",
  },
  {
    question: "How does Settley ensure compliance with legal regulations?",
    answer:
      "Settley uses eligibility checks, identity verification where required, jurisdiction-aware access rules, and documented ownership records. Private compliance documents stay protected and are not shown publicly.",
  },
];

export const PROTOCOL_FALLBACK = {
  label: "Protocol paper",
  title: "The Settley Whitepaper",
  subtitle: "Conditional liquidity infrastructure for illiquid real-world assets.",
  headline: "Tokenization solved issuance. Settley solves the liquidity bottleneck.",
  proposal:
    "We propose a noncustodial, compliance-gated protocol for ownership-backed credit, dynamic NAV discounting, and legally enforceable recovery mechanisms.",
  sections: [
    {
      label: "The bottleneck",
      heading: "Issuance is not liquidity.",
      text: "Most real-world asset projects focus on cryptographic issuance. But a tokenized claim over an illiquid asset remains illiquid if there is no credible balance sheet willing to price its risk, provide exit liquidity, or enforce recovery.",
    },
    {
      label: "The Settley mechanism",
      heading: "Asset-specific credit, not pretend liquidity.",
      text: "Instead of pretending illiquid assets can trade like public equities, Settley introduces the Asset-Specific Vault: a programmable credit facility attached to individual illiquid assets.",
    },
  ],
  mechanism: [
    {
      name: "Dynamic pricing",
      text: "Illiquidity is explicitly priced through NAV staleness penalties and acquisition discounts.",
    },
    {
      name: "Ownership-backed credit",
      text: "Token holders can borrow against their position with conservative, protocol-enforced LTV haircuts.",
    },
    {
      name: "Bounded failure states",
      text: "Circuit breakers and legally defined wind-down procedures limit liquidity death spirals.",
    },
  ],
  statusLabel: "Current status",
  statusIntro: "Built from the property wedge toward real-asset infrastructure.",
  phases: [
    "Phase 1 proof of concept: tokenized property purchases and onchain deed recording on Base.",
    "Phase 2 in progress: settlement and recovery layer, starting with a Kenya diaspora real estate proof-of-concept.",
  ],
  whitepaperPdf: URLS.whitepaper,
};

/** GitBook docs index (from https://settley.gitbook.io/settley/llms.txt), captured 24 December 2026. */
export const DOCS_INDEX_FALLBACK: { title: string; slug: string; note?: string }[] = [
  { title: "About Settley", slug: "about-settley" },
  { title: "Vision and Mission", slug: "vision-and-mission" },
  { title: "Core Values", slug: "core-values" },
  { title: "How it works", slug: "how-it-works" },
  { title: "Key Features", slug: "key-features" },
  { title: "Operational Flow", slug: "operational-flow" },
  { title: "Tokenomics", slug: "tokenomics", note: "Coming soon" },
  { title: "Roadmap 2024-2025", slug: "roadmap-2024-2025" },
  { title: "Governance", slug: "governance", note: "coming soon" },
  { title: "Thanks for your support!", slug: "thanks-for-your-support" },
];
