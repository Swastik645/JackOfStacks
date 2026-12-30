"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { BrandWordmark } from "./BrandMark";

export function AdminLoginForm() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError("Enter your admin username/email and password.");
      return;
    }
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        error?: string;
      };
      if (!res.ok || !data.authenticated) {
        setError(data.error ?? "Invalid credentials.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="editorial-grid flex min-h-screen flex-col items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-ink/12 bg-canvas p-8 shadow-[0_24px_70px_-24px_rgba(14,17,22,0.18)]">
        <div className="flex items-center justify-between border-b border-ink/10 pb-5">
          <BrandWordmark compact />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/12 bg-surface px-2.5 py-1 font-mono text-[9px] tracking-[0.18em] text-slate uppercase">
            <Lock className="h-3 w-3 text-crimson" aria-hidden="true" />
            Protected
          </span>
        </div>

        <div className="mt-6">
          <p className="font-mono text-[10px] tracking-[0.22em] text-brass uppercase">
            Admin Authentication
          </p>
          <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
            Sign in to DBMS Console
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate">
            Authorized studio administrators only. Sessions are stored hashed in PostgreSQL and expire after 12 hours.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label
              htmlFor="admin-identifier"
              className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-slate uppercase"
            >
              Username or Email
            </label>
            <input
              id="admin-identifier"
              type="text"
              autoComplete="username"
              autoFocus
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="admin"
              className="w-full rounded-lg border border-ink/15 bg-surface/60 px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-dim/75 focus:border-ink focus:bg-canvas focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-slate uppercase"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-lg border border-ink/15 bg-surface/60 py-2.5 pr-11 pl-3.5 text-sm text-ink placeholder:text-slate-dim/75 focus:border-ink focus:bg-canvas focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1.5 text-slate transition-colors hover:bg-surface-alt hover:text-ink"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-crimson">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-canvas transition-colors hover:bg-ink-soft disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {submitting ? "Verifying..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 border-t border-ink/10 pt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] text-slate uppercase transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-3 w-3" aria-hidden="true" />
            Return to public website
          </Link>
        </div>
      </div>
    </div>
  );
}
