"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Briefcase,
  ChevronDown,
  ClipboardCheck,
  Compass,
  GraduationCap,
  HandHelping,
  Heart,
  Library,
  ListChecks,
  LogOut,
  MapPin,
  Medal,
  Newspaper,
  Play,
  Star,
  TrendingUp,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type StudentProfile = {
  departmentName: string;
  programmeName: string;
  semesterNumber: number;
};

type StudentUser = {
  fullName: string;
  userId: string;
  role: string;
  collegeName: string | null;
  profile: StudentProfile | null;
};

type MeResponse = {
  success: boolean;
  message?: string;
  user?: StudentUser;
};

type CardItem = {
  icon: LucideIcon;
  label: string;
};

type ArenaCardData = {
  key: string;
  href: string;
  icon: LucideIcon;
  title: string;
  description: string;
  items: CardItem[];
  cta: string;
  accent: string;
  bar: string;
  iconGradient: string;
  buttonGradient: string;
  buttonText: string;
};

// Change this if your me route lives at a different path
const ME_ENDPOINT = "/api/student/me";

// Yellow -> green -> blue, used as a thin horizontal "fusion" line
const FUSION = "linear-gradient(90deg, transparent, #ffc72c, #34d399, #3b82f6, transparent)";

// Very faint horizontal lines across the whole dark background
const HORIZONTAL_LINES =
  "repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 32px)";

const PAGE_STYLES = `
@keyframes ca-flow{0%{background-position:0% 50%}100%{background-position:200% 50%}}
@keyframes ca-shine{0%{transform:translateX(-150%) skewX(-20deg)}60%,100%{transform:translateX(450%) skewX(-20deg)}}
@keyframes ca-rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.ca-flow{background-size:200% 100%;animation:ca-flow 8s linear infinite}
.ca-shine{animation:ca-shine 3.8s ease-in-out infinite}
.ca-rise{animation:ca-rise .6s cubic-bezier(.22,1,.36,1) both}
@media (prefers-reduced-motion:reduce){
  .ca-flow,.ca-shine,.ca-rise{animation:none}
}
`;

