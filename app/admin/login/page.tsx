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

export default function AdminLoginPage() {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: "admin", userId, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed. Check your details and try again.");
        return;
      }

      window.location.href = "/admin/dashboard";
    } catch (err) {
      console.error("Admin login error:", err);
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Link
        href="/auth/login"
        className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-blue-700"
      >
        <span aria-hidden>←</span> Back to login options
      </Link>

      <h1 className="mt-6 text-3xl font-bold text-slate-900">Admin login</h1>
      <p className="mt-2 text-slate-500">
        Log in to manage your college on Campus Arena.
      </p>

      <form onSubmit={handleLogin} className="mt-8 space-y-5">
        <ErrorBanner message={error} />

        <Field
          id="userId"
          label="Admin ID"
          value={userId}
          onChange={setUserId}
          placeholder="Enter your admin ID"
          autoComplete="username"
        />

        <PasswordField
          id="password"
          label="Password"
          value={password}
          onChange={setPassword}
          placeholder="Enter your password"
          autoComplete="current-password"
        />

        <SubmitButton
          loading={loading}
          idleText="Log in"
          loadingText="Logging in..."
        />
      </form>

      <div className="mt-8 rounded-xl bg-blue-50 px-4 py-4 text-center text-sm text-slate-600">
        New to Campus Arena?{" "}
        <Link
          href="/admin/register"
          className="font-semibold text-blue-700 underline-offset-4 hover:underline"
        >
          Register your college
        </Link>
      </div>
    </AuthLayout>
  );
}