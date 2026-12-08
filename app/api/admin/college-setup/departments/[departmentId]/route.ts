import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

// Shared error mapping for these routes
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
        { success: false, message: "Only admins can change departments." },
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

async function loadDepartment(collegeId: number, departmentId: number) {
  return prisma.department.findFirst({
    where: { id: departmentId, collegeId },
    include: {
      _count: {
        select: {
          programmes: true,
          courses: true,
          studentAcademicProfiles: true,
        },
      },
    },
  });
}

function parseDepartmentId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// ================================
// RENAME DEPARTMENT
// PATCH /api/admin/college-setup/departments/[departmentId]
// ================================
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ departmentId: string }> }
) {
  try {
    const admin = await requireRole(["ADMIN"]);

    if (!admin.collegeId) {
      return NextResponse.json(
        { success: false, message: "Admin is not associated with a college." },
        { status: 400 }
      );
    }

    const departmentId = parseDepartmentId((await params).departmentId);
    if (departmentId === null) {
      return NextResponse.json(
        { success: false, message: "Invalid department ID." },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => null);
    const name = typeof body?.name === "string" ? body.name.trim() : "";

    if (!name) {
      return NextResponse.json(
        { success: false, message: "Department name is required." },
        { status: 400 }
      );
    }

    const department = await loadDepartment(admin.collegeId, departmentId);
    if (!department) {
      return NextResponse.json(
        { success: false, message: "Department not found." },
        { status: 404 }
      );
    }

    const duplicate = await prisma.department.findFirst({
      where: {
        collegeId: admin.collegeId,
        name,
        NOT: { id: departmentId },
      },
      select: { id: true },
    });

    if (duplicate) {
      return NextResponse.json(
        { success: false, message: "A department with this name already exists." },
        { status: 409 }
      );
    }

    const updated = await prisma.department.update({
      where: { id: departmentId },
      data: { name },
      select: { id: true, name: true },
    });

    return NextResponse.json({
      success: true,
      message: "Department updated.",
      department: updated,
    });
  } catch (error) {
    return errorResponse(error, "Update department error:");
  }
}

// ================================
// DELETE DEPARTMENT
// DELETE /api/admin/college-setup/departments/[departmentId]
// Refused while it still has programmes, courses or students,
// because deleting it would cascade to those records.
// ================================
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ departmentId: string }> }
) {
  try {
    const admin = await requireRole(["ADMIN"]);

    if (!admin.collegeId) {
      return NextResponse.json(
        { success: false, message: "Admin is not associated with a college." },
        { status: 400 }
      );
    }

    const departmentId = parseDepartmentId((await params).departmentId);
    if (departmentId === null) {
      return NextResponse.json(
        { success: false, message: "Invalid department ID." },
        { status: 400 }
      );
    }

    const department = await loadDepartment(admin.collegeId, departmentId);
    if (!department) {
      return NextResponse.json(
        { success: false, message: "Department not found." },
        { status: 404 }
      );
    }

    const { programmes, courses, studentAcademicProfiles } = department._count;

    if (programmes > 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Delete or move its programmes first. This department still has programmes.",
        },
        { status: 409 }
      );
    }

    if (courses > 0 || studentAcademicProfiles > 0) {
      return NextResponse.json(
        {
          success: false,
          message: "This department still has courses or students and cannot be deleted.",
        },
        { status: 409 }
      );
    }

    await prisma.department.delete({ where: { id: departmentId } });

    return NextResponse.json({ success: true, message: "Department deleted." });
  } catch (error) {
    return errorResponse(error, "Delete department error:");
  }
}
