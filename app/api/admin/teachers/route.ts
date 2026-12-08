import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

// GET /api/admin/teachers -> teachers linked to the admin's college
export async function GET() {
  try {
    const admin = await requireRole(["ADMIN"]);

    if (!admin.collegeId) {
      return NextResponse.json(
        { success: false, message: "Admin is not associated with a college." },
        { status: 400 }
      );
    }

    const teachers = await prisma.user.findMany({
      where: { role: "TEACHER", collegeId: admin.collegeId },
      orderBy: { fullName: "asc" },
      select: {
        id: true,
        fullName: true,
        userId: true,
        email: true,
        _count: { select: { courses: true } },
      },
    });

    return NextResponse.json({
      success: true,
      teachers: teachers.map((teacher) => ({
        id: teacher.id,
        fullName: teacher.fullName,
        userId: teacher.userId,
        email: teacher.email,
        courseCount: teacher._count.courses,
      })),
    });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") {
      return NextResponse.json({ success: false, message: "You must be logged in." }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ success: false, message: "Only admins can view teachers." }, { status: 403 });
    }

    console.error("Admin teachers error:", error);

    return NextResponse.json(
      { success: false, message: "Something went wrong while loading teachers." },
      { status: 500 }
    );
  }
}
