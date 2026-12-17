"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import AuthScreen from "@/components/auth/login/AuthScreen";
import LoginCard from "@/components/auth/login/LoginCard";
import type { Role } from "@/components/auth/login/login-config";

export default function LoginPage() {
  const [role, setRole] = useState<Role>("student");
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  function handleRoleChange(next: Role) {
    if (submitting || success) return;
    setRole(next);
    setError("");
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!userId.trim() || !password.trim()) {
      setError("Please enter both your ID and password.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, userId: userId.trim(), password }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(data?.message || "Login failed. Please try again.");
        setSubmitting(false);
        return;
      }

      const userRole = data?.user?.role;
      const destination =
        userRole === "STUDENT" ? "/student" : userRole === "TEACHER" ? "/teacher" : null;

      if (!destination) {
        setError("This account can't sign in here.");
        setSubmitting(false);
        return;
      }

      // Short celebration, then a full load so the session cookie is read.
      setSuccess(true);
      window.setTimeout(() => {
        window.location.href = destination;
      }, 900);
    } catch (err) {
      console.error("Login error:", err);
      setError("Unable to connect to the server.");
      setSubmitting(false);
    }
  }

  return (
    <AuthScreen role={role}>
      <LoginCard
        role={role}
        onRoleChange={handleRoleChange}
        userId={userId}
        onUserIdChange={setUserId}
        password={password}
        onPasswordChange={setPassword}
        showPassword={showPassword}
        onTogglePassword={() => setShowPassword((value) => !value)}
        error={error}
        submitting={submitting}
        success={success}
        onSubmit={handleLogin}
      />
    </AuthScreen>
  );
}
