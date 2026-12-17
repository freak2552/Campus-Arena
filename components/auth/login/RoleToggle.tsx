import { GraduationCap, Presentation } from "lucide-react";
import { ROLE_THEME } from "./login-config";
import type { Role } from "./login-config";

const OPTIONS: { role: Role; hint: string; Icon: typeof GraduationCap }[] = [
  { role: "student", hint: "Learn · Compete · Grow", Icon: GraduationCap },
  { role: "teacher", hint: "Teach · Create · Inspire", Icon: Presentation },
];

type RoleToggleProps = {
  role: Role;
  onChange: (role: Role) => void;
  disabled?: boolean;
};

export default function RoleToggle({ role, onChange, disabled }: RoleToggleProps) {
  const t = ROLE_THEME[role];

  return (
    <div
      role="tablist"
      aria-label="Account role"
      className="relative mb-5 grid grid-cols-2 rounded-full border border-slate-200 bg-slate-100 p-1"
    >
      <span
        aria-hidden
        className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full shadow-md transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          background: t.pill,
          transform: role === "teacher" ? "translateX(100%)" : "translateX(0)",
        }}
      />

      {OPTIONS.map(({ role: optionRole, hint, Icon }) => {
        const active = role === optionRole;
        const label = ROLE_THEME[optionRole].heading;

        let textClass = "text-slate-600 hover:text-slate-900";
        if (active) {
          textClass = optionRole === "student" ? "text-slate-950" : "text-white";
        }

        return (
          <button
            key={optionRole}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={disabled}
            onClick={() => onChange(optionRole)}
            className={`relative z-10 flex items-center justify-center gap-2 rounded-full px-2 py-2 text-left transition-colors duration-300 disabled:cursor-not-allowed ${textClass}`}
          >
            <Icon size={20} aria-hidden />
            <span className="leading-tight">
              <span className="block text-[16px] font-extrabold sm:text-lg">{label}</span>
              <span className="hidden text-[10px] opacity-80 sm:block">{hint}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
