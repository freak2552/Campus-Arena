// Teacher-side student enrollment queries and approval.
// A teacher only ever sees and approves enrollments for courses they own.

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export type TeacherStudentStatus = "PENDING" | "ACTIVE";

export type TeacherStudentRow = {
  id: number;
  status: TeacherStudentStatus;
  enrolledAt: string;
  studentName: string;
  studentUserId: string;
  departmentName: string | null;
  programmeName: string | null;
  semesterNumber: number | null;
  courseId: number;
  courseTitle: string;
};

export class TeacherStudentError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "TeacherStudentError";
    this.status = status;
  }
}

/** Enrollments in the teacher's courses, newest first. Pass a status to filter. */
export async function listTeacherStudents(
  teacherId: number,
  status: TeacherStudentStatus | null
): Promise<TeacherStudentRow[]> {
  const rows = await prisma.courseEnrollment.findMany({
    where: {
      course: { teacherId },
      ...(status ? { status } : {}),
    },
    orderBy: { enrolledAt: "desc" },
    take: 500,
    select: {
      id: true,
      status: true,
      enrolledAt: true,
      student: {
        select: {
          fullName: true,
          userId: true,
          studentAcademicProfile: {
            select: {
              department: { select: { name: true } },
              programme: { select: { name: true } },
              semester: { select: { number: true } },
            },
          },
        },
      },
      course: { select: { id: true, title: true } },
    },
  });

  return rows.map((row) => {
    const profile = row.student.studentAcademicProfile;

    return {
      id: row.id,
      status: row.status,
      enrolledAt: row.enrolledAt.toISOString(),
      studentName: row.student.fullName,
      studentUserId: row.student.userId,
      departmentName: profile?.department.name ?? null,
      programmeName: profile?.programme.name ?? null,
      semesterNumber: profile?.semester.number ?? null,
      courseId: row.course.id,
      courseTitle: row.course.title,
    };
  });
}

/** Approves a PENDING enrollment. Only the course's own teacher can do this. */
export async function approveEnrollment(
  teacherId: number,
  enrollmentId: number
): Promise<void> {
  const enrollment = await prisma.courseEnrollment.findUnique({
    where: { id: enrollmentId },
    select: { id: true, status: true, course: { select: { teacherId: true } } },
  });

  if (!enrollment || enrollment.course.teacherId !== teacherId) {
    throw new TeacherStudentError(404, "Enrollment not found.");
  }
  if (enrollment.status === "ACTIVE") {
    throw new TeacherStudentError(409, "This student is already approved.");
  }

  // Only flips PENDING rows, so two approvals at once cannot both succeed
  const updated = await prisma.courseEnrollment.updateMany({
    where: { id: enrollmentId, status: "PENDING" },
    data: { status: "ACTIVE" },
  });

  if (updated.count === 0) {
    throw new TeacherStudentError(409, "This student is already approved.");
  }
}

/** Maps auth and approval errors to JSON responses. */
export function teacherStudentErrorResponse(error: unknown): NextResponse {
  if (error instanceof TeacherStudentError) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: error.status }
    );
  }

  if (error instanceof Error) {
    if (error.message === "UNAUTHENTICATED") {
      return NextResponse.json(
        { success: false, message: "You must be logged in." },
        { status: 401 }
      );
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json(
        { success: false, message: "Only teachers can access this." },
        { status: 403 }
      );
    }
    if (error.message === "COLLEGE_REQUIRED") {
      return NextResponse.json(
        { success: false, message: "Your account is not linked to a college." },
        { status: 403 }
      );
    }
  }

  console.error("Teacher students error:", error);

  return NextResponse.json(
    { success: false, message: "Something went wrong." },
    { status: 500 }
  );
}
