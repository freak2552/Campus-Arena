import { NextResponse } from "next/server";
import { requireTeacherWithCollege } from "@/lib/auth";
import {
  listTeacherStudents,
  teacherStudentErrorResponse,
  type TeacherStudentStatus,
} from "@/lib/teacher/students/queries";

// GET /api/teacher/students?status=pending|active  (no status = all)
export async function GET(request: Request) {
  try {
    const teacher = await requireTeacherWithCollege();

    const raw = new URL(request.url).searchParams.get("status");
    const status: TeacherStudentStatus | null =
      raw === "pending" ? "PENDING" : raw === "active" ? "ACTIVE" : null;

    const students = await listTeacherStudents(teacher.id, status);

    return NextResponse.json({ success: true, students });
  } catch (error) {
    return teacherStudentErrorResponse(error);
  }
}
