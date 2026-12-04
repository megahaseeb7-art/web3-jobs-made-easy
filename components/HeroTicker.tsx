"use client";

import { useEffect, useState } from "react";
import type { Job } from "@/lib/types";
import { age, isFresh } from "@/lib/time";

const SOURCE_SHORT = { ccj: "cryptocurrencyjobs", cjl: "cryptojobslist", w3c: "web3.career" } as const;

export default function HeroTicker({ jobs, fetchedAt }: { jobs: Job[]; fetchedAt: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);

  return (
    <aside className="ticker" aria-label="Newest roles">
      <div className="ticker-head">
        <span className="live-dot" aria-hidden="true" />
        <span className="ticker-title">Newest roles</span>
        <span className="ticker-updated">{now ? `updated ${age(fetchedAt, now)} ago` : ""}</span>
      </div>
      {jobs.length === 0 ? (
        <p className="ticker-empty">The boards are quiet right now. Use the board shortcuts below while the feed refreshes.</p>
      ) : (
        <ol className="ticker-list">
          {jobs.map((j, i) => (
            <li key={j.id} style={{ ["--i" as string]: i }}>
              <a href={j.url} target="_blank" className="ticker-row">
                <span className={`ticker-age${now && isFresh(j.postedAt, now) ? " is-fresh" : ""}`}>
                  {now ? age(j.postedAt, now) : ""}
                </span>
                <span className="ticker-job">
                  <span className="ticker-job-title">{j.title}</span>
                  <span className="ticker-job-co">
                    {j.company || "Company not listed"}
                    {j.remote ? <em className="remote-tag">Remote</em> : null}
                  </span>
                </span>
                <span className="ticker-src">{SOURCE_SHORT[j.source]}</span>
              </a>
            </li>
          ))}
        </ol>
      )}
    </aside>
  );
}
