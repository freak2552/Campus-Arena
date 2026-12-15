"use client";

import { DotLottieReact } from "@lottiefiles/dotlottie-react";

type AuthLayoutProps = {
  children: React.ReactNode;
};

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main className="flex min-h-screen bg-white lg:h-screen lg:overflow-hidden">
      {/* Left: animation panel (fixed full-height on large screens) */}
      <section className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 p-12 text-white lg:flex lg:h-full">
        {/* soft background shapes */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-blue-400/20" />

        <div className="relative z-10 text-2xl font-bold tracking-tight">
          Campus Arena
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[520px]">
          <DotLottieReact
            src="/animations/work.lottie"
            loop
            autoplay
          />
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="text-3xl font-bold leading-tight">
            Run your college on Campus Arena
          </h2>
          <p className="mt-3 text-blue-100">
            Set up your college, manage students and keep everything in one
            place.
          </p>
        </div>
      </section>

      {/* Right: scrollable form panel */}
      <section className="flex w-full justify-center bg-slate-50 px-5 py-10 sm:px-10 lg:h-full lg:w-1/2 lg:overflow-y-auto">
        <div className="my-auto w-full max-w-[520px] rounded-3xl bg-white p-6 shadow-[0_20px_60px_rgba(37,99,235,0.12)] ring-1 ring-blue-100 sm:p-10">
          {children}
        </div>
      </section>
    </main>
  );
}