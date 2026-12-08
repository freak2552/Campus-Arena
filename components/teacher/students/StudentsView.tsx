"use client";

import { useCallback, useEffect, useState } from "react";
import type { TeacherStudentRow } from "@/lib/teacher/students/queries";

type Filter = "pending" | "active" | "all";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "pending", label: "Waiting for approval" },
  { value: "active", label: "Approved" },
  { value: "all", label: "All" },
];

export default function StudentsView() {
  const [filter, setFilter] = useState<Filter>("pending");
  const [students, setStudents] = useState<TeacherStudentRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [approvingId, setApprovingId] = useState<number | null>(null);

  const load = useCallback(async (next: Filter) => {
    setError(null);
    try {
      const response = await fetch(`/api/teacher/students?status=${next}`, {
        cache: "no-store",
      });
      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.success) {
        throw new Error(data?.message || "Could not load students.");
      }

      setStudents(data.students);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load students.");
    }
  }, []);

  useEffect(() => {
    load(filter);
  }, [filter, load]);

  async function approve(enrollmentId: number) {
    setApprovingId(enrollmentId);
    setError(null);

    try {
      const response = await fetch(`/api/teacher/students/${enrollmentId}/approve`, {
        method: "POST",
      });
      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.success) {
        throw new Error(data?.message || "Could not approve this student.");
      }

      await load(filter);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not approve this student.");
    } finally {
      setApprovingId(null);
    }
  }

  return (
    <section className="mx-auto max-w-5xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Students</h1>
        <p className="text-sm text-slate-500">
          Approve students who asked to join your courses.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setFilter(option.value)}
            aria-pressed={filter === option.value}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              filter === option.value
                ? "bg-blue-600 text-white"
                : "bg-white text-slate-700 shadow-sm hover:bg-blue-50"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {students === null && !error && (
        <p className="text-sm text-slate-500">Loading...</p>
      )}

      {students && students.length === 0 && (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No students here yet.
        </p>
      )}

      {students && students.length > 0 && (
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Course</th>
                <th className="px-4 py-3 font-semibold">Class</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{student.studentName}</div>
                    <div className="text-xs text-slate-500">{student.studentUserId}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{student.courseTitle}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {[student.programmeName, student.semesterNumber && `Sem ${student.semesterNumber}`]
                      .filter(Boolean)
                      .join(" · ") || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        student.status === "ACTIVE"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {student.status === "ACTIVE" ? "Approved" : "Waiting"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {student.status === "PENDING" && (
                      <button
                        type="button"
                        onClick={() => approve(student.id)}
                        disabled={approvingId === student.id}
                        className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                      >
                        {approvingId === student.id ? "Approving..." : "Approve"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
