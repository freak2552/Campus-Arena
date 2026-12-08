import Link from "next/link";
import {
  STATUS_LABELS,
  VISIBILITY_LABELS,
  type DoubtCard as DoubtCardData,
} from "@/lib/student/peer/types";

export default function PeerDoubtCard({ doubt }: { doubt: DoubtCardData }) {
  const offerText = `${doubt.offerCount} offer${doubt.offerCount === 1 ? "" : "s"}`;
  const myOfferText = doubt.myOfferStatus
    ? ` · your offer: ${doubt.myOfferStatus.toLowerCase()}`
    : "";

  return (
    <Link
      href={`/student/peer-to-peer/doubts/${doubt.id}`}
      className="block rounded-xl border border-slate-200 bg-white p-4 transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
          {doubt.subject}
        </span>
        <span>{VISIBILITY_LABELS[doubt.visibility]}</span>
        <span>· {STATUS_LABELS[doubt.status]}</span>
      </div>

      <h3 className="mt-2 font-semibold">{doubt.title}</h3>
      <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
        {doubt.description}
      </p>

      <p className="mt-2 text-xs text-slate-500">
        {doubt.authorName}
        {doubt.isMine ? " (you)" : ""} · {offerText}
        {myOfferText}
      </p>
    </Link>
  );
}
