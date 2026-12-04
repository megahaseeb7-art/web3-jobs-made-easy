"use client";

import { useEffect, useMemo, useState } from "react";
import type { Job, RoleKey, SourceKey, SourceStatus } from "@/lib/types";
import { ROLES, ROLE_LABEL } from "@/lib/classify";
import { age, isFresh, locText } from "@/lib/time";
import { load, save } from "@/lib/storage";
import { linkedinPeople, xPeople } from "@/lib/links";
import { Check, People, Search, Star, XLogo } from "./Icons";

type View = "all" | "saved" | "applied";
const PAGE = 30;
const SOURCE_SHORT: Record<SourceKey, string> = { ccj: "cryptocurrencyjobs", cjl: "cryptojobslist", w3c: "web3.career" };

export default function JobScreener({ jobs, sources }: { jobs: Job[]; sources: SourceStatus[] }) {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<RoleKey | "all">("all");
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [source, setSource] = useState<SourceKey | "all">("all");
  const [view, setView] = useState<View>("all");
  const [limit, setLimit] = useState(PAGE);
  const [saved, setSaved] = useState<string[]>([]);
  const [applied, setApplied] = useState<string[]>([]);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setSaved(load<string[]>("wjme:saved", []));
    setApplied(load<string[]>("wjme:applied", []));
    setNow(Date.now());
  }, []);

  const toggle = (list: string[], id: string, key: string, set: (v: string[]) => void) => {
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    set(next);
    save(key, next);
  };

  const liveSources = sources.filter((s) => s.enabled && s.count > 0);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: jobs.length };
    for (const j of jobs) for (const r of j.roles) c[r] = (c[r] ?? 0) + 1;
    return c;
  }, [jobs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs.filter((j) => {
      if (view === "saved" && !saved.includes(j.id)) return false;
      if (view === "applied" && !applied.includes(j.id)) return false;
      if (role !== "all" && !j.roles.includes(role)) return false;
      if (remoteOnly && !j.remote) return false;
      if (source !== "all" && j.source !== source) return false;
      if (q && !`${j.title} ${j.company} ${j.location}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [jobs, query, role, remoteOnly, source, view, saved, applied]);

  const isFiltered = query !== "" || role !== "all" || remoteOnly || source !== "all" || view !== "all";
  const clearAll = () => {
    setQuery("");
    setRole("all");
    setRemoteOnly(false);
    setSource("all");
    setView("all");
    setLimit(PAGE);
  };

  const shown = filtered.slice(0, limit);

  return (
    <div className="screener">
      <div className="toolbar">
        <label className="search">
          <Search />
          <span className="sr-only">Search roles</span>
          <input
            type="search"
            placeholder="Search title, company or location"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(PAGE);
            }}
          />
        </label>

        <div className="toolbar-right">
          <label className="switch">
            <input
              type="checkbox"
              checked={remoteOnly}
              onChange={(e) => {
                setRemoteOnly(e.target.checked);
                setLimit(PAGE);
              }}
            />
            <span className="switch-track" aria-hidden="true" />
            Remote only
          </label>

          <label className="select">
            <span className="sr-only">Source</span>
            <select
              value={source}
              onChange={(e) => {
                setSource(e.target.value as SourceKey | "all");
                setLimit(PAGE);
              }}
            >
              <option value="all">All sources</option>
              {liveSources.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>

          <div className="segmented" role="group" aria-label="Show">
            {(
              [
                ["all", "All"],
                ["saved", `Saved ${saved.length}`],
                ["applied", `Applied ${applied.length}`],
              ] as [View, string][]
            ).map(([v, label]) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => {
                  setView(v);
                  setLimit(PAGE);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="chips" role="group" aria-label="Filter by role">
        <button type="button" className="chip" aria-pressed={role === "all"} onClick={() => setRole("all")}>
          All roles <span className="chip-count">{counts.all ?? 0}</span>
        </button>
        {ROLES.map((r) => (
          <button
            key={r.key}
            type="button"
            className="chip"
            aria-pressed={role === r.key}
            disabled={!counts[r.key]}
            onClick={() => {
              setRole(r.key);
              setLimit(PAGE);
            }}
          >
            {r.label} <span className="chip-count">{counts[r.key] ?? 0}</span>
          </button>
        ))}
      </div>

      <div className="results-bar" aria-live="polite">
        <span>
          {filtered.length} {filtered.length === 1 ? "role" : "roles"}
        </span>
        {isFiltered ? (
          <button type="button" className="link-btn" onClick={clearAll}>
            Clear filters
          </button>
        ) : null}
      </div>

      {shown.length === 0 ? (
        <div className="empty">
          {view === "saved" ? (
            <p>Nothing saved yet. Tap the star on any role to keep it here.</p>
          ) : view === "applied" ? (
            <p>No applications marked yet. Tap the tick after you apply so you never apply twice.</p>
          ) : (
            <p>No roles match these filters. Clear a filter, or use the board shortcuts below to search further.</p>
          )}
          {isFiltered ? (
            <button type="button" className="btn btn-ghost" onClick={clearAll}>
              Clear filters
            </button>
          ) : null}
        </div>
      ) : (
        <ul className="rows">
          {shown.map((j) => {
            const isSaved = saved.includes(j.id);
            const isApplied = applied.includes(j.id);
            return (
              <li key={j.id} className={`row${isApplied ? " is-applied" : ""}`}>
                <span className={`row-age${now && isFresh(j.postedAt, now) ? " is-fresh" : ""}`}>
                  {now ? age(j.postedAt, now) : ""}
                </span>
                <div className="row-main">
                  <a className="row-title" href={j.url} target="_blank">
                    {j.title}
                  </a>
                  <span className="row-co">{j.company || "Company not listed"}</span>
                </div>
                <div className="row-roles">
                  {j.roles.slice(0, 2).map((r) => (
                    <span key={r} className="tag">
                      {ROLE_LABEL[r]}
                    </span>
                  ))}
                </div>
                <div className="row-loc">
                  {j.remote ? <span className="remote-tag">Remote</span> : null}
                  <span className="row-loc-text">{locText(j.location, j.remote)}</span>
                </div>
                <span className="row-src">{SOURCE_SHORT[j.source]}</span>
                <div className="row-actions">
                  <a className="btn btn-apply" href={j.url} target="_blank">
                    Apply
                  </a>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-pressed={isSaved}
                    aria-label={isSaved ? "Remove from saved" : "Save role"}
                    title={isSaved ? "Saved" : "Save"}
                    onClick={() => toggle(saved, j.id, "wjme:saved", setSaved)}
                  >
                    <Star filled={isSaved} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-pressed={isApplied}
                    aria-label={isApplied ? "Unmark as applied" : "Mark as applied"}
                    title={isApplied ? "Applied" : "Mark as applied"}
                    onClick={() => toggle(applied, j.id, "wjme:applied", setApplied)}
                  >
                    <Check />
                  </button>
                  {j.company ? (
                    <>
                      <a
                        className="icon-btn"
                        href={xPeople(j.company)}
                        target="_blank"
                        aria-label={`Find the ${j.company} team on X`}
                        title="Find the team on X"
                      >
                        <XLogo />
                      </a>
                      <a
                        className="icon-btn"
                        href={linkedinPeople(j.company)}
                        target="_blank"
                        aria-label={`Find ${j.company} marketing people on LinkedIn`}
                        title="Find the team on LinkedIn"
                      >
                        <People />
                      </a>
                    </>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {filtered.length > shown.length ? (
        <div className="more">
          <button type="button" className="btn btn-ghost" onClick={() => setLimit((l) => l + PAGE)}>
            Show {Math.min(PAGE, filtered.length - shown.length)} more
          </button>
        </div>
      ) : null}

      <p className="sources-line">
        Pulled from{" "}
        {sources
          .filter((s) => s.enabled)
          .map((s, i, arr) => (
            <span key={s.key}>
              <a href={s.home} target="_blank">
                {s.name}
              </a>{" "}
              ({s.ok ? `${s.count} roles` : "not responding, retrying soon"})
              {i < arr.length - 1 ? ", " : ""}
            </span>
          ))}
        . Refreshed every 30 minutes. Saved and applied marks stay in this browser only.
      </p>
    </div>
  );
}
