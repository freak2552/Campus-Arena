"use client";

import { useState, type FormEvent } from "react";
import { submitFeedback } from "./peerApi";
import { LIMITS } from "@/lib/student/peer/rules";

type PeerFeedbackFormProps = { doubtId: number; onDone: () => void };

const RATINGS = [1, 2, 3, 4, 5];

// The asker rates the helper once the doubt is solved
export default function PeerFeedbackForm({ doubtId, onDone }: PeerFeedbackFormProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (rating === 0) {
      setError("Pick a rating from 1 to 5.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await submitFeedback(doubtId, { rating, comment });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save your feedback.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
    >
      <h2 className="font-semibold">How was the session?</h2>

      <div className="flex gap-2">
        {RATINGS.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setRating(value)}
            aria-pressed={rating === value}
            className={`h-10 w-10 rounded-lg border text-sm font-semibold ${
              rating === value
                ? "border-emerald-600 bg-emerald-600 text-white"
                : "border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            }`}
          >
            {value}
          </button>
        ))}
      </div>

      <label className="block space-y-1.5">
        <span className="text-sm font-medium">Comment (optional)</span>
        <textarea
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          value={comment}
          maxLength={LIMITS.commentMax}
          onChange={(e) => setComment(e.target.value)}
        />
      </label>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
      >
        {submitting ? "Saving..." : "Submit feedback"}
      </button>
    </form>
  );
}
