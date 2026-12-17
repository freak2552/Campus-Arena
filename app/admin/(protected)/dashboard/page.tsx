"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Building2,
  ChevronRight,
  UserRound,
  Users,
} from "lucide-react";

type DashboardData = {
  admin: {
    id: number;
    userId: string;
    fullName: string;
    email: string;
  };

  college: {
    id: number;
    collegeId: string;
    name: string;
    code: string;
  };

  stats: {
    departments: number;
    programmes: number;
    semesters: number;
    teachers: number;
    students: number;
  };
};

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "/api/admin/dashboard",
          {
            method: "GET",
            credentials: "include",
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result?.message ||
              "Failed to load dashboard."
          );
        }

        setData(result);
      } catch (error) {
        console.error("Dashboard loading error:", error);

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load dashboard."
        );
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  /*
   * -----------------------------------------
   * Loading state
   * -----------------------------------------
   */

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-slate-50 p-6 dark:bg-slate-950 md:p-8">
        <div className="mx-auto max-w-[1450px]">

          <div className="mb-7">
            <div className="h-9 w-72 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />

            <div className="mt-3 h-5 w-96 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-28 animate-pulse rounded-2xl border border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900"
              />
            ))}
          </div>

        </div>
      </div>
    );
  }

  /*
   * -----------------------------------------
   * Error state
   * -----------------------------------------
   */

  if (error || !data) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-slate-50 p-6 dark:bg-slate-950 md:p-8">
        <div className="mx-auto max-w-[1450px]">

          <div className="rounded-2xl border border-red-300 bg-red-50 p-6 dark:border-red-900 dark:bg-red-950/30">

            <h2 className="text-lg font-bold text-red-700 dark:text-red-300">
              Unable to load dashboard
            </h2>

            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
              {error || "Something went wrong."}
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>

          </div>

        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 p-6 transition-colors dark:bg-slate-950 md:p-8">

      <div className="mx-auto max-w-[1450px]">

        {/* -------------------------------- */}
        {/* Welcome banner                   */}
        {/* -------------------------------- */}

        <div className="relative mb-7 overflow-hidden rounded-2xl bg-gradient-to-r from-[#023e8a] via-[#0459b0] to-[#0077b6] p-6 text-white shadow-md sm:p-8">

          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 1000 300"
            preserveAspectRatio="none"
            fill="none"
          >
            <path d="M0 220 C150 160 300 280 450 220 S750 160 1000 230" stroke="white" strokeOpacity="0.18" strokeWidth="1.2" />
            <path d="M0 250 C180 190 320 310 500 250 S800 190 1000 260" stroke="white" strokeOpacity="0.18" strokeWidth="1.2" />
            <path d="M0 280 C200 220 340 340 520 280 S820 220 1000 290" stroke="white" strokeOpacity="0.18" strokeWidth="1.2" />
            <path d="M0 190 C140 130 290 250 460 190 S760 130 1000 200" stroke="white" strokeOpacity="0.12" strokeWidth="1" />
            <path d="M0 160 C160 100 310 220 480 160 S780 100 1000 170" stroke="white" strokeOpacity="0.12" strokeWidth="1" />
          </svg>

          <div className="relative">
            <h1 className="text-3xl font-bold tracking-tight">
              Welcome back, {data.admin.fullName}!
            </h1>

            <p className="mt-1 text-base text-blue-100">
              Here&apos;s an overview of your college setup.
            </p>
          </div>

        </div>


        {/* -------------------------------- */}
        {/* STAT CARDS                       */}
        {/* -------------------------------- */}

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <StatCard
            title="Departments"
            href="/admin/college-setup"
            value={String(data.stats.departments)}
            icon={<Building2 size={26} />}
            iconClass="bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400"
          />

          <StatCard
            title="Programmes"
            href="/admin/college-setup"
            value={String(data.stats.programmes)}
            icon={<BookOpen size={26} />}
            iconClass="bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400"
          />

          <StatCard
            title="Teachers"
            href="/admin/teachers"
            value={String(data.stats.teachers)}
            icon={<UserRound size={26} />}
            iconClass="bg-pink-50 text-pink-600 dark:bg-pink-950/50 dark:text-pink-400"
          />

          <StatCard
            title="Students"
            href="/admin/students"
            value={String(data.stats.students)}
            icon={<Users size={26} />}
            iconClass="bg-green-50 text-green-600 dark:bg-green-950/50 dark:text-green-400"
          />

        </div>


        {/* -------------------------------- */}
        {/* INFORMATION + QUICK ACTIONS      */}
        {/* -------------------------------- */}

        <div className="grid grid-cols-1 gap-6">

          {/* College Information */}

          <section className="rounded-2xl border border-slate-300 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">

            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5 dark:border-slate-700">

              <div className="flex items-center gap-3">

                <Building2
                  size={24}
                  className="text-slate-600 dark:text-slate-300"
                />

                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  College Information
                </h2>

              </div>

            </div>


            <div className="px-6">

              <InfoRow
                label="College Name"
                value={data.college.name}
              />

              <InfoRow
                label="College ID"
                value={data.college.collegeId}
              />

              <InfoRow
                label="College Code"
                value={data.college.code}
              />

              <InfoRow
                label="Total Departments"
                value={String(data.stats.departments)}
              />

              <InfoRow
                label="Total Programmes"
                value={String(data.stats.programmes)}
              />

              <InfoRow
                label="Total Semesters"
                value={String(data.stats.semesters)}
                last
              />

            </div>

          </section>



        </div>



      </div>

    </div>
  );
}


/* -------------------------------- */
/* Stat Card                        */
/* -------------------------------- */

function StatCard({
  title,
  value,
  icon,
  iconClass,
  href,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  iconClass: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between rounded-2xl border border-slate-300 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
    >

      <div className="flex items-center gap-4">

        <div
          className={`flex h-14 w-14 items-center justify-center rounded-xl ${iconClass}`}
        >
          {icon}
        </div>

        <div>

          <p className="text-sm text-slate-500 dark:text-slate-400">
            {title}
          </p>

          <p className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">
            {value}
          </p>

        </div>

      </div>

      <ChevronRight
        size={22}
        className="text-slate-400 transition group-hover:translate-x-1"
      />

    </Link>
  );
}


/* -------------------------------- */
/* Information Row                  */
/* -------------------------------- */

function InfoRow({
  label,
  value,
  last = false,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <div
      className={`grid grid-cols-2 py-3.5 text-sm ${
        last
          ? ""
          : "border-b border-slate-200 dark:border-slate-700"
      }`}
    >

      <span className="text-slate-500 dark:text-slate-400">
        {label}
      </span>

      <span className="font-medium text-slate-900 dark:text-slate-100">
        {value}
      </span>

    </div>
  );
}
