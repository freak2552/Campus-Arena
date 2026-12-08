"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { LogOut, Moon, Sun, Users } from "lucide-react";
import { useStudentTheme } from "@/components/student/useStudentTheme";

const TABS = [
  { href: "/student/peer-to-peer", label: "Find help" },
  { href: "/student/peer-to-peer/my-doubts", label: "My doubts" },
  { href: "/student/peer-to-peer/ask", label: "Ask a doubt" },
];

// Header and tabs for every Peer-to-Peer page. Kept here instead of reusing
// StudentHeader, because that header's menu button controls a sidebar this section doesn't have.
export default function PeerShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { darkMode, toggleDarkMode } = useStudentTheme();

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      window.location.href = "/auth/login";
    }
  }

  return (
    <div className={darkMode ? "dark" : ""}>
      <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
        <header className="sticky top-0 z-40 border-b border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
            <Link href="/student" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <Users size={20} />
              </span>
              <span className="font-bold">Peer-to-Peer</span>
            </Link>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={toggleDarkMode}
                aria-label="Toggle dark mode"
                className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Log out"
                className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>

          <nav className="mx-auto flex max-w-5xl gap-2 overflow-x-auto px-4 pb-3">
            {TABS.map((tab) => {
              const active = pathname === tab.href;

              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium ${
                    active
                      ? "bg-emerald-600 text-white"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
      </div>
    </div>
  );
}
