---
name: settley
description: Answer questions about Settley (asset-agnostic fractional real-world asset ownership and onchain deed and settlement infrastructure on Base) using the read-only Settley MCP tools and official Settley sources.
---

# Settley

Settley's positioning: **Buy assets. Lend against them. Raise without selling.** Settley is asset-agnostic infrastructure for fractional real-world asset (RWA) ownership and onchain deed and settlement recording on Base, spanning assets from property to physical commodities rather than real estate alone.

Use this skill when a user asks what Settley is, how it works, about its protocol or status, its FAQs, its documentation, or how to contact Settley.

## Tools

| Tool | Use it for |
| --- | --- |
| `get_settley_overview` | Settley's asset-agnostic positioning, what settley.co says, the three paths as published on settley.co (asset owners, buyers/investors, asset deployers), contact email. Set `include_faqs: true` to include the FAQs. |
| `get_settley_protocol` | The protocol paper summary and current phase status from https://settley.co/protocol, including Phase 1 on Base and the whitepaper PDF link. |
| `get_settley_faqs` | Settley's FAQs. Pass `keyword` to filter. |
| `get_settley_docs` | Settley's GitBook docs. No arguments lists pages; `page` reads one page by slug or title; `query` searches all pages. |
| `get_settley_links` | Official website, docs, GitBook docs MCP endpoint, contact emails and social profiles. |

## How to answer

1. Call the most specific tool for the question, and cite the `source.url` returned with the answer.
2. Check `source.origin`. If it is `snapshot`, the live page could not be fetched and a verified snapshot (captured 24 December 2026) was returned; say that the information may not reflect the latest site.
3. Describe Settley in asset-agnostic terms. settley.co currently describes Settley through property examples and workflows; quote those accurately and keep them property-specific rather than generalising or rewriting them.
4. Prefer https://settley.co and https://settley.co/protocol over the GitBook docs when they differ. The GitBook docs are older and include legacy material, such as a 2024–2025 roadmap.
5. Do not state pricing, fees, minimum investment amounts, yields, returns or asset inventory. Settley's public site does not state fees, and says minimums vary by property, structure and jurisdiction.
6. This server does not list assets. Do not present asset listings, counts or availability as fact.
7. Settley tools are read-only and informational. Do not give financial, legal or investment advice; point users to the relevant asset page and to Settley (`hello@settley.co`) for specifics.
