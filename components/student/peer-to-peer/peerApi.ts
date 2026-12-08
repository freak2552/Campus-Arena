// Client-side calls to the Peer-to-Peer API.

import type { PeerLocation, PeerVisibility } from "@/lib/student/peer/rules";
import type { DoubtCard, DoubtDetail, XpSummary } from "@/lib/student/peer/types";

type Envelope = { success?: boolean; message?: string };

async function call<T extends object>(
  url: string,
  method: "GET" | "POST" = "GET",
  body?: unknown
): Promise<T> {
  const response = await fetch(url, {
    method,
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const data = (await response.json().catch(() => null)) as (Envelope & T) | null;

  if (!response.ok || !data?.success) {
    throw new Error(data?.message || "Something went wrong.");
  }

  return data;
}

export const fetchFeed = (view: "feed" | "mine") =>
  call<{ doubts: DoubtCard[] }>(`/api/student/peer/doubts?view=${view}`);

export const fetchXp = () => call<{ summary: XpSummary }>("/api/student/peer/me");

export const fetchDoubt = (doubtId: string) =>
  call<{ doubt: DoubtDetail }>(`/api/student/peer/doubts/${doubtId}`);

export const createDoubt = (input: {
  title: string;
  subject: string;
  description: string;
  visibility: PeerVisibility;
}) => call<{ id: number }>("/api/student/peer/doubts", "POST", input);

export const createOffer = (
  doubtId: number,
  input: { availableTime: string; location: PeerLocation }
) => call<{ id: number }>(`/api/student/peer/doubts/${doubtId}/offers`, "POST", input);

export const acceptOffer = (offerId: number) =>
  call<object>(`/api/student/peer/offers/${offerId}/accept`, "POST");

export const setDoubtStatus = (doubtId: number, status: "SOLVED" | "CLOSED") =>
  call<object>(`/api/student/peer/doubts/${doubtId}/status`, "POST", { status });

export const submitFeedback = (
  doubtId: number,
  input: { rating: number; comment: string }
) => call<object>(`/api/student/peer/doubts/${doubtId}/feedback`, "POST", input);
