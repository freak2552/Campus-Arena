"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import PeerDoubtCard from "./PeerDoubtCard";
import { fetchFeed, fetchXp } from "./peerApi";
import type { DoubtCard, XpSummary } from "@/lib/student/peer/types";

type PeerFeedProps = { view: "feed" | "mine" };

// Lists doubts: "feed" shows doubts from other students you can help with,
// "mine" shows the doubts you asked.
export default function PeerFeed({ view }: PeerFeedProps) {
  const [doubts, setDoubts] = useState<DoubtCard[] | null>(null);
  const [summary, setSummary] = useState<XpSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [feed, xp] = await Promise.all([
        fetchFeed(view),
        view === "feed" ? fetchXp() : Promise.resolve(null),
      ]);
      setDoubts(feed.doubts);
      setSummary(xp ? xp.summary : null);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load doubts.");
    }
  }, [view]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <section className="space-y-5">
      {view === "feed" && summary && <XpStrip summary={summary} />}

      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">
            {view === "feed" ? "Doubts you can help with" : "Doubts you asked"}
          </h1>
          <p className="text-sm text-slate-500">
            {view === "feed"
              ? "Students in your college who are stuck on something."
              : "Review offers, arrange a session and mark your doubt solved."}
          </p>
        </div>

        <Link
          href="/student/peer-to-peer/ask"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <Plus size={16} />
          Ask
        </Link>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {doubts === null && !error && <p className="text-sm text-slate-500">Loading...</p>}

      {doubts && doubts.length === 0 && (
        <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
          Nothing here yet.
        </p>
      )}

      <div className="grid gap-3">
        {doubts?.map((doubt) => (
          <PeerDoubtCard key={doubt.id} doubt={doubt} />
        ))}
      </div>
    </section>
  );
}

function XpStrip({ summary }: { summary: XpSummary }) {
  const items = [
    { label: "XP", value: String(summary.xp) },
    { label: "Level", value: String(summary.level) },
    { label: "Students helped", value: String(summary.helpsGiven) },
    { label: "Doubts solved", value: String(summary.doubtsSolvedAsHelper) },
    {
      label: "Average rating",
      value:
        summary.averageRating === null
          ? "None yet"
          : `${summary.averageRating.toFixed(1)} (${summary.ratingCount})`,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
        >
          <p className="text-xs text-slate-500">{item.label}</p>
          <p className="mt-1 text-lg font-bold">{item.value}</p>
        </div>
      ))}
    </div>
  );
}
