// Shapes sent between the Peer-to-Peer API and its pages, plus display labels.
// Safe to import from client components (no database code here).

import type { PeerLocation, PeerVisibility } from "./rules";

export type PeerDoubtStatus = "OPEN" | "IN_SESSION" | "SOLVED" | "CLOSED";
export type PeerOfferStatus = "PENDING" | "ACCEPTED" | "DECLINED";

// One row in the feed or in "My doubts"
export type DoubtCard = {
  id: number;
  title: string;
  subject: string;
  description: string;
  visibility: PeerVisibility;
  status: PeerDoubtStatus;
  authorName: string;
  isMine: boolean;
  offerCount: number;
  myOfferStatus: PeerOfferStatus | null;
};

export type OfferView = {
  id: number;
  helperName: string;
  availableTime: string;
  location: PeerLocation;
  status: PeerOfferStatus;
  isMine: boolean;
};

export type DoubtDetail = {
  id: number;
  title: string;
  subject: string;
  description: string;
  visibility: PeerVisibility;
  status: PeerDoubtStatus;
  authorName: string;
  isMine: boolean;
  // The asker sees every offer; anyone else sees only their own
  offers: OfferView[];
  feedback: { rating: number; comment: string | null } | null;
  canOffer: boolean;
  canGiveFeedback: boolean;
};

export type XpSummary = {
  xp: number;
  level: number;
  helpsGiven: number;
  doubtsSolvedAsHelper: number;
  doubtsAsked: number;
  averageRating: number | null;
  ratingCount: number;
};

export const VISIBILITY_LABELS: Record<PeerVisibility, string> = {
  SAME_SEMESTER: "Same semester",
  SENIOR_STUDENTS: "Senior students",
  COLLEGE_WIDE: "College-wide",
};

export const LOCATION_LABELS: Record<PeerLocation, string> = {
  LIBRARY: "Library",
  CLASSROOM: "Classroom",
  LAB: "Lab",
  OTHER: "Other",
};

export const STATUS_LABELS: Record<PeerDoubtStatus, string> = {
  OPEN: "Open",
  IN_SESSION: "Session arranged",
  SOLVED: "Solved",
  CLOSED: "Closed",
};
