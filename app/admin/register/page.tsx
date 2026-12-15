"use client";

import { useState } from "react";
import Link from "next/link";
import AuthLayout from "@/components/admin/auth/AuthLayout";
import {
  ErrorBanner,
  Field,
  PasswordField,
  SubmitButton,
} from "@/components/admin/auth/AuthFields";

export default function AdminRegisterPage() {
  const [fullName, setFullName] = useState("");
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");

  const [collegeName, setCollegeName] = useState("");
  const [collegeCode, setCollegeCode] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [createdCollegeId, setCreatedCollegeId] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!agreeTerms) {
      setError("Please agree to the Terms of Service and Privacy Policy.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/admin/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          userId,
          email,
          password,
          collegeName,
          collegeCode,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Registration failed. Please try again.");
        return;
      }

      setCreatedCollegeId(data.college.collegeId);
    } catch (err) {
      console.error("Admin registration error:", err);
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Success state ---------- */
  if (createdCollegeId) {
    return (
      <AuthLayout>
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-2xl text-blue-700">
            ✓
          </div>
          <h1 className="mt-5 text-3xl font-bold text-slate-900">
            Account created
          </h1>
          <p className="mt-2 text-slate-500">
            Your admin account and college are ready. Save your College ID, you
            will need it to manage your college.
          </p>

          <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 px-4 py-5">
            <p className="text-sm text-slate-500">Your College ID</p>
            <p className="mt-1 select-all break-all text-2xl font-bold text-blue-700">
              {createdCollegeId}
            </p>
          </div>

          <Link
            href="/admin/login"
            className="mt-6 block w-full rounded-xl bg-blue-600 px-4 py-3.5 text-base font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-600/30"
          >
            Continue to login
          </Link>
        </div>
      </AuthLayout>
    );
  }

  /* ---------- Form ---------- */
  return (
    <AuthLayout>
      <Link
        href="/auth/login"
        className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-blue-700"
      >
        <span aria-hidden>←</span> Back to login options
      </Link>

      <h1 className="mt-6 text-3xl font-bold text-slate-900">
        Create admin account
      </h1>
      <p className="mt-2 text-slate-500">
        Create your admin account and register your college on Campus Arena.
      </p>

      {/* Prominent "already have an account" bar */}
      <div className="mt-6 flex flex-col gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 sm:flex-row sm:items-center sm:justify-between">
        <span className="font-medium text-slate-700">
          Already have an account?
        </span>
        <Link
          href="/admin/login"
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-center text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-600/30"
        >
          Log in
        </Link>
      </div>

      <form onSubmit={handleRegister} className="mt-8 space-y-5">
        <ErrorBanner message={error} />

        {/* Admin information */}
        <h2 className="text-lg font-semibold text-slate-900">
          Admin information
        </h2>

        <Field
          id="fullName"
          label="Full name"
          value={fullName}
          onChange={setFullName}
          placeholder="Enter your full name"
          autoComplete="name"
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field
            id="userId"
            label="Admin ID"
            value={userId}
            onChange={setUserId}
            placeholder="Choose an admin ID"
            autoComplete="username"
          />
          <Field
            id="email"
            label="Email"
            type="email"
            value={email}
            onChange={setEmail}
            placeholder="you@college.edu"
            autoComplete="email"
          />
        </div>

        {/* College information */}
        <h2 className="border-t border-slate-100 pt-6 text-lg font-semibold text-slate-900">
          College information
        </h2>

        <Field
          id="collegeName"
          label="College name"
          value={collegeName}
          onChange={setCollegeName}
          placeholder="Enter your college name"
        />

        <Field
          id="collegeCode"
          label="College code"
          value={collegeCode}
          onChange={(v) => setCollegeCode(v.toUpperCase())}
          placeholder="Example: YSM"
          hint="A short code for your college. It is saved in capital letters."
        />

        {/* Security */}
        <h2 className="border-t border-slate-100 pt-6 text-lg font-semibold text-slate-900">
          Security
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <PasswordField
            id="password"
            label="Password"
            value={password}
            onChange={setPassword}
            placeholder="At least 8 characters"
            autoComplete="new-password"
          />
          <PasswordField
            id="confirmPassword"
            label="Confirm password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            placeholder="Re-enter password"
            autoComplete="new-password"
          />
        </div>

        {/* Terms */}
        <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={agreeTerms}
            onChange={(e) => setAgreeTerms(e.target.checked)}
            className="mt-0.5 h-4 w-4 cursor-pointer accent-blue-600"
          />
          <span>I agree to the Terms of Service and Privacy Policy.</span>
        </label>

        <SubmitButton
          loading={loading}
          idleText="Create admin account"
          loadingText="Creating account..."
        />
      </form>
    </AuthLayout>
  );
}