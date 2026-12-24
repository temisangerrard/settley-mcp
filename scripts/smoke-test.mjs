#!/usr/bin/env node
// End-to-end stdio smoke test: initialize, tools/list, then call every tool.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const serverPath = path.join(here, "..", "dist", "index.js");

const transport = new StdioClientTransport({ command: process.execPath, args: [serverPath], stderr: "pipe" });
const client = new Client({ name: "settley-mcp-smoke", version: "0.0.0" });
await client.connect(transport);

let failures = 0;
const verbose = process.argv.includes("--verbose");

const { tools } = await client.listTools();
console.log("tools/list:", tools.map((t) => t.name).join(", "));
for (const t of tools) {
  if (!t.annotations?.readOnlyHint) {
    console.error("FAIL: tool not marked read-only:", t.name);
    failures++;
  }
}

const expected = ["get_settley_overview", "get_settley_protocol", "get_settley_faqs", "get_settley_docs", "get_settley_links"];
for (const name of expected) {
  if (!tools.some((t) => t.name === name)) {
    console.error("FAIL: missing tool", name);
    failures++;
  }
}

const calls = [
  ["get_settley_overview", {}],
  ["get_settley_overview", { include_faqs: true }],
  ["get_settley_protocol", {}],
  ["get_settley_faqs", {}],
  ["get_settley_faqs", { keyword: "minimum" }],
  ["get_settley_faqs", { keyword: "zzzz-no-match" }],
  ["get_settley_docs", {}],
  ["get_settley_docs", { page: "how-it-works" }],
  ["get_settley_docs", { query: "deed" }],
  ["get_settley_docs", { page: "does-not-exist" }],
  ["get_settley_links", {}],
];

for (const [name, args] of calls) {
  try {
    const res = await client.callTool({ name, arguments: args });
    const text = res.content?.map((c) => c.text ?? "").join("\n") ?? "";
    const data = JSON.parse(text);
    const bad = res.isError || data.error && !args.page?.includes("does-not-exist");
    if (bad) failures++;
    const origin = data.source?.origin ?? (data.sources ?? []).map((s) => s.origin).join("/");
    let summary = "";
    if (data.faqs) summary = `faqs=${data.count}`;
    if (data.phases) summary = `phases=${JSON.stringify(data.phases)}`;
    if (data.paths) summary = `paths=${data.paths.map((p) => p.label).join(" | ")}`;
    if (data.pages && Array.isArray(data.pages)) summary = `pages=${data.pages.length}`;
    if (data.results) summary = `results=${data.count}`;
    if (data.markdown) summary = `markdown=${data.markdown.length} chars`;
    if (data.social) summary = `x=${data.social.x.handle}`;
    console.log(`${bad ? "FAIL" : "OK  "} ${name} ${JSON.stringify(args)} origin=${origin} ${summary}`);
    if (verbose) console.log(text, "\n");
  } catch (err) {
    failures++;
    console.error("FAIL", name, JSON.stringify(args), err);
  }
}

await client.close();
console.log(failures ? `SMOKE TEST FAILED (${failures})` : "SMOKE TEST PASSED");
process.exit(failures ? 1 : 0);
