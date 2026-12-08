"use client";

import { useEffect, useMemo, useState } from "react";

export type AdminTeacher = {
  id: number;
  fullName: string;
  userId: string;
  email: string;
  courseCount: number;
};

export type AdminStudent = {
  id: number;
  fullName: string;
  userId: string;
  email: string;
  departmentName: string | null;
  programmeName: string | null;
  semesterNumber: number | null;
  courseCount: number;
};

type PeopleListProps =
  | { mode: "teachers" }
  | { mode: "students" };

type Person = AdminTeacher | AdminStudent;

const COPY = {
  teachers: {
    title: "Teachers",
    subtitle: "Teachers who joined your college.",
    endpoint: "/api/admin/teachers",
    listKey: "teachers",
    empty: "No teachers have joined your college yet.",
    countLabel: "Courses",
  },
  students: {
    title: "Students",
    subtitle: "Students who joined your college.",
    endpoint: "/api/admin/students",
    listKey: "students",
    empty: "No students have joined your college yet.",
    countLabel: "Enrolled",
  },
} as const;

export default function PeopleList(props: PeopleListProps) {
  const copy = COPY[props.mode];

  const [people, setPeople] = useState<Person[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch(copy.endpoint, { cache: "no-store" });
        const data = await response.json().catch(() => null);

        if (!response.ok || !data?.success) {
          throw new Error(data?.message || `Could not load ${copy.title.toLowerCase()}.`);
        }

        if (!cancelled) setPeople(data[copy.listKey]);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load the list.");
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [copy.endpoint, copy.listKey, copy.title]);

  const filtered = useMemo(() => {
    if (!people) return null;

    const term = query.trim().toLowerCase();
    if (!term) return people;

    return people.filter((person) =>
      [person.fullName, person.userId, person.email]
        .some((value) => value.toLowerCase().includes(term))
    );
  }, [people, query]);

  return (
    <section className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{copy.title}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{copy.subtitle}</p>
        </div>

        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name, ID or email"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:w-72 dark:border-slate-700 dark:bg-slate-900"
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {filtered === null && !error && (
        <p className="text-sm text-slate-500">Loading...</p>
      )}

      {people && people.length === 0 && (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
          {copy.empty}
        </p>
      )}

      {filtered && people && people.length > 0 && filtered.length === 0 && (
        <p className="text-sm text-slate-500">No matches for “{query}”.</p>
      )}

      {filtered && filtered.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">ID</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                {props.mode === "students" && (
                  <th className="px-4 py-3 font-semibold">Class</th>
                )}
                <th className="px-4 py-3 text-right font-semibold">{copy.countLabel}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((person) => (
                <tr key={person.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{person.fullName}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{person.userId}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{person.email}</td>
                  {props.mode === "students" && (
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                      {(person as AdminStudent).departmentName
                        ? [
                            (person as AdminStudent).departmentName,
                            (person as AdminStudent).programmeName,
                            (person as AdminStudent).semesterNumber
                              ? `Sem ${(person as AdminStudent).semesterNumber}`
                              : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")
                        : "Not set up yet"}
                    </td>
                  )}
                  <td className="px-4 py-3 text-right font-semibold text-slate-900 dark:text-white">
                    {props.mode === "teachers"
                      ? (person as AdminTeacher).courseCount
                      : (person as AdminStudent).courseCount}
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
