import { Zap } from "lucide-react";
import LogoMark from "./LogoMark";
import { ROLE_THEME } from "./login-config";
import type { Role } from "./login-config";

export default function LoginHero({ role }: { role: Role }) {
  const t = ROLE_THEME[role];

  return (
    <section className="flex w-full flex-col gap-4 px-4 text-white lg:gap-7 lg:px-0">
      {/* Brand row: camouflaged logo that takes the role colour */}
      <div className="ca2-logo flex items-center gap-3 lg:gap-5">
        <LogoMark src={t.logo} accent={t.accent} glow={t.glow} />

        <p className="text-2xl font-extrabold tracking-tight lg:text-[2.4rem] lg:leading-none">
          Campus <span style={{ color: t.accent }}>Arena</span>
        </p>
      </div>

      {/* Role hero, desktop only so the layout stays fixed */}
      <div key={role} className="hidden flex-col gap-6 lg:flex">
        <div className="ca2-rise">
          <h2 className="text-[clamp(2.5rem,6vh,4rem)] font-extrabold leading-[1.02] tracking-tight text-white">
            {t.heading}
          </h2>

          <span
            className="relative mt-1 block h-[1.15em] overflow-hidden text-[clamp(1.5rem,3.5vh,2.25rem)] font-extrabold leading-[1.02] tracking-tight"
            style={{ color: t.accent }}
          >
            {t.words.map((word, index) => (
              <span
                key={word}
                className="ca2-word absolute left-0 top-0 whitespace-nowrap"
                style={{ animationDelay: `${index * 3}s` }}
              >
                {word}
              </span>
            ))}
          </span>

          <p className="mt-3 text-base font-medium text-slate-300">{t.tagline}</p>
        </div>

        <div className="ca2-rise max-w-md">
          <div className="mb-2 flex items-center justify-between text-xs font-bold text-slate-300">
            <span className="flex items-center gap-1.5">
              <Zap size={14} aria-hidden style={{ color: t.accent }} />
              {t.level}
            </span>
            <span>{t.xp * 10} / 1000 XP</span>
          </div>

          <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="ca2-xp h-full rounded-full"
              style={{ width: `${t.xp}%`, background: t.pill }}
            />
          </div>
        </div>

        <ul className="grid max-w-xl grid-cols-2 gap-3">
          {t.features.map((feature) => {
            const Icon = feature.icon;

            return (
              <li
                key={feature.title}
                className="ca2-rise flex items-start gap-3 rounded-2xl border border-white/15 bg-white/[0.06] p-4 backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white/[0.1]"
              >
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{ background: `${t.accent}33`, color: t.accent }}
                >
                  <Icon size={20} aria-hidden />
                </span>

                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-white">{feature.title}</h3>
                  <p className="mt-0.5 text-xs leading-snug text-slate-300">{feature.description}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
