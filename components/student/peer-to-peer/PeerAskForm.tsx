"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createDoubt } from "./peerApi";
import { LIMITS } from "@/lib/student/peer/rules";
import { PEER_VISIBILITIES, type PeerVisibility } from "@/lib/student/peer/rules";
import { VISIBILITY_LABELS } from "@/lib/student/peer/types";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900";

export default function PeerAskForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<PeerVisibility>("COLLEGE_WIDE");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const { id } = await createDoubt({ title, subject, description, visibility });
      router.push(`/student/peer-to-peer/doubts/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not post your doubt.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="text-xl font-bold">Ask a doubt</h1>
        <p className="text-sm text-slate-500">
          Describe what you are stuck on. Students who know the topic can offer to help.
        </p>
      </div>

      <label className="block space-y-1.5">
        <span className="text-sm font-medium">Title</span>
        <input
          className={inputClass}
          value={title}
          maxLength={LIMITS.titleMax}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Normalization up to 3NF"
          required
        />
      </label>

      <label className="block space-y-1.5">
        <span className="text-sm font-medium">Subject</span>
        <input
          className={inputClass}
          value={subject}
          maxLength={LIMITS.subjectMax}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="e.g. DBMS"
          required
        />
      </label>

      <label className="block space-y-1.5">
        <span className="text-sm font-medium">What are you struggling with?</span>
        <textarea
          className={`${inputClass} min-h-32`}
          value={description}
          maxLength={LIMITS.descriptionMax}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
      </label>

      <label className="block space-y-1.5">
        <span className="text-sm font-medium">Who can see this?</span>
        <select
          className={inputClass}
          value={visibility}
          onChange={(e) => setVisibility(e.target.value as PeerVisibility)}
        >
          {PEER_VISIBILITIES.map((option) => (
            <option key={option} value={option}>
              {VISIBILITY_LABELS[option]}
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
        {submitting ? "Posting..." : "Post doubt"}
      </button>
    </form>
  );
}
