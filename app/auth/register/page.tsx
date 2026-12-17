"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Check, Eye, EyeOff, Loader2 } from "lucide-react";
import AuthScreen from "@/components/auth/login/AuthScreen";
import RoleToggle from "@/components/auth/login/RoleToggle";
import { INPUT_CLASS, ROLE_THEME } from "@/components/auth/login/login-config";
import type { Role } from "@/components/auth/login/login-config";

export default function RegisterPage() {
  const [role, setRole] = useState<Role>("student");
  const [fullName, setFullName] = useState("");
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const t = ROLE_THEME[role];
  const busy = submitting || success;

  function handleRoleChange(next: Role) {
    if (busy) return;
    setRole(next);
    setError("");
  }

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!fullName.trim() || !userId.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill in all the fields.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!agreed) {
      setError("Please accept the Terms & Conditions to continue.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          fullName: fullName.trim(),
          userId: userId.trim(),
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(data?.message || "Registration failed. Please try again.");
        setSubmitting(false);
        return;
      }

      setSuccess(true);
      window.setTimeout(() => {
        window.location.href = "/auth/login";
      }, 1200);
    } catch (err) {
      console.error("Registration error:", err);
      setError("Unable to connect to the server.");
      setSubmitting(false);
    }
  }

  return (
    <AuthScreen role={role}>
      <div
        className="ca2-rise relative w-full max-w-[460px] rounded-3xl border border-white/70 bg-white/95 p-5 text-slate-800 shadow-2xl backdrop-blur-xl sm:p-6 lg:p-7"
        style={{ boxShadow: `0 30px 80px -20px ${t.glow}` }}
      >
        <div className="mb-3 flex items-center justify-between">
          <Link href="/auth/login" className="text-xs font-bold text-[var(--ca-link)] hover:underline">
            ← Back to Sign In
          </Link>
        </div>

        <div className="mb-4 text-center">
          <h1 className="text-xl font-extrabold text-slate-900 lg:text-[1.7rem]">Create Your Account</h1>
          <p className="mt-1 text-sm font-medium text-slate-500">Join your college community</p>
        </div>

        <RoleToggle role={role} onChange={handleRoleChange} disabled={busy} />

        <form onSubmit={handleRegister} className="flex flex-col gap-3.5 lg:gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="fullName" className="text-xs font-bold text-slate-700">Full Name</label>
            <input
              id="fullName"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Enter your full name"
              disabled={busy}
              className={INPUT_CLASS}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="userId" className="text-xs font-bold text-slate-700">{t.idLabel}</label>
            <input
              id="userId"
              type="text"
              autoComplete="username"
              value={userId}
              onChange={(event) => setUserId(event.target.value)}
              placeholder={role === "student" ? "Enter your student ID" : "Enter your teacher ID"}
              disabled={busy}
              className={INPUT_CLASS}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-xs font-bold text-slate-700">Email Address</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email"
              disabled={busy}
              className={INPUT_CLASS}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-xs font-bold text-slate-700">Password</label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Create a password"
                disabled={busy}
                className={`${INPUT_CLASS} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide passwords" : "Show passwords"}
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                {showPassword ? <EyeOff size={17} aria-hidden /> : <Eye size={17} aria-hidden />}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="confirmPassword" className="text-xs font-bold text-slate-700">Confirm Password</label>
            <input
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Confirm your password"
              disabled={busy}
              className={INPUT_CLASS}
            />
          </div>

          <label className="flex items-start gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(event) => setAgreed(event.target.checked)}
              disabled={busy}
              className="mt-1 h-4 w-4 shrink-0"
              style={{ accentColor: t.focus }}
            />
            <span>
              I agree to the{" "}
              <Link href="#" className="font-semibold text-[var(--ca-link)] hover:underline">Terms & Conditions</Link>{" "}
              and{" "}
              <Link href="#" className="font-semibold text-[var(--ca-link)] hover:underline">Privacy Policy</Link>
            </span>
          </label>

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
                  <Check size={18} aria-hidden /> Account created!
                </>
              ) : submitting ? (
                <>
                  <Loader2 size={18} aria-hidden className="animate-spin" /> Creating account…
                </>
              ) : (
                <>
                  Create Account <ArrowRight size={18} aria-hidden />
                </>
              )}
            </button>

            {success && (
              <span aria-hidden className="ca2-burst pointer-events-none absolute right-6 top-0 text-sm font-extrabold text-[var(--ca-link)]">
                +10 XP
              </span>
            )}
          </div>
        </form>

        <div className="mt-5 flex flex-col items-center gap-3 text-sm text-slate-600 sm:flex-row sm:justify-between">
          <p>
            Already have an account?{" "}
            <Link href="/auth/login" className="font-bold text-[var(--ca-link)] hover:underline">Sign In</Link>
          </p>

          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-700"
          >
            ⚙ Admin Login
          </Link>
        </div>
      </div>
    </AuthScreen>
  );
}
