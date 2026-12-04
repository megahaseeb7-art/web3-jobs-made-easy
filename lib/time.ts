/** Short relative age, e.g. "45m", "5h", "3d", "Nov 20". */
export function age(iso: string | null, now: number): string {
  if (!iso) return "recent";
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return "recent";
  const mins = Math.max(0, Math.round((now - t) / 60000));
  if (mins < 60) return `${Math.max(1, mins)}m`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.round(hrs / 24);
  if (days < 14) return `${days}d`;
  return new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function isFresh(iso: string | null, now: number): boolean {
  if (!iso) return false;
  const t = Date.parse(iso);
  return !Number.isNaN(t) && now - t < 48 * 3600 * 1000;
}

/** Location text to show next to a "Remote" badge, without repeating the word. */
export function locText(location: string, remote: boolean): string {
  if (!remote) return location;
  return location
    .replace(/^\s*remote\b\s*[-,:(]?\s*/i, "")
    .replace(/\)\s*$/, "")
    .trim();
}
