"use client";

import { useState, type FormEvent } from "react";
import { createOffer } from "./peerApi";
import { LIMITS, PEER_LOCATIONS, type PeerLocation } from "@/lib/student/peer/rules";
import { LOCATION_LABELS } from "@/lib/student/peer/types";

type PeerOfferFormProps = { doubtId: number; onDone: () => void };

// "I Can Help": the helper proposes a time and a place
export default function PeerOfferForm({ doubtId, onDone }: PeerOfferFormProps) {
  const [availableTime, setAvailableTime] = useState("");
  const [location, setLocation] = useState<PeerLocation>("LIBRARY");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await createOffer(doubtId, { availableTime, location });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your offer.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
    >
      <h2 className="font-semibold">I can help</h2>

      <label className="block space-y-1.5">
        <span className="text-sm font-medium">When are you free?</span>
        <input
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          value={availableTime}
          maxLength={LIMITS.availableTimeMax}
          onChange={(e) => setAvailableTime(e.target.value)}
          placeholder="e.g. Today after 4 PM"
          required
        />
      </label>

      <label className="block space-y-1.5">
        <span className="text-sm font-medium">Where would you meet?</span>
        <select
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          value={location}
          onChange={(e) => setLocation(e.target.value as PeerLocation)}
        >
          {PEER_LOCATIONS.map((option) => (
            <option key={option} value={option}>
              {LOCATION_LABELS[option]}
            </option>
          ))}
        </select>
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
        {submitting ? "Sending..." : "Send offer"}
      </button>
    </form>
  );
}
