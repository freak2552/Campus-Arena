import type { CSSProperties, ReactNode } from "react";
import LoginHero from "./LoginHero";
import { LOGIN_STYLES, ROLE_THEME } from "./login-config";
import type { Role } from "./login-config";

type AuthScreenProps = {
  role: Role;
  children: ReactNode;
};

// Fixed full-screen frame. Only the right-hand form area scrolls.
export default function AuthScreen({ role, children }: AuthScreenProps) {
  const t = ROLE_THEME[role];

  const themeStyle = {
    "--ca-focus": t.focus,
    "--ca-ring": t.ring,
    "--ca-glow": t.glow,
    "--ca-link": t.link,
    "--ca-btn": t.button,
    "--ca-btn-text": t.buttonText,
    background: t.base,
  } as CSSProperties;

  return (
    <main
      className="relative h-dvh w-full overflow-hidden transition-colors duration-700"
      style={themeStyle}
    >
      <style>{LOGIN_STYLES}</style>

      {/* Background: dot grid and floating orbs in the role colours */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.085) 1px, transparent 1px)",
            backgroundSize: "26px 26px",
          }}
        />
        <div
          className="ca2-orb-a absolute -left-24 -top-24 h-80 w-80 rounded-full blur-3xl lg:h-96 lg:w-96"
          style={{ background: t.orbA }}
        />
        <div
          className="ca2-orb-b absolute -bottom-28 right-1/4 h-72 w-72 rounded-full blur-3xl lg:h-[28rem] lg:w-[28rem]"
          style={{ background: t.orbB }}
        />
        <div
          className="ca2-orb-a absolute -right-20 top-1/2 h-64 w-64 rounded-full blur-3xl"
          style={{ background: t.orbC }}
        />
        <div className="absolute -right-40 -top-40 hidden h-[34rem] w-[34rem] rounded-full border border-white/10 lg:block" />
      </div>

      <div className="relative z-10 flex h-full flex-col lg:grid lg:grid-cols-[1.05fr_0.95fr] lg:grid-rows-[minmax(0,1fr)] lg:gap-12 lg:px-12 lg:py-8">
        {/* Left: fixed, never scrolls */}
        <div className="flex shrink-0 items-center pt-4 lg:min-h-0 lg:pt-0">
          <LoginHero role={role} />
        </div>

        {/* Right: the only scrollable area */}
        <div className="ca2-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-5 pt-2 lg:px-0 lg:pb-0 lg:pt-0">
          <div className="flex min-h-full items-center justify-center py-4 lg:py-2">
            {children}
          </div>
        </div>
      </div>
    </main>
  );
}
