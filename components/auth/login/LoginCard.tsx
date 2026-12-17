import Link from "next/link";
import type { FormEvent } from "react";
import { ArrowRight, Check, Eye, EyeOff, Loader2 } from "lucide-react";
import RoleToggle from "./RoleToggle";
import { INPUT_CLASS, ROLE_THEME } from "./login-config";
import type { Role } from "./login-config";

type LoginCardProps = {
  role: Role;
  onRoleChange: (role: Role) => void;
  userId: string;
  onUserIdChange: (value: string) => void;
  password: string;
  onPasswordChange: (value: string) => void;
  showPassword: boolean;
  onTogglePassword: () => void;
  error: string;
  submitting: boolean;
  success: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export default function LoginCard({
  role,
  onRoleChange,
  userId,
  onUserIdChange,
  password,
  onPasswordChange,
  showPassword,
  onTogglePassword,
  error,
  submitting,
  success,
  onSubmit,
}: LoginCardProps) {
  const t = ROLE_THEME[role];
  const busy = submitting || success;

  return (
    <div
      className="ca2-rise relative w-full max-w-[440px] rounded-3xl border border-white/70 bg-white/95 p-5 text-slate-800 shadow-2xl backdrop-blur-xl sm:p-6 lg:p-7"
      style={{ boxShadow: `0 30px 80px -20px ${t.glow}` }}
    >
      <div className="mb-4 text-center lg:mb-5">
        <h1 className="text-xl font-extrabold text-slate-900 lg:text-[1.7rem]">
          <span className="hidden lg:inline">Welcome to </span>
          Campus Arena
        </h1>
        <p className="mt-1 text-sm font-medium text-slate-500">Sign in to continue your journey</p>
      </div>

      <RoleToggle role={role} onChange={onRoleChange} disabled={busy} />

      <form onSubmit={onSubmit} className="flex flex-col gap-3.5 lg:gap-4" noValidate>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="userId" className="text-xs font-bold text-slate-700">
            {t.idLabel}
          </label>
          <input
            id="userId"
            type="text"
            autoComplete="username"
            value={userId}
            onChange={(event) => onUserIdChange(event.target.value)}
            placeholder={t.idPlaceholder}
            disabled={busy}
            className={INPUT_CLASS}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-xs font-bold text-slate-700">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => onPasswordChange(event.target.value)}
              placeholder="Enter your password"
              disabled={busy}
              className={`${INPUT_CLASS} pr-11`}
            />
            <button
              type="button"
              onClick={onTogglePassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              {showPassword ? <EyeOff size={17} aria-hidden /> : <Eye size={17} aria-hidden />}
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <Link href="/auth/forgot-password" className="text-xs font-semibold text-[var(--ca-link)] hover:underline">
            Forgot password?
          </Link>
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
            {error}
          </p>
        )}

        <div className="relative">
          <button
            type="submit"
            disabled={busy}
            className="relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-full text-sm font-extrabold text-[var(--ca-btn-text)] transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed"
            style={{ background: "var(--ca-btn)", boxShadow: "0 12px 26px -8px var(--ca-glow)" }}
          >
            <span aria-hidden className="ca2-shine pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-white/40" />

            {success ? (
              <>
                <Check size={18} aria-hidden /> Entering the arena…
              </>
            ) : submitting ? (
              <>
                <Loader2 size={18} aria-hidden className="animate-spin" /> Signing in…
              </>
            ) : (
              <>
                Sign In <ArrowRight size={18} aria-hidden />
              </>
            )}
          </button>

          {success && (
            <span aria-hidden className="ca2-burst pointer-events-none absolute right-6 top-0 text-sm font-extrabold text-[var(--ca-link)]">
              +50 XP
            </span>
          )}
        </div>
      </form>

      <div className="mt-5 flex flex-col items-center gap-3 text-sm text-slate-600 sm:flex-row sm:justify-between">
        <p>
          New here?{" "}
          <Link href="/auth/register" className="font-bold text-[var(--ca-link)] hover:underline">
            Create an account
          </Link>
        </p>

        <Link
          href="/admin/register"
          className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-700"
        >
          ⚙ Admin Login
        </Link>
      </div>
    </div>
  );
}
