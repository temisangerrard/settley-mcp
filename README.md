# settley-mcp

Read-only [Model Context Protocol](https://modelcontextprotocol.io) server and plugin for [Settley](https://settley.co): asset-agnostic fractional real-world asset (RWA) ownership and onchain deed and settlement infrastructure on Base.

**Buy assets. Lend against them. Raise without selling.**

Settley spans real-world assets from property to physical commodities, rather than real estate alone. It gives asset owners a way to raise capital without selling the whole asset, buyers a way to own a legally structured share of an asset, and asset deployers a way to bring assets to qualified buyers and lenders. Actual property examples and workflows remain property-specific where published that way; this server quotes settley.co as published.

## What it does

The server answers questions about Settley using Settley's public pages and documentation. It is strictly read-only: no authentication, no wallet connection, no transactions and no access to private data.

| Tool | Description | Source |
| --- | --- | --- |
| `get_settley_overview` | Settley's asset-agnostic positioning, what settley.co says, the three paths as published on settley.co (asset owners, buyers/investors, asset deployers), official links and contact email. Optional `include_faqs`. | https://settley.co |
| `get_settley_protocol` | Protocol paper summary and current phase status, including Phase 1 (tokenised property purchases and onchain deed recording on Base). | https://settley.co/protocol |
| `get_settley_faqs` | Settley's FAQs, with an optional `keyword` filter. | https://settley.co/faqs |
| `get_settley_docs` | List, read (`page`) or search (`query`) Settley's GitBook documentation. | https://settley.gitbook.io/settley |
| `get_settley_links` | Canonical URLs, documentation endpoints (including GitBook's hosted MCP server), contact emails and social profiles. | Verified against settley.co |

Every response includes the source URL and whether the content came from the live source (`"origin": "live"`) or, if the live source could not be fetched or parsed, from a verified snapshot captured on 24 December 2026 (`"origin": "snapshot"`). Live responses are cached in memory for 10 minutes.

### Scope

- Asset listings are intentionally **not** exposed by this server.
- Settley's public site does not state pricing or fees, and says minimums can vary by asset, structure and jurisdiction. The server does not add any.
- Settley's GitBook documentation is older than settley.co. Where they differ, settley.co and settley.co/protocol are the current sources.

## Installation

Requires Node.js 18 or later.

```bash
git clone https://github.com/temisangerrard/settley-mcp.git
cd settley-mcp
npm install
npm run build
node dist/index.js
```

`npm install` runs the build automatically via the `prepare` script.

### MCP client configuration

```json
{
  "mcpServers": {
    "settley": {
      "command": "npx",
      "args": ["-y", "github:temisangerrard/settley-mcp"]
    }
  }
}
```

For a local clone:

```json
{
  "mcpServers": {
    "settley": {
      "command": "node",
      "args": ["/absolute/path/to/settley-mcp/dist/index.js"]
    }
  }
}
```

Settley's documentation is also available through GitBook's hosted MCP server at `https://settley.gitbook.io/settley/~gitbook/mcp`.

## Plugin layout

This repository doubles as a plugin for directories that detect Open Plugins components:

- `.cursor-plugin/plugin.json`: plugin manifest (`name: "settley"`)
- `.mcp.json`: MCP server configuration (this server over stdio, plus Settley's hosted GitBook docs MCP server)
- `skills/settley/SKILL.md`: guidance for assistants using the Settley tools

## Development

```bash
npm install
npm run build      # compile TypeScript to dist/
npm run smoke      # build, then run an end-to-end stdio test of initialize, tools/list and every tool
```

## Official Settley links

- Website: https://settley.co
- Listings: https://settley.co/listings
- FAQs: https://settley.co/faqs
- Protocol: https://settley.co/protocol
- Documentation: https://settley.gitbook.io/settley
- X: [@SettleyApp](https://x.com/settleyApp)
- Discord: https://discord.gg/x54J7un2
- LinkedIn: https://www.linkedin.com/company/settleyco/
- Contact: hello@settley.co

## Licence

[MIT](LICENSE)
