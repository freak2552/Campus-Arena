import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  requireStudentContext,
  studentErrorResponse,
} from "@/lib/student/courses";

// POST /api/student/courses/[courseId]/modules/[moduleId]/questions/[questionId]/answer
// body: { optionId: number }
// Checks one answer on the server, so correct answers never reach the browser
// before the student has answered.
export async function POST(
  request: Request,
  {
    params,
  }: {
    params: Promise<{ courseId: string; moduleId: string; questionId: string }>;
  }
) {
  try {
    const ctx = await requireStudentContext();

    const { courseId, moduleId, questionId } = await params;
    const courseIdNumber = Number(courseId);
    const moduleIdNumber = Number(moduleId);
    const questionIdNumber = Number(questionId);

    if (
      !Number.isInteger(courseIdNumber) ||
      !Number.isInteger(moduleIdNumber) ||
      !Number.isInteger(questionIdNumber)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid ID." },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => null);
    const optionId = Number(body?.optionId);

    if (!Number.isInteger(optionId)) {
      return NextResponse.json(
        { success: false, message: "Choose an answer first." },
        { status: 400 }
      );
    }

    // The question must sit in this module of a published course the student has joined
    const question = await prisma.question.findFirst({
      where: {
        id: questionIdNumber,
        knowledgeCheck: {
          topic: {
            module: {
              id: moduleIdNumber,
              courseId: courseIdNumber,
              course: {
                status: "PUBLISHED",
                enrollments: {
                  some: { studentId: ctx.user.id, status: "ACTIVE" },
                },
              },
            },
          },
        },
      },
      select: {
        explanation: true,
        options: { select: { id: true, isCorrect: true } },
      },
    });

    if (!question) {
      return NextResponse.json(
        {
          success: false,
          message: "Question not found, or you have not joined this course.",
        },
        { status: 404 }
      );
    }

    const chosen = question.options.find((option) => option.id === optionId);

    if (!chosen) {
      return NextResponse.json(
        { success: false, message: "That answer is not part of this question." },
        { status: 400 }
      );
    }

    const correct = question.options.find((option) => option.isCorrect);

    return NextResponse.json({
      success: true,
      isCorrect: chosen.isCorrect,
      correctOptionId: correct?.id ?? null,
      explanation: question.explanation,
    });
  } catch (error) {
    const response = studentErrorResponse(error);
    if (response) return response;

    console.error("Student answer check error:", error);

    return NextResponse.json(
      { success: false, message: "Could not check your answer." },
      { status: 500 }
    );
  }
}
