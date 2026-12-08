"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  BarChart3,
  Building2,
  HelpCircle,
  LayoutDashboard,
  Settings,
  UserRound,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type AdminSidebarProps = {
  sidebarOpen: boolean;
  onNavigate?: () => void;
};

type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  // Pages that exist. Everything else is shown as "Soon" and can't be clicked.
  ready: boolean;
};

const mainLinks: NavItem[] = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard, ready: true },
  { label: "College Setup", href: "/admin/college-setup", icon: Building2, ready: true },
  { label: "Teachers", href: "/admin/teachers", icon: UserRound, ready: true },
  { label: "Students", href: "/admin/students", icon: Users, ready: true },
  { label: "Reports", href: "/admin/reports", icon: BarChart3, ready: false },
];

const bottomLinks: NavItem[] = [
  { label: "Settings", href: "/admin/settings", icon: Settings, ready: false },
  { label: "Help & Support", href: "/admin/help", icon: HelpCircle, ready: false },
];

export default function AdminSidebar({
  sidebarOpen,
  onNavigate,
}: AdminSidebarProps) {
  const pathname = usePathname();

  function renderItem(item: NavItem) {
    const Icon = item.icon;
    const active =
      item.ready &&
      (pathname === item.href || pathname.startsWith(`${item.href}/`));

    if (!item.ready) {
      return (
        <span
          key={item.href}
          aria-disabled="true"
          className="flex h-12 cursor-not-allowed items-center gap-4 rounded-xl px-4 text-[15px] text-slate-400"
        >
          <Icon size={21} strokeWidth={2} />
          <span className="flex-1">{item.label}</span>
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-300">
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
        className={`flex h-12 items-center gap-4 rounded-xl px-4 text-[15px] transition ${
          active
            ? "bg-[#2c61c8] font-semibold text-white shadow-sm"
            : "text-slate-100 hover:bg-white/10"
        }`}
      >
        <Icon size={21} strokeWidth={2} />
        <span>{item.label}</span>
      </Link>
    );
  }

  return (
    <aside
      aria-hidden={!sidebarOpen}
      inert={!sidebarOpen}
      className={`fixed bottom-0 left-0 top-16 z-40 w-64 bg-[#11263d] text-white shadow-xl transition-transform duration-200 ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex h-full flex-col px-4 py-5">

        {/* Main navigation */}
        <nav className="space-y-1.5">
          {mainLinks.map(renderItem)}
        </nav>

        {/* Separator */}
        <div className="my-5 border-t border-slate-500/40" />

        {/* Bottom navigation */}
        <nav className="space-y-1.5">
          {bottomLinks.map(renderItem)}
        </nav>

      </div>
    </aside>
  );
}
