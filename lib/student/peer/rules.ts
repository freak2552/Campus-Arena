// Peer-to-Peer business rules. Pure functions and constants only (no database
// access), so both the API routes and the UI can import from here.

export const PEER_XP = {
  HELP_GIVEN: 10, // helper's offer was accepted
  DOUBT_SOLVED: 15, // the asker marked the doubt solved
  POSITIVE_FEEDBACK: 5, // the asker rated the session 4 or 5
} as const;

// Stops one helper from farming XP by getting many offers accepted in a day
export const MAX_HELP_XP_PER_DAY = 5;
export const POSITIVE_RATING_MIN = 4;
export const XP_PER_LEVEL = 100;

export const LIMITS = {
  titleMax: 120,
  subjectMax: 80,
  descriptionMax: 2000,
  availableTimeMax: 120,
  commentMax: 500,
} as const;

export const PEER_VISIBILITIES = [
  "SAME_SEMESTER",
  "SENIOR_STUDENTS",
  "COLLEGE_WIDE",
] as const;

export const PEER_LOCATIONS = ["LIBRARY", "CLASSROOM", "LAB", "OTHER"] as const;

export type PeerVisibility = (typeof PEER_VISIBILITIES)[number];
export type PeerLocation = (typeof PEER_LOCATIONS)[number];

// The logged-in student, as far as Peer-to-Peer rules care about them
export type PeerViewer = {
  userId: number;
  collegeId: number;
  departmentId: number;
  semesterId: number;
  semesterNumber: number;
};

// The asker's academic position, used to decide who can see their doubt
export type AuthorAcademicProfile = {
  departmentId: number;
  semesterId: number;
  semesterNumber: number;
} | null;

export type DoubtAccess = {
  authorId: number;
  visibility: PeerVisibility;
  authorCollegeId: number | null;
  authorProfile: AuthorAcademicProfile;
};

/**
 * Who may see a doubt:
 * - the asker always
 * - anyone else only inside the same college
 * - COLLEGE_WIDE: everyone in the college
 * - SAME_SEMESTER: students in the same semester
 * - SENIOR_STUDENTS: students of the same department in a higher semester
 */
export function canViewDoubt(viewer: PeerViewer, doubt: DoubtAccess): boolean {
  if (doubt.authorId === viewer.userId) return true;
  if (doubt.authorCollegeId !== viewer.collegeId) return false;

  const author = doubt.authorProfile;

  if (doubt.visibility === "COLLEGE_WIDE") return true;

  if (doubt.visibility === "SAME_SEMESTER") {
    return author !== null && author.semesterId === viewer.semesterId;
  }

  if (doubt.visibility === "SENIOR_STUDENTS") {
    return (
      author !== null &&
      author.departmentId === viewer.departmentId &&
      viewer.semesterNumber > author.semesterNumber
    );
  }

  return false;
}

export function levelFromXp(xp: number): number {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}

// Errors the API can turn into a JSON response with a specific status code
export class PeerError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "PeerError";
    this.status = status;
  }
}
