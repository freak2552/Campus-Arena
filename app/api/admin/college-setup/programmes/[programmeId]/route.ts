import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

function errorResponse(error: unknown, fallback: string) {
  if (error instanceof Error) {
    if (error.message === "UNAUTHENTICATED") {
      return NextResponse.json(
        { success: false, message: "You must be logged in." },
        { status: 401 }
      );
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json(
        { success: false, message: "Only admins can change programmes." },
        { status: 403 }
      );
    }
  }

  console.error(fallback, error);

  return NextResponse.json(
    { success: false, message: "Something went wrong." },
    { status: 500 }
  );
}

// Finds a programme only if it sits inside the admin's college
async function loadProgramme(collegeId: number, programmeId: number) {
  return prisma.programme.findFirst({
    where: {
      id: programmeId,
      department: { collegeId },
    },
    include: {
      _count: {
        select: {
          courses: true,
          studentAcademicProfiles: true,
        },
      },
    },
  });
}

function parseProgrammeId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// ================================
// RENAME PROGRAMME
// PATCH /api/admin/college-setup/programmes/[programmeId]
// ================================
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ programmeId: string }> }
) {
  try {
    const admin = await requireRole(["ADMIN"]);

    if (!admin.collegeId) {
      return NextResponse.json(
        { success: false, message: "Admin is not associated with a college." },
        { status: 400 }
      );
    }

    const programmeId = parseProgrammeId((await params).programmeId);
    if (programmeId === null) {
      return NextResponse.json(
        { success: false, message: "Invalid programme ID." },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => null);
    const name = typeof body?.name === "string" ? body.name.trim() : "";

    if (!name) {
      return NextResponse.json(
        { success: false, message: "Programme name is required." },
        { status: 400 }
      );
    }

    const programme = await loadProgramme(admin.collegeId, programmeId);
    if (!programme) {
      return NextResponse.json(
        { success: false, message: "Programme not found." },
        { status: 404 }
      );
    }

    const duplicate = await prisma.programme.findFirst({
      where: {
        departmentId: programme.departmentId,
        name,
        NOT: { id: programmeId },
      },
      select: { id: true },
    });

    if (duplicate) {
      return NextResponse.json(
        { success: false, message: "A programme with this name already exists in this department." },
        { status: 409 }
      );
    }

    const updated = await prisma.programme.update({
      where: { id: programmeId },
      data: { name },
      select: { id: true, name: true },
    });

    return NextResponse.json({
      success: true,
      message: "Programme updated.",
      programme: updated,
    });
  } catch (error) {
    return errorResponse(error, "Update programme error:");
  }
}

// ================================
// DELETE PROGRAMME (and its semesters)
// DELETE /api/admin/college-setup/programmes/[programmeId]
// Refused while courses or students are attached to it.
// ================================
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ programmeId: string }> }
) {
  try {
    const admin = await requireRole(["ADMIN"]);

    if (!admin.collegeId) {
      return NextResponse.json(
        { success: false, message: "Admin is not associated with a college." },
        { status: 400 }
      );
    }

    const programmeId = parseProgrammeId((await params).programmeId);
    if (programmeId === null) {
      return NextResponse.json(
        { success: false, message: "Invalid programme ID." },
        { status: 400 }
      );
    }

    const programme = await loadProgramme(admin.collegeId, programmeId);
    if (!programme) {
      return NextResponse.json(
        { success: false, message: "Programme not found." },
        { status: 404 }
      );
    }

    const { courses, studentAcademicProfiles } = programme._count;

    if (courses > 0 || studentAcademicProfiles > 0) {
      return NextResponse.json(
        {
          success: false,
          message: "This programme still has courses or students and cannot be deleted.",
        },
        { status: 409 }
      );
    }

    await prisma.programme.delete({ where: { id: programmeId } });

    return NextResponse.json({ success: true, message: "Programme deleted." });
  } catch (error) {
    return errorResponse(error, "Delete programme error:");
  }
}
