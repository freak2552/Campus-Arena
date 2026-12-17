import {
  BookOpen,
  ClipboardCheck,
  Compass,
  Megaphone,
  Trophy,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type Role = "student" | "teacher";

export type LoginFeature = {
  icon: LucideIcon;
  title: string;
  description: string;
};

export type RoleTheme = {
  heading: string;
  words: [string, string, string, string];
  tagline: string;
  idLabel: string;
  idPlaceholder: string;
  level: string;
  xp: number;
  logo: string;
  accent: string;
  focus: string;
  ring: string;
  glow: string;
  link: string;
  pill: string;
  button: string;
  buttonText: string;
  base: string;
  orbA: string;
  orbB: string;
  orbC: string;
  features: LoginFeature[];
};

// Student = yellow, Teacher = green.
export const ROLE_THEME: Record<Role, RoleTheme> = {
  student: {
    heading: "Student",
    words: ["Learn", "Compete", "Connect", "Grow"],
    tagline: "Your campus, your community, your arena.",
    idLabel: "Student ID / User ID",
    idPlaceholder: "e.g., CA-75D5611F",
    level: "Level 3 · Arena Rookie",
    xp: 72,
    logo: "/brand/campus-arena-logo-student.svg",
    accent: "#FFC72C",
    focus: "#EAB308",
    ring: "rgba(234,179,8,0.28)",
    glow: "rgba(255,199,44,0.45)",
    link: "#A16207",
    pill: "linear-gradient(135deg,#FFC72C 0%,#F59E0B 100%)",
    button: "linear-gradient(135deg,#FFC72C 0%,#FBBF24 50%,#EAB308 100%)",
    buttonText: "#0B1F3A",
    base: "#0a1120",
    orbA: "rgba(255,199,44,0.28)",
    orbB: "rgba(245,158,11,0.22)",
    orbC: "rgba(100,116,139,0.35)",
    features: [
      { icon: BookOpen, title: "My Learning", description: "Courses, notes and progress in one place." },
      { icon: Trophy, title: "Compete", description: "Test your knowledge and climb the league." },
      { icon: Users, title: "Peer-to-Peer", description: "Ask doubts, help others and earn recognition." },
      { icon: Compass, title: "Discover", description: "Explore resources and opportunities." },
    ],
  },
  teacher: {
    heading: "Teacher",
    words: ["Teach", "Create", "Engage", "Inspire"],
    tagline: "Turn your classroom into a connected learning arena.",
    idLabel: "Teacher ID / Employee ID",
    idPlaceholder: "e.g., TCH-75D5611F",
    level: "Level 3 · Arena Mentor",
    xp: 72,
    logo: "/brand/campus-arena-logo-teacher.svg",
    accent: "#34D399",
    focus: "#10B981",
    ring: "rgba(16,185,129,0.28)",
    glow: "rgba(16,185,129,0.45)",
    link: "#047857",
    pill: "linear-gradient(135deg,#10B981 0%,#16A34A 100%)",
    button: "linear-gradient(135deg,#10B981 0%,#22C55E 50%,#14B8A6 100%)",
    buttonText: "#FFFFFF",
    base: "#051c16",
    orbA: "rgba(16,185,129,0.28)",
    orbB: "rgba(34,197,94,0.22)",
    orbC: "rgba(20,184,166,0.3)",
    features: [
      { icon: BookOpen, title: "My Courses", description: "Create courses, share notes and set work." },
      { icon: Users, title: "My Students", description: "Track progress and support every learner." },
      { icon: ClipboardCheck, title: "Assessments", description: "Set quizzes and review the results." },
      { icon: Megaphone, title: "Announcements", description: "Share updates and celebrate wins." },
    ],
  },
};

export const INPUT_CLASS =
  "h-11 w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[var(--ca-focus)] focus:bg-white focus:ring-4 focus:ring-[var(--ca-ring)] disabled:opacity-60 lg:h-12";

// Keyframes for the auth screens. Rendered once by AuthScreen.
export const LOGIN_STYLES = `
@keyframes ca2-orb-a{0%,100%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(20px,-24px,0) scale(1.06)}}
@keyframes ca2-orb-b{0%,100%{transform:translate3d(0,0,0)}50%{transform:translate3d(-18px,18px,0) scale(.96)}}
@keyframes ca2-logo-in{0%{opacity:0;transform:scale(.3) rotate(-200deg)}65%{opacity:1;transform:scale(1.08) rotate(8deg)}100%{opacity:1;transform:none}}
@keyframes ca2-halo{0%,100%{opacity:.55;transform:scale(1)}50%{opacity:1;transform:scale(1.12)}}
@keyframes ca2-wiggle{0%,100%{transform:rotate(0)}25%{transform:rotate(-8deg) scale(1.06)}75%{transform:rotate(8deg) scale(1.06)}}
@keyframes ca2-spark{0%{opacity:0;transform:scale(.2) rotate(0)}35%{opacity:1;transform:scale(1.15) rotate(90deg)}100%{opacity:0;transform:scale(.4) rotate(200deg) translateY(-8px)}}
@keyframes ca2-word{0%{opacity:0;transform:translateY(60%)}6%,22%{opacity:1;transform:none}28%,100%{opacity:0;transform:translateY(-60%)}}
@keyframes ca2-rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes ca2-xp{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes ca2-shine{0%{transform:translateX(-120%) skewX(-20deg)}55%,100%{transform:translateX(320%) skewX(-20deg)}}
@keyframes ca2-burst{0%{opacity:0;transform:translateY(8px) scale(.8)}20%{opacity:1;transform:translateY(0) scale(1)}100%{opacity:0;transform:translateY(-34px) scale(1)}}
.ca2-orb-a{animation:ca2-orb-a 12s ease-in-out infinite}
.ca2-orb-b{animation:ca2-orb-b 14s ease-in-out infinite}
.ca2-logo{animation:ca2-logo-in .9s cubic-bezier(.22,1,.36,1) both}
.ca2-halo{animation:ca2-halo 3s ease-in-out infinite}
.ca2-mark{filter:drop-shadow(0 0 14px var(--ca-glow));transition:transform .3s ease}
.ca2-mark-hit{animation:ca2-wiggle .6s ease}
.ca2-spark{position:absolute;pointer-events:none;opacity:0;animation:ca2-spark .9s ease-out forwards}
.ca2-word{opacity:0;animation:ca2-word 12s ease-in-out infinite both}
.ca2-rise{animation:ca2-rise .55s cubic-bezier(.22,1,.36,1) both}
.ca2-xp{animation:ca2-xp 1.1s cubic-bezier(.22,1,.36,1) .4s both;transform-origin:left}
.ca2-shine{animation:ca2-shine 3.2s ease-in-out infinite}
.ca2-burst{animation:ca2-burst 1s ease-out forwards}
.ca2-scroll{scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.35) transparent}
@media (prefers-reduced-motion:reduce){
  .ca2-orb-a,.ca2-orb-b,.ca2-logo,.ca2-halo,.ca2-mark-hit,.ca2-spark,.ca2-rise,.ca2-xp,.ca2-shine,.ca2-burst{animation:none}
  .ca2-spark{display:none}
  .ca2-word{animation:none}
  .ca2-word:first-child{opacity:1}
}
`;
