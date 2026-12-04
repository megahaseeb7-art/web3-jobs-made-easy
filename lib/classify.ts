import type { RoleKey } from "./types";

export const ROLES: { key: RoleKey; label: string; re: RegExp }[] = [
  {
    key: "kol",
    label: "KOL & influencer",
    re: /\bkols?\b|influencer|key opinion|creator (partnerships?|marketing|manager|lead|program)|talent manager.*creator/i,
  },
  {
    key: "partnerships",
    label: "Partnerships & collabs",
    re: /partnerships?\b|\bcollabs?\b|collaboration (manager|lead)|alliances?\b|ecosystem (lead|manager|growth|partnerships?|development|associate)|partner (manager|marketing|success|lead)/i,
  },
  {
    key: "bd",
    label: "Business development",
    re: /business development|\bbd\b|\bbiz ?dev\b|\bbizdev\b/i,
  },
  {
    key: "marketing",
    label: "Marketing",
    re: /marketing|\bseo\b|\bcmo\b|\bbrand\b|\bcampaigns?\b|go[- ]to[- ]market|\bgtm\b|copywrit|\bpr\b|public relations|\bcomms\b|communications (manager|lead|specialist|director)/i,
  },
  {
    key: "growth",
    label: "Growth",
    re: /growth|user acquisition|\bua\b|retention|lifecycle/i,
  },
  {
    key: "community",
    label: "Community",
    re: /communit|moderator|\bmods?\b|discord|telegram/i,
  },
  {
    key: "social",
    label: "Social & content",
    re: /social media|\bsocials\b|content (creator|lead|manager|strateg\w*|marketing|writer|producer|specialist)|twitter|tiktok|youtube|video (editor|producer)/i,
  },
  {
    key: "ambassador",
    label: "Ambassadors",
    re: /ambassador|evangelist|advocacy|advocate/i,
  },
];

export const ROLE_LABEL: Record<RoleKey, string> = Object.fromEntries(
  ROLES.map((r) => [r.key, r.label]),
) as Record<RoleKey, string>;

/** Titles that are clearly outside the niche even if a keyword matches. */
const EXCLUDE =
  /engineer|developer|scientist|\bdesigner|devops|solidity|\brust\b|backend|front[- ]?end|full[- ]?stack|security|counsel|legal|lawyer|accountant|accounting|recruit|talent acquisition|\btrader\b|\bquant|data analyst|controller|\btax\b|payroll|compliance|\bkyc\b|\baml\b|architect|researcher/i;

/** Board category slugs that map onto the niche (used as a hint, title still decides). */
const TAG_HINTS: Record<string, RoleKey> = {
  marketing: "marketing",
  community: "community",
  "community-manager": "community",
  "social-media": "social",
  kol: "kol",
  ambassador: "ambassador",
};

/** A board tag alone is not enough for these generic titles. */
const TAG_FALLBACK_BLOCK = /product|enterprise|solutions|delivery|analyst|consultant|operations|support|finance|treasury/i;

export function classify(title: string, tags: string[] = []): RoleKey[] {
  if (!title || EXCLUDE.test(title)) return [];
  const found = new Set<RoleKey>();
  for (const r of ROLES) if (r.re.test(title)) found.add(r.key);
  if (found.size === 0 && !TAG_FALLBACK_BLOCK.test(title)) {
    for (const t of tags) {
      const hit = TAG_HINTS[t.toLowerCase()];
      if (hit) found.add(hit);
    }
  }
  return ROLES.map((r) => r.key).filter((k) => found.has(k));
}
