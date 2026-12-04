"use client";

import { useEffect, useState } from "react";
import { load, save } from "@/lib/storage";

const KEY = "wjme:dms";
const GOAL = 10;

const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function DmTracker() {
  const [log, setLog] = useState<Record<string, number>>({});
  const [today, setToday] = useState<string | null>(null);

  useEffect(() => {
    setLog(load<Record<string, number>>(KEY, {}));
    setToday(dayKey(new Date()));
  }, []);

  const count = today ? log[today] ?? 0 : 0;

  const week = (() => {
    if (!today) return 0;
    let sum = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      sum += log[dayKey(d)] ?? 0;
    }
    return sum;
  })();

  const change = (delta: number) => {
    if (!today) return;
    const next = { ...log, [today]: Math.max(0, (log[today] ?? 0) + delta) };
    setLog(next);
    save(KEY, next);
  };

  const pct = Math.min(100, Math.round((count / GOAL) * 100));

  return (
    <div className="dm-tracker">
      <div className="dm-top">
        <p className="dm-count">
          <strong>{count}</strong> of {GOAL} cold DMs sent today
        </p>
        <p className="dm-week">{week} in the last 7 days</p>
      </div>
      <div
        className="dm-bar"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={GOAL}
        aria-valuenow={Math.min(count, GOAL)}
        aria-label="Cold DMs sent today"
      >
        <span style={{ width: `${pct}%` }} />
      </div>
      <div className="dm-actions">
        <button type="button" className="btn btn-apply" onClick={() => change(1)}>
          Log a DM
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => change(-1)} disabled={count === 0}>
          Undo
        </button>
      </div>
      <p className="dm-note">Kept in this browser only. Nobody else sees it.</p>
    </div>
  );
}
