import { XMLParser } from "fast-xml-parser";
import { classify } from "./classify";
import type { Job, JobsPayload, SourceKey, SourceStatus } from "./types";

/** How long (seconds) a fetched feed is reused before it is fetched again. */
export const REVALIDATE_SECONDS = 1800;

const UA = "Web3JobsMadeEasy/1.0 (job aggregator that links back to the original listing)";

const SOURCES: Record<SourceKey, { name: string; home: string }> = {
  ccj: { name: "cryptocurrencyjobs.co", home: "https://cryptocurrencyjobs.co/" },
  cjl: { name: "cryptojobslist.com", home: "https://cryptojobslist.com/" },
  w3c: { name: "web3.career", home: "https://web3.career/" },
};

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  isArray: (name) => name === "item",
});

async function getText(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: {
      "user-agent": UA,
      accept: "application/rss+xml, application/xml, application/json;q=0.9, */*;q=0.8",
    },
    next: { revalidate: REVALIDATE_SECONDS } as RequestInit["next"],
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

function str(v: unknown): string {
  if (v == null) return "";
  if (typeof v === "string") return v;
  if (typeof v === "number") return String(v);
  if (typeof v === "object" && v && "#text" in (v as Record<string, unknown>)) {
    return str((v as Record<string, unknown>)["#text"]);
  }
  return "";
}

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&nbsp;": " ",
};

