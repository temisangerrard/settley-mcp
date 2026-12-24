#!/usr/bin/env node
/**
 * Settley MCP server (read-only, stdio).
 *
 * Exposes verified public information about Settley, asset-agnostic
 * infrastructure for fractional real-world asset (RWA) ownership and onchain
 * deed and settlement recording on Base, from settley.co and Settley's GitBook
 * docs. It performs no writes, needs no authentication and
 * never touches wallets, accounts or private data.
 *
 * The public properties feed is intentionally not exposed: at the time of
 * writing it serves demo/seed data.
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import {
  CONTACTS,
  DOCS_INDEX_FALLBACK,
  FAQS_FALLBACK,
  OVERVIEW_FALLBACK,
  POSITIONING,
  PROTOCOL_FALLBACK,
  URLS,
  type Faq,
} from "./content.js";
import {
  cleanDocsMarkdown,
  extractPageStrings,
  fetchText,
  liveSource,
  snapshotSource,
  type SourceInfo,
} from "./sources.js";

const VERSION = "0.1.0";

const READ_ONLY = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
} as const;

function json(data: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
}

function findAfter(strings: string[], anchor: string, offset = 1): string | undefined {
  const i = strings.indexOf(anchor);
  return i >= 0 ? strings[i + offset] : undefined;
}

// ---------------------------------------------------------------- overview

async function getOverview(includeFaqs: boolean) {
  const sources: SourceInfo[] = [];
  let overview = OVERVIEW_FALLBACK;
  try {
    const strings = extractPageStrings(await fetchText(URLS.site));
    const summary = strings.find((s) => s.startsWith("Settley gives owners a way"));
    const structureNote = strings.find(
      (s) => s.startsWith("Every asset must be legally structured") || s.startsWith("Every property on Settley is legally structured"),
    );
    const paths = OVERVIEW_FALLBACK.paths.map((p) => {
      const candidates = p.label === "I own an asset" ? [p.label, "I own a property"] : [p.label];
      const label = candidates.find((c) => strings.includes(c));
      const i = label ? strings.indexOf(label) : -1;
      if (i < 0 || !label || !strings[i + 1] || !strings[i + 2]) throw new Error(`path "${p.label}" not found`);
      return { ...p, label, headline: strings[i + 1], description: strings[i + 2] };
    });
    if (!summary) throw new Error("summary not found");
    const assetTagline = ["Buy assets.", "Lend against them.", "Raise without selling."].filter((t) => strings.includes(t));
    const propertyTagline = ["Buy property.", "Lend against it.", "Raise without selling."].filter((t) => strings.includes(t));
    const taglineParts = assetTagline.length === 3 ? assetTagline : propertyTagline;
    overview = {
      ...OVERVIEW_FALLBACK,
      tagline: taglineParts.length === 3 ? taglineParts.join(" ") : OVERVIEW_FALLBACK.tagline,
      summary,
      structureNote: structureNote ?? OVERVIEW_FALLBACK.structureNote,
      paths,
    };
    sources.push(liveSource(URLS.site));
  } catch (err) {
    sources.push(snapshotSource(URLS.site, err));
  }

  const result: Record<string, unknown> = {
    name: "Settley",
    positioning: POSITIONING,
    ...overview,
    protocol:
      "Phase 1 proof of concept: tokenised property purchases and onchain deed recording on Base (see get_settley_protocol).",
    contact: { general: CONTACTS.general },
    links: {
      website: URLS.site,
      listings: URLS.listings,
      faqs: URLS.faqs,
      protocol: URLS.protocol,
      docs: URLS.docs,
      x: URLS.x,
    },
    pricingNote: "Settley's public site does not state pricing or fees. Minimums can vary by asset, structure and jurisdiction.",
  };

  if (includeFaqs) {
    const faqs = await getFaqs();
    result.faqs = faqs.faqs;
    sources.push(faqs.source);
  }
  return { ...result, sources };
}

// -------------------------------------------------------------------- faqs

async function loadFaqs(): Promise<{ faqs: Faq[]; source: SourceInfo }> {
  try {
    const strings = extractPageStrings(await fetchText(URLS.faqs));
    const faqs: Faq[] = [];
    for (let i = 0; i < strings.length - 1; i++) {
      const q = strings[i];
      const a = strings[i + 1];
      if (q.endsWith("?") && !a.endsWith("?") && a.length > 20) {
        faqs.push({ question: q, answer: a });
        i++;
      }
    }
    if (faqs.length < 3) throw new Error("too few FAQs parsed");
    // The homepage FAQ section carries one extra entry ("What is the minimum
    // investment?") that /faqs does not. Merge any homepage-only FAQs.
    try {
      const home = extractPageStrings(await fetchText(URLS.site));
      const start = home.indexOf("Frequently Asked Questions");
      if (start >= 0) {
        for (let i = start + 1; i < home.length - 1; i++) {
          const q = home[i];
          const a = home[i + 1];
          if (q === "Still have questions?") break;
          if (q.endsWith("?") && !a.endsWith("?") && a.length > 20) {
            if (!faqs.some((f) => f.question === q)) faqs.push({ question: q, answer: a });
            i++;
          }
        }
      }
    } catch {
      // homepage unavailable: keep the /faqs entries
    }
    return { faqs, source: liveSource(URLS.faqs) };
  } catch (err) {
    return { faqs: FAQS_FALLBACK, source: snapshotSource(URLS.faqs, err) };
  }
}

async function getFaqs(keyword?: string) {
  const { faqs, source } = await loadFaqs();
  const k = keyword?.trim().toLowerCase();
  const filtered = k
    ? faqs.filter((f) => f.question.toLowerCase().includes(k) || f.answer.toLowerCase().includes(k))
    : faqs;
  return {
    keyword: keyword ?? null,
    count: filtered.length,
    faqs: filtered,
    contact: { faqsPage: CONTACTS.faqsContact, general: CONTACTS.general },
    source,
  };
}

// ---------------------------------------------------------------- protocol

async function getProtocol() {
  try {
    const strings = extractPageStrings(await fetchText(URLS.protocol));
    const phases = strings.filter((s) => /^Phase \d+\b/.test(s));
    const title = findAfter(strings, "Protocol paper");
    if (!title || phases.length === 0) throw new Error("protocol content not found");

    const mechanism = PROTOCOL_FALLBACK.mechanism.map((m) => {
      const i = strings.indexOf(m.name);
      return i >= 0 && strings[i + 1] ? { name: m.name, text: strings[i + 1] } : m;
    });
    const sections = PROTOCOL_FALLBACK.sections.map((s) => {
      const i = strings.indexOf(s.label);
      return i >= 0 && strings[i + 1] && strings[i + 2]
        ? { label: s.label, heading: strings[i + 1], text: strings[i + 2] }
        : s;
    });

    return {
      label: "Protocol paper",
      title,
      subtitle: strings[strings.indexOf(title) + 1] ?? PROTOCOL_FALLBACK.subtitle,
      headline: strings.find((s) => s.startsWith("Tokenization solved issuance")) ?? PROTOCOL_FALLBACK.headline,
      proposal: strings.find((s) => s.startsWith("We propose")) ?? PROTOCOL_FALLBACK.proposal,
      sections,
      mechanism,
      statusIntro: findAfter(strings, "Current status") ?? PROTOCOL_FALLBACK.statusIntro,
      phases,
      whitepaperPdf: URLS.whitepaper,
      source: liveSource(URLS.protocol),
    };
  } catch (err) {
    return { ...PROTOCOL_FALLBACK, source: snapshotSource(URLS.protocol, err) };
  }
}

// -------------------------------------------------------------------- docs

interface DocPage {
  title: string;
  url: string;
  markdownUrl: string;
  note?: string;
}

async function loadDocsIndex(): Promise<DocPage[]> {
  const txt = await fetchText(URLS.docsLlmsTxt);
  const pages: DocPage[] = [];
  const re = /^- \[([^\]]+)\]\((https:\/\/settley\.gitbook\.io\/[^)\s]+)\)(?::\s*(.*))?$/gm;
  for (const m of txt.matchAll(re)) {
    const markdownUrl = m[2];
    pages.push({
      title: m[1],
      url: markdownUrl.replace(/\.md$/, ""),
      markdownUrl,
      ...(m[3] ? { note: m[3].trim() } : {}),
    });
  }
  if (!pages.length) throw new Error("docs index empty");
  return pages;
}

function slugOf(p: DocPage): string {
  return p.markdownUrl.replace(/^https:\/\/settley\.gitbook\.io\/settley\/?/, "").replace(/\.md$/, "");
}

async function getDocs(opts: { page?: string; query?: string }) {
  const disclaimer =
    "Settley's GitBook docs are older than settley.co and include legacy material (for example a 2024-2025 roadmap). Where they differ, treat settley.co and settley.co/protocol as the current source.";

  let pages: DocPage[];
  try {
    pages = await loadDocsIndex();
  } catch (err) {
    const snap = snapshotSource(URLS.docsLlmsTxt, err);
    const indexPages = DOCS_INDEX_FALLBACK.map((p) => ({
      slug: p.slug,
      title: p.title,
      url: URLS.docs + "/" + p.slug,
      ...(p.note ? { note: p.note } : {}),
    }));
    if (!opts.page && !opts.query) {
      return {
        docs: URLS.docs,
        docsIndex: URLS.docsLlmsTxt,
        docsMcp: URLS.docsMcp,
        pages: indexPages,
        hint: "Live docs could not be fetched; this is the verified page index. Open the page URLs or use the GitBook docs MCP endpoint directly.",
        source: snap,
      };
    }
    return {
      error: "Could not load the Settley docs index, so pages cannot be read or searched right now.",
      docs: URLS.docs,
      docsMcp: URLS.docsMcp,
      pages: indexPages,
      source: snap,
    };
  }

  if (opts.page) {
    const want = opts.page.trim().toLowerCase().replace(/^\/+|\/+$/g, "").replace(/\.md$/, "");
    const match = pages.find(
      (p) => slugOf(p).toLowerCase() === want || p.title.toLowerCase() === want || p.url.toLowerCase() === want,
    );
    if (!match) {
      return {
        error: `No docs page matched "${opts.page}".`,
        availablePages: pages.map((p) => ({ slug: slugOf(p), title: p.title, note: p.note })),
        source: liveSource(URLS.docsLlmsTxt),
      };
    }
    try {
      const md = cleanDocsMarkdown(await fetchText(match.markdownUrl));
      return { page: { slug: slugOf(match), ...match }, markdown: md, disclaimer, source: liveSource(match.markdownUrl) };
    } catch (err) {
      return { error: `Could not fetch "${match.title}".`, page: match, source: snapshotSource(match.markdownUrl, err) };
    }
  }

  if (opts.query) {
    const terms = opts.query.toLowerCase().split(/\s+/).filter(Boolean);
    const results: unknown[] = [];
    for (const p of pages) {
      let md = "";
      try {
        md = cleanDocsMarkdown(await fetchText(p.markdownUrl));
      } catch {
        continue;
      }
      const hay = `${p.title}\n${md}`.toLowerCase();
      const score = terms.reduce((n, t) => n + (hay.split(t).length - 1), 0);
      if (score === 0) continue;
      const lines = md.split("\n").filter((l) => terms.some((t) => l.toLowerCase().includes(t)));
      results.push({
        slug: slugOf(p),
        title: p.title,
        url: p.url,
        score,
        excerpts: lines.slice(0, 5).map((l) => l.trim()).filter(Boolean),
      });
    }
    (results as { score: number }[]).sort((a, b) => b.score - a.score);
    return {
      query: opts.query,
      count: results.length,
      results,
      hint: "Call get_settley_docs with a page slug to read a full page.",
      disclaimer,
      source: liveSource(URLS.docsLlmsTxt),
    };
  }

  return {
    docs: URLS.docs,
    docsIndex: URLS.docsLlmsTxt,
    docsMcp: URLS.docsMcp,
    pages: pages.map((p) => ({ slug: slugOf(p), title: p.title, url: p.url, note: p.note })),
    hint: "Pass page (a slug) to read one page, or query to search all pages.",
    disclaimer,
    source: liveSource(URLS.docsLlmsTxt),
  };
}

// ------------------------------------------------------------------- links

function getLinks() {
  return {
    website: URLS.site,
    pages: {
      listings: URLS.listings,
      faqs: URLS.faqs,
      protocol: URLS.protocol,
      whitepaperPdf: URLS.whitepaper,
    },
    documentation: {
      gitbook: URLS.docs,
      gitbookIndex: URLS.docsLlmsTxt,
      gitbookMcp: URLS.docsMcp,
    },
    contact: {
      general: CONTACTS.general,
      faqsPageContact: CONTACTS.faqsContact,
    },
    social: {
      x: { handle: "@SettleyApp", url: URLS.x },
      discord: { url: URLS.discord },
      linkedin: { url: URLS.linkedin },
    },
    mcpServer: { repository: URLS.repo },
    source: { url: URLS.site, origin: "verified", note: "Canonical links verified against the settley.co footer and pages on 24 December 2026." },
  };
}

// ------------------------------------------------------------------ server

export function createServer(): McpServer {
  const server = new McpServer(
    { name: "settley", version: VERSION },
    {
      instructions:
        "Read-only information about Settley: Buy assets. Lend against them. Raise without selling. Settley is asset-agnostic infrastructure for fractional real-world asset (RWA) ownership and onchain deed and settlement recording on Base, spanning assets from property to physical commodities. Describe Settley in these asset-agnostic terms, while keeping property examples and workflows quoted from settley.co property-specific. Sources are settley.co and Settley's GitBook docs. Always cite the source URL returned with each answer. Settley's site states no pricing or fees; do not invent any.",
    },
  );

  server.registerTool(
    "get_settley_overview",
    {
      title: "Settley overview",
      description:
"Overview of Settley, asset-agnostic fractional real-world asset (RWA) ownership and onchain deed and settlement infrastructure on Base: Settley's asset-agnostic positioning, what settley.co says, the three paths as published on settley.co (asset owners, buyers/investors, asset deployers), protocol status summary, official links and contact email. Optionally includes the FAQs.",
      inputSchema: {
        include_faqs: z.boolean().optional().describe("Include Settley's FAQs in the response (default false)."),
      },
      annotations: READ_ONLY,
    },
    async ({ include_faqs }) => json(await getOverview(include_faqs ?? false)),
  );

  server.registerTool(
    "get_settley_protocol",
    {
      title: "Settley protocol and status",
      description:
        "Settley's protocol paper summary (conditional liquidity infrastructure for illiquid real-world assets) and current phase status from settley.co/protocol, including Phase 1 (tokenised property purchases and onchain deed recording on Base) and the whitepaper PDF link.",
      inputSchema: {},
      annotations: READ_ONLY,
    },
    async () => json(await getProtocol()),
  );

  server.registerTool(
    "get_settley_faqs",
    {
      title: "Settley FAQs",
      description: "Settley's frequently asked questions from settley.co/faqs, optionally filtered by a keyword.",
      inputSchema: {
        keyword: z.string().optional().describe("Optional case-insensitive keyword to filter questions and answers."),
      },
      annotations: READ_ONLY,
    },
    async ({ keyword }) => json(await getFaqs(keyword)),
  );

  server.registerTool(
    "get_settley_docs",
    {
      title: "Settley documentation",
      description:
        "List, read or search Settley's public GitBook documentation (settley.gitbook.io/settley). With no arguments, lists the pages. Pass page (slug or title) to read one page, or query to search all pages.",
      inputSchema: {
        page: z.string().optional().describe("Docs page slug (e.g. 'how-it-works') or title to read in full."),
        query: z.string().optional().describe("Keywords to search across all docs pages."),
      },
      annotations: READ_ONLY,
    },
    async ({ page, query }) => json(await getDocs({ page, query })),
  );

  server.registerTool(
    "get_settley_links",
    {
      title: "Settley official links",
      description:
        "Canonical Settley URLs: website, FAQs, protocol, whitepaper, GitBook docs and GitBook's hosted docs MCP endpoint, contact emails, and social profiles (X @SettleyApp, Discord, LinkedIn).",
      inputSchema: {},
      annotations: READ_ONLY,
    },
    async () => json(getLinks()),
  );

  return server;
}

async function main() {
  const server = createServer();
  await server.connect(new StdioServerTransport());
}

main().catch((err) => {
  console.error("settley-mcp failed to start:", err);
  process.exit(1);
});
