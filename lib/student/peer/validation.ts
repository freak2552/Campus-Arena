// Checks request bodies before they reach the database.

import {
  LIMITS,
  PEER_LOCATIONS,
  PEER_VISIBILITIES,
  type PeerLocation,
  type PeerVisibility,
} from "./rules";

export type Parsed<T> = { ok: true; data: T } | { ok: false; message: string };

export type NewDoubt = {
  title: string;
  subject: string;
  description: string;
  visibility: PeerVisibility;
};

export type NewOffer = {
  availableTime: string;
  location: PeerLocation;
};

export type NewFeedback = {
  rating: number;
  comment: string | null;
};

export type StatusChange = "SOLVED" | "CLOSED";

function fail(message: string): { ok: false; message: string } {
  return { ok: false, message };
}

function readField(body: unknown, key: string): unknown {
  if (typeof body !== "object" || body === null) return undefined;
  return (body as Record<string, unknown>)[key];
}

function readText(body: unknown, key: string): string {
  const value = readField(body, key);
  return typeof value === "string" ? value.trim() : "";
}

function isOneOf<T extends string>(value: string, options: readonly T[]): value is T {
  return (options as readonly string[]).includes(value);
}

export function parseNewDoubt(body: unknown): Parsed<NewDoubt> {
  const title = readText(body, "title");
  const subject = readText(body, "subject");
  const description = readText(body, "description");
  const visibility = readText(body, "visibility") || "COLLEGE_WIDE";

  if (!title) return fail("Add a short title for your doubt.");
  if (title.length > LIMITS.titleMax) {
    return fail(`Title can be at most ${LIMITS.titleMax} characters.`);
  }
  if (!subject) return fail("Tell us which subject this is about.");
  if (subject.length > LIMITS.subjectMax) {
    return fail(`Subject can be at most ${LIMITS.subjectMax} characters.`);
  }
  if (!description) return fail("Describe what you are stuck on.");
  if (description.length > LIMITS.descriptionMax) {
    return fail(`Description can be at most ${LIMITS.descriptionMax} characters.`);
  }
  if (!isOneOf(visibility, PEER_VISIBILITIES)) {
    return fail("Choose a valid visibility option.");
  }

  return { ok: true, data: { title, subject, description, visibility } };
}

export function parseNewOffer(body: unknown): Parsed<NewOffer> {
  const availableTime = readText(body, "availableTime");
  const location = readText(body, "location");

  if (!availableTime) return fail("Tell the student when you are free.");
  if (availableTime.length > LIMITS.availableTimeMax) {
    return fail(`Availability can be at most ${LIMITS.availableTimeMax} characters.`);
  }
  if (!isOneOf(location, PEER_LOCATIONS)) {
    return fail("Choose where you would like to meet.");
  }

  return { ok: true, data: { availableTime, location } };
}

export function parseNewFeedback(body: unknown): Parsed<NewFeedback> {
  const rating = readField(body, "rating");
  const comment = readText(body, "comment");

  if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return fail("Rate the session from 1 to 5.");
  }
  if (comment.length > LIMITS.commentMax) {
    return fail(`Comment can be at most ${LIMITS.commentMax} characters.`);
  }

  return { ok: true, data: { rating, comment: comment || null } };
}

export function parseStatusChange(body: unknown): Parsed<StatusChange> {
  const status = readText(body, "status");

  if (!isOneOf(status, ["SOLVED", "CLOSED"] as const)) {
    return fail("Status must be SOLVED or CLOSED.");
  }

  return { ok: true, data: status };
}
