/**
 * Fetching and parsing of Settley's public, read-only sources, with a short
 * in-memory cache and graceful fallback to the verified snapshot.
 */

import { SNAPSHOT_DATE } from "./content.js";

const CACHE_TTL_MS = 10 * 60 * 1000;
const FETCH_TIMEOUT_MS = 10_000;
const USER_AGENT = "settley-mcp/0.1 (+https://github.com/temisangerrard/settley-mcp)";

const cache = new Map<string, { at: number; body: string }>();

export interface SourceInfo {
  url: string;
  /** "live" when fetched from the source, "snapshot" when the verified fallback was used. */
  origin: "live" | "snapshot";
  retrievedAt: string;
  note?: string;
}

export async function fetchText(url: string): Promise<string> {
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.body;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: { "user-agent": USER_AGENT, accept: "text/html, text/markdown, text/plain;q=0.9, */*;q=0.5" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = await res.text();
    cache.set(url, { at: Date.now(), body });
    return body;
  } finally {
    clearTimeout(timer);
  }
}

export function liveSource(url: string): SourceInfo {
  return { url, origin: "live", retrievedAt: new Date().toISOString() };
}

export function snapshotSource(url: string, err: unknown): SourceInfo {
  const reason = err instanceof Error ? err.message : String(err);
  return {
    url,
    origin: "snapshot",
    retrievedAt: new Date().toISOString(),
    note: `Live source unavailable or unparseable (${reason}); returning the verified snapshot captured ${SNAPSHOT_DATE}.`,
  };
}

function decodeEntities(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

/**
 * settley.co is a Next.js app whose visible copy is delivered in the React
 * Server Components payload (`self.__next_f.push`). Collect the payload, then
 * pull out the ordered text nodes (`"children":"..."`). If no payload is found,
 * fall back to stripping tags from the HTML.
 */
export function extractPageStrings(html: string): string[] {
  const out: string[] = [];
  const pushRe = /self\.__next_f\.push\((\[.*?\])\)<\/script>/gs;
  let payload = "";
  for (const m of html.matchAll(pushRe)) {
    try {
      const arr = JSON.parse(m[1]);
      if (Array.isArray(arr) && typeof arr[1] === "string") payload += arr[1];
    } catch {
      // ignore malformed chunks
    }
  }

  if (payload) {
    // Drop the embedded 404 boundary ("Page Not Found") so it never leaks into content.
    const notFound = payload.indexOf('"Page Not Found"');
    const scoped = notFound > 0 ? payload.slice(0, notFound) : payload;
    const childRe = /"children":"((?:[^"\\]|\\.)*)"/g;
    for (const m of scoped.matchAll(childRe)) {
      let s: string;
      try {
        s = JSON.parse(`"${m[1]}"`);
      } catch {
        continue;
      }
      s = decodeEntities(s).replace(/\s+/g, " ").trim();
      if (!s || s.includes("gtag(") || s.includes("dataLayer")) continue;
      out.push(s);
    }
    if (out.length) return out;
  }

  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, "\n");
  return decodeEntities(text)
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

/** Strip the GitBook agent preamble from a markdown page. */
export function cleanDocsMarkdown(md: string): string {
  return md
    .replace(/^> For the complete documentation index[\s\S]*?\n\n/, "")
    .replace(/&#x20;/g, "")
    .trim();
}
