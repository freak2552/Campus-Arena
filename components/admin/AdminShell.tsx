"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import AdminHeader from "@/components/admin/AdminHeader";
import AdminSidebar from "@/components/admin/AdminSidebar";

export default function AdminShell({
  children,
}: {
  children: ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  // Load saved theme
  useEffect(() => {
    const savedTheme = localStorage.getItem("admin-theme");

    if (savedTheme === "dark") {
      setDarkMode(true);
    }
  }, []);

  // Save theme
  useEffect(() => {
    localStorage.setItem(
      "admin-theme",
      darkMode ? "dark" : "light"
    );
  }, [darkMode]);

  // On phones and tablets the sidebar starts closed
  useEffect(() => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  }, []);

  const closeOnSmallScreens = () => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  return (
    <div
      className={darkMode ? "dark" : ""}
      style={{ minHeight: "100vh" }}
    >
      <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">

        <AdminHeader
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />

        {/* Mobile only: dark backdrop, tap it to close the sidebar */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 top-16 z-30 bg-black/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <AdminSidebar
          sidebarOpen={sidebarOpen}
          onNavigate={closeOnSmallScreens}
        />

        {/*
         * Desktop (lg and up): the sidebar pushes the content over.
         * Mobile: the sidebar floats over the content and the content stays put.
         */}
        <main
          className={`pt-16 transition-all duration-200 ${
            sidebarOpen ? "lg:pl-64" : "lg:pl-0"
          }`}
        >
          {children}
        </main>

      </div>
    </div>
  );
}
