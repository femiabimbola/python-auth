"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";

import {
  apiErrorMessage,
  authButtonClass,
  AuthError,
  authInputClass,
  AuthShell,
} from "../_components/auth-shell";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/password-reset/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(
          apiErrorMessage(data, "Something went wrong. Please try again."),
        );
        return;
      }
      setSent(true);
    } catch {
      setError("Failed to connect to the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell>
      <h1 className="text-2xl font-semibold tracking-tight text-[#161616] xl:text-3xl">
        {sent ? "Check your email" : "Forgot your password?"}
      </h1>

      {sent ? (
        <p
          role="status"
          className="mt-2 text-[15px] leading-relaxed text-[#525252]"
        >
          If an account exists for{" "}
          <span className="font-medium text-[#161616]">{email}</span>, we&apos;ve
          sent a link to reset your password. It expires in 30 minutes. If you
          don&apos;t see it, check your spam folder, or wait 5 minutes before
          asking for another.
        </p>
      ) : (
        <>
          <p className="mt-1 text-[15px] leading-relaxed text-[#525252]">
            Enter your email and we&apos;ll send you a link to set a new one.
          </p>
          <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="email"
                className="text-sm font-medium text-[#161616]"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#8D8D8D]" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  autoComplete="email"
                  required
                  className={`${authInputClass} pr-4`}
                />
              </div>
            </div>
            {error && <AuthError>{error}</AuthError>}
            <button
              type="submit"
              disabled={isSubmitting}
              className={authButtonClass}
            >
              {isSubmitting ? "Sending…" : "Send reset link"}
            </button>
          </form>
        </>
      )}

      <Link
        href="/auth/login"
        className="mt-6 inline-flex items-center gap-1.5 self-center text-sm font-medium text-[#0F62FE] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to login
      </Link>
    </AuthShell>
  );
}