/** Plain text only: strip tags, decode common entities, collapse spaces. */
function clean(s: string, max = 160): string {
  const t = s
    .replace(/<[^>]*>/g, " ")
    .replace(/&(amp|lt|gt|quot|#39|apos|nbsp);/g, (m) => ENTITIES[m] ?? m)
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, " ")
    .trim();
  return t.length > max ? t.slice(0, max - 1) + "…" : t;
}

/** Only allow plain http(s) links to leave the site. */
function safeUrl(u: string): string | null {
  try {
    const url = new URL(u.trim());
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

/** "London, UK, Brazil, Peru, Spain" -> "London, UK +3" */
function shortLoc(s: string): string {
  const parts = s.split(/\s*[,;]\s*/).filter(Boolean);
  return parts.length > 3 ? `${parts.slice(0, 2).join(", ")} +${parts.length - 2}` : s;
}

function isoOrNull(v: unknown): string | null {
  if (v == null || v === "") return null;
  const n = typeof v === "number" ? v : Number(v);
  const d = Number.isFinite(n) && String(v).trim() !== "" ? new Date(n < 1e12 ? n * 1000 : n) : new Date(String(v));
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function rssItems(xml: string): Record<string, unknown>[] {
  const doc = parser.parse(xml) as { rss?: { channel?: { item?: Record<string, unknown>[] } } };
  return doc?.rss?.channel?.item ?? [];
}

// ---------------------------------------------------------------- cryptocurrencyjobs.co
async function fromCryptocurrencyJobs(): Promise<Job[]> {
  const items = rssItems(await getText("https://cryptocurrencyjobs.co/index.xml"));
  const jobs: Job[] = [];
  for (const it of items) {
    const raw = clean(str(it.title));
    const m = raw.match(/^(.*) at (.+)$/);
    const title = (m ? m[1] : raw).trim();
    const company = (m ? m[2] : "").trim();
    const url = safeUrl(str(it.link));
    if (!title || !url) continue;
    const category = url.match(/cryptocurrencyjobs\.co\/([a-z-]+)\//)?.[1] ?? "";
    const desc = clean(str(it.description), 600);
    const remote = /remote/i.test(`${raw} ${desc}`);
    const basedIn = desc.match(/based in ([^.]+)\./i)?.[1]?.trim();
    let location = basedIn ?? "";
    if (remote) {
      location = /no geographical restrictions|from anywhere/i.test(desc)
        ? "Remote, anywhere"
        : basedIn
          ? `Remote or ${basedIn}`
          : "Remote";
    }
    const postedAt = isoOrNull(str(it.pubDate));
    const roles = classify(title, [category]);
    if (!roles.length) continue;
    jobs.push({
      id: `ccj:${url}`,
      title,
      company,
      location: clean(location, 60),
      remote,
      url,
      source: "ccj",
      postedAt,
      roles,
      sortKey: postedAt ? Date.parse(postedAt) : 0,
    });
  }
  return jobs;
}

// ---------------------------------------------------------------- cryptojobslist.com
async function fromCryptoJobsList(): Promise<Job[]> {
  const items = rssItems(await getText("https://api.cryptojobslist.com/jobs.rss"));
  const now = Date.now();
  const jobs: Job[] = [];
  items.forEach((it, idx) => {
    const title = clean(str(it.title));
    const url = safeUrl(str(it.link));
    if (!title || !url) return;
    const company = clean(str(it["dc:creator"]), 80);
    const location = shortLoc(clean(str(it["media:location"]), 400));
    const desc = str(it.description);
    const tags = Array.from(desc.matchAll(/cryptojobslist\.com\/([a-z-]+)"/g)).map((x) => x[1]);
    const remote = /remote/i.test(location) || tags.includes("remote");
    const roles = classify(title, tags);
    if (!roles.length) return;
    jobs.push({
      id: `cjl:${url}`,
      title,
      company,
      location: location || (remote ? "Remote" : ""),
      remote,
      url,
      source: "cjl",
      postedAt: null, // this feed has no publish dates; order comes from the feed itself
      roles,
      sortKey: now - (idx + 1) * 3 * 3600 * 1000,
    });
  });
  return jobs;
}

// ---------------------------------------------------------------- web3.career (needs a free token)
const W3C_TAGS = ["marketing", "community-manager", "non-tech", "sales", "kol", "growth"];

async function fromWeb3Career(token: string): Promise<Job[]> {
  const results = await Promise.allSettled(
    W3C_TAGS.map(async (tag) => {
      const qs = new URLSearchParams({ token, tag, limit: "100", show_description: "false" });
      const data: unknown = JSON.parse(await getText(`https://web3.career/api/v1?${qs.toString()}`));
      if (!Array.isArray(data)) return [];
      const nested = data.find((x) => Array.isArray(x));
      const arr = (nested ?? (typeof data[0] === "object" ? data : [])) as Record<string, unknown>[];
      return arr.filter((x) => x && typeof x === "object");
    }),
  );
  if (results.every((r) => r.status === "rejected")) {
    throw new Error(`all requests failed (${(results[0] as PromiseRejectedResult).reason?.message ?? "unknown"})`);
  }
  const jobs: Job[] = [];
  for (const r of results) {
    if (r.status !== "fulfilled") continue;
    for (const j of r.value) {
      const title = clean(str(j.title));
      // web3.career's terms: link with apply_url exactly as given.
      const url = safeUrl(str(j.apply_url) || str(j.url));
      if (!title || !url) continue;
      const company = clean(str(j.company), 80);
      const loc = shortLoc(clean(str(j.location), 400));
      const remote = j.remote === true || /remote/i.test(loc);
      const postedAt = isoOrNull(j.postedAt ?? j.date_epoch ?? j.date);
      const tags = Array.isArray(j.tags) ? (j.tags as unknown[]).map((t) => String(t)) : [];
      const roles = classify(title, tags);
      if (!roles.length) continue;
      jobs.push({
        id: `w3c:${str(j.id) || url}`,
        title,
        company,
        location: loc || (remote ? "Remote" : ""),
        remote,
        url,
        source: "w3c",
        postedAt,
        roles,
        sortKey: postedAt ? Date.parse(postedAt) : 0,
      });
    }
  }
  return jobs;
}

// ---------------------------------------------------------------- combine
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export async function getJobs(): Promise<JobsPayload> {
  const token = process.env.WEB3CAREER_TOKEN?.trim();

  const tasks: [SourceKey, Promise<Job[]> | null][] = [
    ["ccj", fromCryptocurrencyJobs()],
    ["w3c", token ? fromWeb3Career(token) : null],
    ["cjl", fromCryptoJobsList()],
  ];

  const settled = await Promise.all(
    tasks.map(async ([key, p]) => {
      if (!p) return { key, enabled: false, ok: false, jobs: [] as Job[] };
      try {
        return { key, enabled: true, ok: true, jobs: await p };
      } catch (err) {
        console.error(`[jobs] ${SOURCES[key].name} failed: ${(err as Error).message}`);
        return { key, enabled: true, ok: false, jobs: [] as Job[] };
      }
    }),
  );

  const seen = new Set<string>();
  const jobs: Job[] = [];
  const counts: Partial<Record<SourceKey, number>> = {};
  for (const s of settled) {
    for (const j of s.jobs) {
      const k = `${norm(j.title)}|${norm(j.company)}`;
      if (seen.has(k)) continue;
      seen.add(k);
      jobs.push(j);
      counts[j.source] = (counts[j.source] ?? 0) + 1;
    }
  }
  jobs.sort((a, b) => b.sortKey - a.sortKey);

  const sources: SourceStatus[] = settled.map((s) => ({
    key: s.key,
    name: SOURCES[s.key].name,
    home: SOURCES[s.key].home,
    ok: s.ok,
    enabled: s.enabled,
    count: counts[s.key] ?? 0,
  }));

  return { jobs, sources, fetchedAt: new Date().toISOString() };
}
