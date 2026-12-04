export type RoleKey =
  | "kol"
  | "partnerships"
  | "bd"
  | "marketing"
  | "growth"
  | "community"
  | "social"
  | "ambassador";

export type SourceKey = "ccj" | "cjl" | "w3c";

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  remote: boolean;
  url: string;
  source: SourceKey;
  /** ISO date when the board published it, or null when the feed has no date. */
  postedAt: string | null;
  roles: RoleKey[];
  /** Used only for ordering. */
  sortKey: number;
}

export interface SourceStatus {
  key: SourceKey;
  name: string;
  home: string;
  ok: boolean;
  count: number;
  /** false when the source needs setup (e.g. an API token) and is switched off. */
  enabled: boolean;
}

export interface JobsPayload {
  jobs: Job[];
  sources: SourceStatus[];
  fetchedAt: string;
}
