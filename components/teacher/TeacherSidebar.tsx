"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type TeacherSidebarProps = {
  sidebarOpen: boolean;
  onNavigate?: () => void;
};

type NavItem = {
  label: string;
  href: string;
  // Pages that exist. Everything else is shown as "Soon" and can't be clicked.
  ready: boolean;
};

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/teacher", ready: true },
  { label: "My Courses", href: "/teacher/courses", ready: true },
  { label: "All Courses", href: "/teacher/all-courses", ready: false },
  { label: "Create Course", href: "/teacher/create-course", ready: true },
  { label: "Manage Sections", href: "/teacher/sections", ready: false },
  { label: "Students", href: "/teacher/students", ready: true },
  { label: "Tests & Assignments", href: "/teacher/tests", ready: false },
  { label: "Resources", href: "/teacher/resources", ready: false },
  { label: "Announcements", href: "/teacher/announcements", ready: false },
  { label: "Analytics", href: "/teacher/analytics", ready: false },
];

// Always mounted so it can slide in and out over the content.
export default function TeacherSidebar({
  sidebarOpen,
  onNavigate,
}: TeacherSidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      aria-hidden={!sidebarOpen}
      className={`fixed left-0 top-16 z-40 h-[calc(100vh-4rem)] w-64 border-r border-slate-200 bg-white shadow-lg transition-transform duration-200 ease-in-out ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <nav className="flex flex-col p-4" inert={!sidebarOpen}>
        {NAV_ITEMS.map((item) => {
          const active =
            item.ready &&
            (item.href === "/teacher"
              ? pathname === "/teacher"
              : pathname === item.href || pathname.startsWith(`${item.href}/`));

          if (!item.ready) {
            return (
              <span
                key={item.href}
                aria-disabled="true"
                className="mb-2 flex cursor-not-allowed items-center justify-between rounded-lg px-4 py-3 text-sm font-medium text-slate-400"
              >
                {item.label}
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  Soon
                </span>
              </span>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`mb-2 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                active
                  ? "bg-blue-600 font-semibold text-white shadow-sm hover:bg-blue-700"
                  : "text-slate-700 hover:bg-blue-50 hover:text-blue-700"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
