import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

// GET /api/admin/students -> students linked to the admin's college
export async function GET() {
  try {
    const admin = await requireRole(["ADMIN"]);

    if (!admin.collegeId) {
      return NextResponse.json(
        { success: false, message: "Admin is not associated with a college." },
        { status: 400 }
      );
    }

    const students = await prisma.user.findMany({
      where: { role: "STUDENT", collegeId: admin.collegeId },
      orderBy: { fullName: "asc" },
      select: {
        id: true,
        fullName: true,
        userId: true,
        email: true,
        studentAcademicProfile: {
          select: {
            department: { select: { name: true } },
            programme: { select: { name: true } },
            semester: { select: { number: true } },
          },
        },
        _count: { select: { courseEnrollments: true } },
      },
    });

    return NextResponse.json({
      success: true,
      students: students.map((student) => {
        const profile = student.studentAcademicProfile;

        return {
          id: student.id,
          fullName: student.fullName,
          userId: student.userId,
          email: student.email,
          departmentName: profile?.department.name ?? null,
          programmeName: profile?.programme.name ?? null,
          semesterNumber: profile?.semester.number ?? null,
          courseCount: student._count.courseEnrollments,
        };
      }),
    });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") {
      return NextResponse.json({ success: false, message: "You must be logged in." }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ success: false, message: "Only admins can view students." }, { status: 403 });
    }

    console.error("Admin students error:", error);

    return NextResponse.json(
      { success: false, message: "Something went wrong while loading students." },
      { status: 500 }
    );
  }
}
