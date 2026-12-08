"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Check } from "lucide-react";
import PeerFeedbackForm from "./PeerFeedbackForm";
import PeerOfferForm from "./PeerOfferForm";
import { acceptOffer, fetchDoubt, setDoubtStatus } from "./peerApi";
import {
  LOCATION_LABELS,
  STATUS_LABELS,
  VISIBILITY_LABELS,
  type DoubtDetail,
} from "@/lib/student/peer/types";

const buttonClass =
  "rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:hover:bg-slate-800";

export default function PeerDoubtDetail({ doubtId }: { doubtId: string }) {
  const [doubt, setDoubt] = useState<DoubtDetail | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await fetchDoubt(doubtId);
      setDoubt(data.doubt);
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Could not load this doubt.");
    }
  }, [doubtId]);

  useEffect(() => {
    load();
  }, [load]);

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setActionError(null);
    try {
      await action();
      await load();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  if (loadError) {
    return (
      <p role="alert" className="text-sm text-red-600">
        {loadError}
      </p>
    );
  }

  if (!doubt) return <p className="text-sm text-slate-500">Loading...</p>;

  const isOpen = doubt.status === "OPEN" || doubt.status === "IN_SESSION";
  const canAccept = doubt.isMine && doubt.status === "OPEN";

  return (
    <article className="space-y-6">
      <Link
        href="/student/peer-to-peer"
        className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900 dark:hover:text-white"
      >
        <ArrowLeft size={16} />
        Back
      </Link>

      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap gap-2 text-xs text-slate-500">
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            {doubt.subject}
          </span>
          <span>{VISIBILITY_LABELS[doubt.visibility]}</span>
          <span>· {STATUS_LABELS[doubt.status]}</span>
        </div>

        <h1 className="text-xl font-bold">{doubt.title}</h1>
        <p className="text-xs text-slate-500">
          Asked by {doubt.authorName}
          {doubt.isMine ? " (you)" : ""}
        </p>
        <p className="whitespace-pre-wrap text-sm leading-6">{doubt.description}</p>

        {doubt.isMine && isOpen && (
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => run(() => setDoubtStatus(doubt.id, "SOLVED"))}
              className={buttonClass}
            >
              Mark solved
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => run(() => setDoubtStatus(doubt.id, "CLOSED"))}
              className={buttonClass}
            >
              Close
            </button>
          </div>
        )}
      </div>

      <section className="space-y-3">
        <h2 className="font-semibold">{doubt.isMine ? "Offers to help" : "Your offer"}</h2>

        {doubt.offers.length === 0 && (
          <p className="text-sm text-slate-500">
            {doubt.isMine ? "No one has offered help yet." : "You have not offered help yet."}
          </p>
        )}

        {doubt.offers.map((offer) => (
          <div
            key={offer.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="text-sm">
              <p className="font-semibold">
                {offer.helperName}
                {offer.isMine ? " (you)" : ""}
              </p>
              <p className="text-slate-500">
                {offer.availableTime} · {LOCATION_LABELS[offer.location]} · {offer.status.toLowerCase()}
              </p>
            </div>

            {canAccept && offer.status === "PENDING" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => run(() => acceptOffer(offer.id))}
                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                Accept
              </button>
            )}

            {offer.status === "ACCEPTED" && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <Check size={14} />
                Session arranged
              </span>
            )}
          </div>
        ))}
      </section>

      {doubt.canOffer && <PeerOfferForm doubtId={doubt.id} onDone={load} />}

      {doubt.canGiveFeedback && <PeerFeedbackForm doubtId={doubt.id} onDone={load} />}

      {doubt.feedback && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm dark:border-slate-800 dark:bg-slate-900">
          Rated {doubt.feedback.rating}/5
          {doubt.feedback.comment ? `: ${doubt.feedback.comment}` : ""}
        </div>
      )}

      {actionError && (
        <p role="alert" className="text-sm text-red-600">
          {actionError}
        </p>
      )}
    </article>
  );
}
