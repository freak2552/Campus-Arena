"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import TeacherHeader from "@/components/teacher/TeacherHeader";
import TeacherSidebar from "@/components/teacher/TeacherSidebar";

export default function TeacherShell({
  children,
}: {
  children: ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // On phones and tablets the sidebar starts closed so it doesn't cover the page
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
    <div className="min-h-screen bg-slate-100">
      <TeacherHeader
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* Dark backdrop behind the sidebar on small screens */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 top-16 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <TeacherSidebar
        sidebarOpen={sidebarOpen}
        onNavigate={closeOnSmallScreens}
      />

      {/*
       * Desktop (lg and up): the sidebar pushes the content aside.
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
  );
}
