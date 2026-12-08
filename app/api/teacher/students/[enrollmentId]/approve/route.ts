import { NextResponse } from "next/server";
import { requireTeacherWithCollege } from "@/lib/auth";
import {
  approveEnrollment,
  teacherStudentErrorResponse,
} from "@/lib/teacher/students/queries";

// POST /api/teacher/students/[enrollmentId]/approve
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ enrollmentId: string }> }
) {
  try {
    const teacher = await requireTeacherWithCollege();

    const enrollmentId = Number((await params).enrollmentId);
    if (!Number.isInteger(enrollmentId) || enrollmentId <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid enrollment ID." },
        { status: 400 }
      );
    }

    await approveEnrollment(teacher.id, enrollmentId);

    return NextResponse.json({ success: true, message: "Student approved." });
  } catch (error) {
    return teacherStudentErrorResponse(error);
  }
}
