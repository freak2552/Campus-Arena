// Read-only Peer-to-Peer queries. Everything returned here has already passed
// the visibility rules, so API routes can send it straight to the client.

import { prisma } from "@/lib/prisma";
import { requireStudentContext } from "@/lib/student/courses";
import {
  canViewDoubt,
  levelFromXp,
  PeerError,
  type DoubtAccess,
  type PeerViewer,
  type PeerVisibility,
} from "./rules";
import type {
  DoubtCard,
  DoubtDetail,
  PeerDoubtStatus,
  PeerOfferStatus,
  XpSummary,
} from "./types";

// Author fields needed for visibility checks and for showing the asker's name
export const authorSelect = {
  id: true,
  fullName: true,
  collegeId: true,
  studentAcademicProfile: {
    select: {
      departmentId: true,
      semesterId: true,
      semester: { select: { number: true } },
    },
  },
} as const;

export type AuthorRow = {
  id: number;
  fullName: string;
  collegeId: number | null;
  studentAcademicProfile: {
    departmentId: number;
    semesterId: number;
    semester: { number: number };
  } | null;
};

export function toAccess(doubt: {
  authorId: number;
  visibility: PeerVisibility;
  author: AuthorRow;
}): DoubtAccess {
  const profile = doubt.author.studentAcademicProfile;

  return {
    authorId: doubt.authorId,
    visibility: doubt.visibility,
    authorCollegeId: doubt.author.collegeId,
    authorProfile: profile
      ? {
          departmentId: profile.departmentId,
          semesterId: profile.semesterId,
          semesterNumber: profile.semester.number,
        }
      : null,
  };
}

/** The logged-in student, with the semester number the rules need. */
export async function getPeerViewer(): Promise<PeerViewer> {
  const ctx = await requireStudentContext();

  const semester = await prisma.semester.findUnique({
    where: { id: ctx.profile.semesterId },
    select: { number: true },
  });

  if (!semester) throw new Error("PROFILE_REQUIRED");

  return {
    userId: ctx.user.id,
    collegeId: ctx.collegeId,
    departmentId: ctx.profile.departmentId,
    semesterId: ctx.profile.semesterId,
    semesterNumber: semester.number,
  };
}

const listSelect = {
  id: true,
  authorId: true,
  title: true,
  subject: true,
  description: true,
  visibility: true,
  status: true,
  author: { select: authorSelect },
  offers: { select: { helperId: true, status: true } },
} as const;

type DoubtListRow = {
  id: number;
  authorId: number;
  title: string;
  subject: string;
  description: string;
  visibility: PeerVisibility;
  status: PeerDoubtStatus;
  author: AuthorRow;
  offers: { helperId: number; status: PeerOfferStatus }[];
};

function toCard(row: DoubtListRow, viewerId: number): DoubtCard {
  const mine = row.offers.find((offer) => offer.helperId === viewerId);

  return {
    id: row.id,
    title: row.title,
    subject: row.subject,
    description: row.description,
    visibility: row.visibility,
    status: row.status,
    authorName: row.author.fullName,
    isMine: row.authorId === viewerId,
    offerCount: row.offers.length,
    myOfferStatus: mine ? mine.status : null,
  };
}

/** Open doubts from other students that this viewer is allowed to see. */
export async function listFeed(viewer: PeerViewer): Promise<DoubtCard[]> {
  const rows: DoubtListRow[] = await prisma.peerDoubt.findMany({
    where: {
      status: "OPEN",
      authorId: { not: viewer.userId },
      author: { collegeId: viewer.collegeId },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: listSelect,
  });

  return rows
    .filter((row) => canViewDoubt(viewer, toAccess(row)))
    .map((row) => toCard(row, viewer.userId));
}

/** Every doubt this viewer has asked, whatever its status. */
export async function listMine(viewer: PeerViewer): Promise<DoubtCard[]> {
  const rows: DoubtListRow[] = await prisma.peerDoubt.findMany({
    where: { authorId: viewer.userId },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: listSelect,
  });

  return rows.map((row) => toCard(row, viewer.userId));
}

/** One doubt with its offers. Hidden from students who cannot see it (404). */
export async function getDoubtDetail(
  viewer: PeerViewer,
  doubtId: number
): Promise<DoubtDetail> {
  const row = await prisma.peerDoubt.findUnique({
    where: { id: doubtId },
    select: {
      id: true,
      authorId: true,
      title: true,
      subject: true,
      description: true,
      visibility: true,
      status: true,
      author: { select: authorSelect },
      offers: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          availableTime: true,
          location: true,
          status: true,
          helperId: true,
          helper: { select: { fullName: true } },
        },
      },
      feedback: { select: { rating: true, comment: true } },
    },
  });

  if (!row || !canViewDoubt(viewer, toAccess(row))) {
    throw new PeerError(404, "Doubt not found.");
  }

  const isAuthor = row.authorId === viewer.userId;
  const visibleOffers = isAuthor
    ? row.offers
    : row.offers.filter((offer) => offer.helperId === viewer.userId);
  const hasAcceptedOffer = row.offers.some((offer) => offer.status === "ACCEPTED");
  const alreadyOffered = row.offers.some((offer) => offer.helperId === viewer.userId);

  return {
    id: row.id,
    title: row.title,
    subject: row.subject,
    description: row.description,
    visibility: row.visibility,
    status: row.status,
    authorName: row.author.fullName,
    isMine: isAuthor,
    offers: visibleOffers.map((offer) => ({
      id: offer.id,
      helperName: offer.helper.fullName,
      availableTime: offer.availableTime,
      location: offer.location,
      status: offer.status,
      isMine: offer.helperId === viewer.userId,
    })),
    feedback: row.feedback ?? null,
    canOffer: !isAuthor && row.status === "OPEN" && !alreadyOffered,
    canGiveFeedback:
      isAuthor && row.status === "SOLVED" && row.feedback === null && hasAcceptedOffer,
  };
}

/** XP, level and contribution stats for the student's profile strip. */
export async function getXpSummary(userId: number): Promise<XpSummary> {
  const [points, helpsGiven, doubtsSolvedAsHelper, doubtsAsked, ratings] =
    await Promise.all([
      prisma.peerXpEvent.aggregate({ where: { userId }, _sum: { points: true } }),
      prisma.peerXpEvent.count({ where: { userId, reason: "HELP_GIVEN" } }),
      prisma.peerXpEvent.count({ where: { userId, reason: "DOUBT_SOLVED" } }),
      prisma.peerDoubt.count({ where: { authorId: userId } }),
      prisma.peerFeedback.aggregate({
        where: { helperId: userId },
        _avg: { rating: true },
        _count: { _all: true },
      }),
    ]);

  const xp = points._sum.points ?? 0;

  return {
    xp,
    level: levelFromXp(xp),
    helpsGiven,
    doubtsSolvedAsHelper,
    doubtsAsked,
    averageRating: ratings._avg.rating,
    ratingCount: ratings._count._all,
  };
}