const cards: ArenaCardData[] = [
  {
    key: "compete",
    href: "/student/compete",
    icon: Trophy,
    title: "Compete",
    description: "Test your knowledge. Challenge yourself. Climb the leaderboard.",
    items: [
      { icon: ListChecks, label: "Quizzes" },
      { icon: ClipboardCheck, label: "Exams" },
      { icon: Medal, label: "Tournaments" },
      { icon: Award, label: "Leaderboards & Badges" },
    ],
    cta: "Enter Compete",
    accent: "#ffc72c",
    bar: "linear-gradient(90deg,#ffc72c,transparent)",
    iconGradient: "linear-gradient(145deg,#ffe066,#f59e0b)",
    buttonGradient: "linear-gradient(90deg,#ffd432,#ffc21d)",
    buttonText: "#101010",
  },
  {
    key: "peer",
    href: "/student/peer-to-peer",
    icon: Users,
    title: "Peer-to-Peer",
    description: "Learn together. Help each other. Grow as a community.",
    items: [
      { icon: HandHelping, label: "Find or offer help" },
      { icon: MapPin, label: "Meet on campus" },
      { icon: Zap, label: "Earn XP & build your profile" },
      { icon: Heart, label: "Be a part of a supportive community" },
    ],
    cta: "Enter Peer-to-Peer",
    accent: "#34d399",
    bar: "linear-gradient(90deg,#34d399,transparent)",
    iconGradient: "linear-gradient(145deg,#6ee7b7,#10b981)",
    buttonGradient: "linear-gradient(90deg,#36d99b,#23cf90)",
    buttonText: "#062b1d",
  },
  {
    key: "discover",
    href: "/student/discover",
    icon: Compass,
    title: "Discover",
    description: "Explore opportunities. Stay updated. Get inspired.",
    items: [
      { icon: Briefcase, label: "Career opportunities" },
      { icon: Library, label: "Useful resources" },
      { icon: Newspaper, label: "Tech & industry updates" },
      { icon: Star, label: "Student achievements" },
    ],
    cta: "Enter Discover",
    accent: "#60a5fa",
    bar: "linear-gradient(90deg,#3b82f6,transparent)",
    iconGradient: "linear-gradient(145deg,#93c5fd,#2563eb)",
    buttonGradient: "linear-gradient(90deg,#3b82f6,#2563eb)",
    buttonText: "#ffffff",
  },
];

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();

  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function StudentHomePage() {
  const router = useRouter();

  const [user, setUser] = useState<StudentUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState<number>(0);

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Load the logged-in student
  useEffect(() => {
    const controller = new AbortController();

    async function loadUser() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(ME_ENDPOINT, {
          cache: "no-store",
          signal: controller.signal,
        });

        // Not logged in, or logged in with the wrong role
        if (res.status === 401 || res.status === 403) {
          router.replace("/auth/login");
          return;
        }

        const data: MeResponse = await res.json();

        if (!res.ok || !data.success || !data.user) {
          setError(data.message || "Something went wrong.");
          setLoading(false);
          return;
        }

        setUser(data.user);
        setLoading(false);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError("Could not load your profile. Please try again.");
        setLoading(false);
      }
    }

    loadUser();

    return () => controller.abort();
  }, [router, reloadKey]);

  // Close the profile menu when clicking outside of it
  useEffect(() => {
    if (!menuOpen) return;

    function handleClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClick);

    return () => document.removeEventListener("mousedown", handleClick);
  }, [menuOpen]);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      window.location.href = "/auth/login";
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#06101f]">
        <p className="text-[15px] text-slate-400">Loading...</p>
      </main>
    );
  }

  if (error || !user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#06101f]">
        <p className="text-[15px] text-slate-400">{error || "Something went wrong."}</p>
        <button
          type="button"
          onClick={() => setReloadKey((k) => k + 1)}
          className="rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-white/10"
        >
          Try again
        </button>
      </main>
    );
  }

  const hour = new Date().getHours();
  const timeOfDay: "morning" | "afternoon" | "evening" =
    hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";

  const firstName = user.fullName.trim().split(/\s+/)[0] || "Student";

  const profileLine = user.profile
    ? `Student • ${user.profile.programmeName} • Sem ${user.profile.semesterNumber}`
    : "Student";

  return (
    <main
      className="relative min-h-screen overflow-hidden bg-[#06101f] pb-10 text-white"
      style={{ backgroundImage: HORIZONTAL_LINES }}
    >
      <style>{PAGE_STYLES}</style>

      {/* Soft colour glows: yellow, green and blue */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-24 h-[28rem] w-[28rem] rounded-full bg-[#ffc72c]/10 blur-3xl" />
        <div className="absolute -right-40 top-1/3 h-[26rem] w-[26rem] rounded-full bg-[#34d399]/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-[28rem] w-[28rem] rounded-full bg-[#3b82f6]/10 blur-3xl" />
      </div>

      {/* HEADER: logo at the far left, college in the centre, profile at the far right */}
      <header className="relative z-20 flex items-center justify-between px-5 pt-5 sm:px-10">
        {user.collegeName && (
          <p className="pointer-events-none absolute left-1/2 top-1/2 hidden max-w-[45%] -translate-x-1/2 -translate-y-1/2 truncate text-center text-base font-bold tracking-wide text-white/90 sm:block sm:text-lg">
            {user.collegeName}
          </p>
        )}

        <Link href="/student" className="flex min-w-0 items-center gap-3">
          <img
            src="/brand/campus-arena-logo-student.svg"
            alt="Campus Arena logo"
            className="h-11 w-11 shrink-0 object-contain drop-shadow-[0_0_10px_rgba(255,199,44,0.45)]"
          />

          <span className="truncate text-xl font-extrabold tracking-tight sm:text-2xl">
            Campus <span className="text-[#ffc72c]">Arena</span>
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          <button
            type="button"
            aria-label="Notifications"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <Bell size={20} />
          </button>

          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              className="flex items-center gap-2 rounded-full p-1 transition hover:bg-white/10 sm:pr-3"
            >
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-[#06101f] shadow-[0_0_18px_rgba(52,211,153,0.35)]"
                style={{ backgroundImage: "linear-gradient(145deg,#ffc72c,#34d399 55%,#3b82f6)" }}
              >
                {getInitials(user.fullName)}
              </span>

              <span className="hidden min-w-0 flex-col text-left sm:flex">
                <strong className="max-w-[200px] truncate text-sm">{user.fullName || "Student"}</strong>
                <small className="max-w-[200px] truncate text-xs text-slate-400">{profileLine}</small>
              </span>

              <ChevronDown
                size={18}
                className={`text-slate-300 transition-transform ${menuOpen ? "rotate-180" : ""}`}
              />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-full z-30 mt-2 w-64 overflow-hidden rounded-xl border border-white/10 bg-[#0c1a2e] shadow-2xl"
              >
                <div className="border-b border-white/10 px-4 py-3 sm:hidden">
                  <p className="truncate text-sm font-semibold">{user.fullName || "Student"}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{profileLine}</p>
                </div>

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 px-4 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/5"
                >
                  <LogOut size={16} />
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative z-10 mx-auto mt-8 w-full max-w-[1100px] px-5 text-center sm:mt-10 sm:px-6">
        <p className="ca-rise text-lg font-semibold text-slate-200 sm:text-2xl">Good {timeOfDay}, {firstName}! </p>

        <h1 className="ca-rise mt-2 text-[28px] font-extrabold leading-[1.15] tracking-tight sm:text-[38px]">
          What do you want to do today?
        </h1>

        <div className="mx-auto mt-4 h-px w-48" style={{ backgroundImage: FUSION }} />

        <p className="mt-3 text-[15px] text-slate-400">Choose a path and make progress.</p>
      </section>

      <div className="relative z-10 mx-auto mt-8 flex w-full max-w-[1100px] flex-col gap-6 px-5 sm:px-6">
        {/* MY COURSES: featured banner with an animated gradient border */}
        <Link
          href="/student/courses"
          className="ca-rise group relative block overflow-hidden rounded-3xl p-[1.5px] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_60px_-15px_rgba(52,211,153,0.35)]"
        >
          <span
            aria-hidden
            className="ca-flow absolute inset-0"
            style={{
              backgroundImage: "linear-gradient(90deg,#ffc72c,#34d399,#3b82f6,#ffc72c)",
            }}
          />

          <div className="relative flex h-full flex-col gap-5 overflow-hidden rounded-[22px] bg-[#0b1626] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <span
              aria-hidden
              className="ca-shine pointer-events-none absolute inset-y-0 left-0 w-1/4"
              style={{
                backgroundImage:
                  "linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent)",
              }}
            />

            <div className="flex items-center gap-4 sm:gap-5">
              <span
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-[#06101f] shadow-[0_10px_30px_-8px_rgba(255,199,44,0.6)]"
                style={{
                  backgroundImage: "linear-gradient(145deg,#ffc72c,#34d399 60%,#3b82f6)",
                }}
              >
                <BookOpen size={30} />
              </span>

              <div className="min-w-0">
                <h3 className="text-2xl font-extrabold tracking-tight sm:text-3xl">My Courses</h3>

                <p className="mt-1 text-sm text-slate-400">
                  Access your courses, notes, assignments and track your progress.
                </p>
              </div>
            </div>

            <span className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-white px-6 py-3 text-sm font-extrabold text-[#06101f] shadow-[0_10px_30px_-8px_rgba(255,255,255,0.35)] sm:self-auto">
              <Play size={16} fill="currentColor" />
              Continue learning
              <ArrowRight size={18} className="transition group-hover:translate-x-1" />
            </span>
          </div>
        </Link>

        {/* PATH CARDS */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <Link
                key={card.key}
                href={card.href}
                className="ca-rise group relative flex flex-col overflow-hidden rounded-2xl border bg-white/[0.035] p-5 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:bg-white/[0.06] hover:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.6)] sm:p-6"
                style={{ borderColor: `${card.accent}33` }}
              >
                <span aria-hidden className="absolute inset-x-0 top-0 h-[2px]" style={{ backgroundImage: card.bar }} />

                <span
                  className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl text-[#06101f] shadow-[0_8px_20px_-6px_rgba(0,0,0,0.5)] transition group-hover:scale-105"
                  style={{ backgroundImage: card.iconGradient }}
                >
                  <Icon size={28} />
                </span>

                <h2 className="text-2xl font-bold leading-[1.1] tracking-tight">{card.title}</h2>

                <p className="mt-1 text-sm leading-[1.4] text-slate-400">{card.description}</p>

                <div className="my-4 h-px" style={{ backgroundImage: FUSION }} />

                <ul className="flex flex-col gap-2.5">
                  {card.items.map((item) => {
                    const ItemIcon = item.icon;

                    return (
                      <li key={item.label} className="flex items-center gap-3 text-[13px] text-slate-300">
                        <ItemIcon size={18} className="shrink-0" style={{ color: card.accent }} />
                        {item.label}
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-auto pt-6">
                  <span
                    className="flex h-11 items-center justify-center gap-3 rounded-full text-sm font-bold shadow-[0_8px_20px_-8px_rgba(0,0,0,0.5)]"
                    style={{ backgroundImage: card.buttonGradient, color: card.buttonText }}
                  >
                    {card.cta}
                    <ArrowRight size={18} />
                  </span>
                </div>
              </Link>
            );
          })}
        </section>

        {/* FOOTER */}
        <footer className="mt-6 flex flex-col items-center gap-5">
          <div className="h-px w-full max-w-md" style={{ backgroundImage: FUSION }} />

          <p className="text-center text-[15px] italic text-slate-300">
            “A better you builds a brighter tomorrow.”
          </p>

          <div className="hidden items-center justify-center gap-6 text-xs text-slate-400 sm:flex">
            <div className="flex items-center gap-2.5">
              <Users size={20} className="text-[#ffc72c]" />
              For Students
            </div>

            <span className="h-6 w-px bg-white/15" />

            <div className="flex items-center gap-2.5">
              <GraduationCap size={20} className="text-[#34d399]" />
              By Our College
            </div>

            <span className="h-6 w-px bg-white/15" />

            <div className="flex items-center gap-2.5">
              <TrendingUp size={20} className="text-[#60a5fa]" />
              For A Brighter Future
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}