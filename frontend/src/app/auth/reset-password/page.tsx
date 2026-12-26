"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock } from "lucide-react";

import {
  apiErrorMessage,
  authButtonClass,
  AuthError,
  authInputClass,
  AuthShell,
} from "../_components/auth-shell";

// Same rules as registration
function passwordProblem(password: string, confirm: string): string | null {
  if (password.length < 8) return "Password must be at least 8 characters long.";
  if (
    !/[A-Z]/.test(password) ||
    !/[a-z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[^A-Za-z0-9]/.test(password)
  ) {
    return "Password needs upper & lowercase letters, a number and a symbol.";
  }
  if (password !== confirm) return "Passwords do not match.";
  return null;
}

function ResetPasswordForm() {
  const token = useSearchParams().get("token");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [visible, setVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [linkError, setLinkError] = useState<string | null>(
    token ? null : "This reset link is incomplete. Please request a new one.",
  );
  const [done, setDone] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const problem = passwordProblem(password, confirm);
    setError(problem);
    if (problem) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/password-reset/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, new_password: password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        const message = apiErrorMessage(
          data,
          "Something went wrong. Please try again.",
        );
        // 400 means the link itself is bad, so retrying can't help
        if (res.status === 400) setLinkError(message);
        else setError(message);
        return;
      }
      setDone(true);
    } catch {
      setError("Failed to connect to the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const heading =
    "text-2xl font-semibold tracking-tight text-[#161616] xl:text-3xl";

  if (done || linkError) {
    return (
      <div role={done ? "status" : "alert"}>
        <h1 className={heading}>
          {done ? "Password changed" : "This link doesn't work"}
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-[#525252]">
          {done ? "You can now log in with your new password." : linkError}
        </p>
        <Link
          href={done ? "/auth/login" : "/auth/forgot-password"}
          className={`mt-6 ${authButtonClass}`}
        >
          {done ? "Go to login" : "Request a new link"}
        </Link>
      </div>
    );
  }

  return (
    <>
      <h1 className={heading}>Set a new password</h1>
      <p className="mt-1 text-[15px] leading-relaxed text-[#525252]">
        At least 8 characters, with upper &amp; lowercase letters, a number and
        a symbol.
      </p>
      <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
        {(
          [
            ["password", "New Password", password, setPassword],
            ["confirm", "Confirm New Password", confirm, setConfirm],
          ] as const
        ).map(([id, label, value, setValue]) => (
          <div key={id} className="flex flex-col gap-1">
            <label htmlFor={id} className="text-sm font-medium text-[#161616]">
              {label}
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#8D8D8D]" />
              <input
                id={id}
                type={visible ? "text" : "password"}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                autoComplete="new-password"
                maxLength={128}
                required
                className={`${authInputClass} pr-10`}
              />
              {id === "password" && (
                <button
                  type="button"
                  onClick={() => setVisible((v) => !v)}
                  aria-label={visible ? "Hide passwords" : "Show passwords"}
                  aria-pressed={visible}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8D8D8D] hover:text-[#525252]"
                >
                  {visible ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              )}
            </div>
          </div>
        ))}
        {error && <AuthError>{error}</AuthError>}
        <button
          type="submit"
          disabled={isSubmitting}
          className={authButtonClass}
        >
          {isSubmitting ? "Saving…" : "Change password"}
        </button>
      </form>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthShell>
      <Suspense fallback={null}>
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
