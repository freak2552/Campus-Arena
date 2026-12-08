// Peer-to-Peer writes. Each function checks the rules first, then changes the
// database. Multi-step changes run in a transaction so XP and statuses never drift.

import { prisma } from "@/lib/prisma";
import {
  canViewDoubt,
  MAX_HELP_XP_PER_DAY,
  PEER_XP,
  PeerError,
  POSITIVE_RATING_MIN,
  type PeerViewer,
  type PeerVisibility,
} from "./rules";
import { authorSelect, toAccess } from "./queries";
import type { NewDoubt, NewFeedback, NewOffer, StatusChange } from "./validation";

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { code?: unknown }).code === "P2002"
  );
}

/** Loads a doubt the viewer may see, or throws 404. */
async function loadVisibleDoubt(viewer: PeerViewer, doubtId: number) {
  const doubt = await prisma.peerDoubt.findUnique({
    where: { id: doubtId },
    select: {
      id: true,
      authorId: true,
      status: true,
      visibility: true,
      author: { select: authorSelect },
    },
  });

  if (!doubt || !canViewDoubt(viewer, toAccess(doubt))) {
    throw new PeerError(404, "Doubt not found.");
  }

  return doubt;
}

export async function createDoubt(viewer: PeerViewer, input: NewDoubt): Promise<number> {
  const doubt = await prisma.peerDoubt.create({
    data: {
      title: input.title,
      subject: input.subject,
      description: input.description,
      visibility: input.visibility as PeerVisibility,
      authorId: viewer.userId,
    },
    select: { id: true },
  });

  return doubt.id;
}

/** "I Can Help". One offer per helper per doubt. */
export async function createOffer(
  viewer: PeerViewer,
  doubtId: number,
  input: NewOffer
): Promise<number> {
  const doubt = await loadVisibleDoubt(viewer, doubtId);

  if (doubt.authorId === viewer.userId) {
    throw new PeerError(400, "You cannot offer help on your own doubt.");
  }
  if (doubt.status !== "OPEN") {
    throw new PeerError(409, "This doubt is no longer open for offers.");
  }

  try {
    const offer = await prisma.peerOffer.create({
      data: {
        doubtId,
        helperId: viewer.userId,
        availableTime: input.availableTime,
        location: input.location,
      },
      select: { id: true },
    });

    return offer.id;
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new PeerError(409, "You have already offered help on this doubt.");
    }
    throw error;
  }
}

/**
 * The asker accepts one offer. The doubt moves to IN_SESSION, the other offers
 * are declined, and the helper earns HELP_GIVEN XP (subject to the daily cap).
 */
export async function acceptOffer(viewer: PeerViewer, offerId: number): Promise<void> {
  const offer = await prisma.peerOffer.findUnique({
    where: { id: offerId },
    select: {
      id: true,
      status: true,
      helperId: true,
      doubt: { select: { id: true, authorId: true, status: true } },
    },
  });

  if (!offer) throw new PeerError(404, "Offer not found.");
  if (offer.doubt.authorId !== viewer.userId) {
    throw new PeerError(403, "Only the person who asked can accept an offer.");
  }
  if (offer.doubt.status !== "OPEN" || offer.status !== "PENDING") {
    throw new PeerError(409, "This offer can no longer be accepted.");
  }

  const doubtId = offer.doubt.id;

  await prisma.$transaction(async (tx) => {
    // Only one accept can move the doubt from OPEN to IN_SESSION
    const claimed = await tx.peerDoubt.updateMany({
      where: { id: doubtId, status: "OPEN" },
      data: { status: "IN_SESSION" },
    });
    if (claimed.count === 0) {
      throw new PeerError(409, "This doubt already has a session arranged.");
    }

    await tx.peerOffer.update({
      where: { id: offer.id },
      data: { status: "ACCEPTED" },
    });

    await tx.peerOffer.updateMany({
      where: { doubtId, id: { not: offer.id }, status: "PENDING" },
      data: { status: "DECLINED" },
    });

    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const helpedToday = await tx.peerXpEvent.count({
      where: { userId: offer.helperId, reason: "HELP_GIVEN", createdAt: { gte: since } },
    });

    if (helpedToday < MAX_HELP_XP_PER_DAY) {
      await tx.peerXpEvent.createMany({
        data: [
          {
            userId: offer.helperId,
            doubtId,
            reason: "HELP_GIVEN",
            points: PEER_XP.HELP_GIVEN,
          },
        ],
        skipDuplicates: true,
      });
    }
  });
}

/** The asker marks the doubt SOLVED (helper earns XP) or CLOSED (no XP). */
export async function setDoubtStatus(
  viewer: PeerViewer,
  doubtId: number,
  next: StatusChange
): Promise<void> {
  const doubt = await prisma.peerDoubt.findUnique({
    where: { id: doubtId },
    select: {
      id: true,
      authorId: true,
      status: true,
      offers: { where: { status: "ACCEPTED" }, select: { helperId: true }, take: 1 },
    },
  });

  if (!doubt) throw new PeerError(404, "Doubt not found.");
  if (doubt.authorId !== viewer.userId) {
    throw new PeerError(403, "Only the person who asked can change this doubt.");
  }
  if (doubt.status === "SOLVED" || doubt.status === "CLOSED") {
    throw new PeerError(409, "This doubt is already finished.");
  }

  const helperId = doubt.offers[0]?.helperId;

  await prisma.$transaction(async (tx) => {
    const changed = await tx.peerDoubt.updateMany({
      where: { id: doubtId, status: { in: ["OPEN", "IN_SESSION"] } },
      data: { status: next },
    });
    if (changed.count === 0) {
      throw new PeerError(409, "This doubt is already finished.");
    }

    if (next === "SOLVED" && helperId !== undefined) {
      await tx.peerXpEvent.createMany({
        data: [
          {
            userId: helperId,
            doubtId,
            reason: "DOUBT_SOLVED",
            points: PEER_XP.DOUBT_SOLVED,
          },
        ],
        skipDuplicates: true,
      });
    }
  });
}

/** The asker rates the helper once the doubt is solved. */
export async function submitFeedback(
  viewer: PeerViewer,
  doubtId: number,
  input: NewFeedback
): Promise<void> {
  const doubt = await prisma.peerDoubt.findUnique({
    where: { id: doubtId },
    select: {
      id: true,
      authorId: true,
      status: true,
      offers: { where: { status: "ACCEPTED" }, select: { helperId: true }, take: 1 },
    },
  });

  if (!doubt) throw new PeerError(404, "Doubt not found.");
  if (doubt.authorId !== viewer.userId) {
    throw new PeerError(403, "Only the person who asked can rate the session.");
  }
  if (doubt.status !== "SOLVED") {
    throw new PeerError(409, "You can rate the session once the doubt is marked solved.");
  }

  const helperId = doubt.offers[0]?.helperId;
  if (helperId === undefined) {
    throw new PeerError(409, "There was no helper to rate for this doubt.");
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.peerFeedback.create({
        data: {
          doubtId,
          helperId,
          rating: input.rating,
          comment: input.comment,
        },
      });

      if (input.rating >= POSITIVE_RATING_MIN) {
        await tx.peerXpEvent.createMany({
          data: [
            {
              userId: helperId,
              doubtId,
              reason: "POSITIVE_FEEDBACK",
              points: PEER_XP.POSITIVE_FEEDBACK,
            },
          ],
          skipDuplicates: true,
        });
      }
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new PeerError(409, "You have already rated this session.");
    }
    throw error;
  }
}
