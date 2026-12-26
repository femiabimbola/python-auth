"use client";

import { Briefcase, Eye, EyeOff, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { resolveRedirect } from "@/lib/auth-redirect";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Set when login fails only because this email still needs its code entered
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);

  const router = useRouter();

  async function handleSubmit(e: { preventDefault: () => void }) {
    e.preventDefault();
    setError(null);
    setUnverifiedEmail(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "include",
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        const detail = data?.detail;
        if (
          res.status === 403 &&
          typeof detail === "string" &&
          /not verified/i.test(detail)
        ) {
          setUnverifiedEmail(email);
        }
        throw new Error(
          typeof detail === "string" ? detail : "Invalid email or password",
        );
      }

      const { role, has_profile } = (await res.json()) as {
        role: string;
        has_profile: boolean;
      };

      router.replace(resolveRedirect(role, has_profile));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="flex flex-col px-6 py-6 sm:px-10 sm:py-7 lg:px-12">
      {/* Mobile brand header */}
      <div className="mb-5 flex items-center justify-between lg:hidden">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F62FE]">
            <Briefcase className="h-5 w-5 text-white" strokeWidth={2.2} />
          </span>
          <span className="text-sm font-semibold tracking-wide text-[#161616]">
            HireNaija
          </span>
        </div>
        <Link
          href="/auth/register"
          className="text-sm font-medium text-[#0F62FE] hover:underline"
        >
          Sign Up
        </Link>
      </div>

      {/* Desktop top header */}
      <div className="hidden justify-end text-sm text-gray-600 lg:flex">
        <span>Don&apos;t have an account? </span>
        <Link
          href="/auth/register"
          className="ml-1 flex items-center font-semibold text-[#0F62FE] hover:underline"
        >
          Sign Up
          <svg
            className="ml-1 h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M14 5l7 7m0 0l-7 7m7-7H3"
            />
          </svg>
        </Link>
      </div>

      {/* Title */}
      <div className="mt-2 lg:mt-3">
        <h1 className="text-2xl font-semibold tracking-tight text-[#161616] xl:text-3xl">
          Welcome Back!
        </h1>
        <p className="mt-1 text-[15px] leading-relaxed text-[#525252]">
          Log in to your account to continue
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3.5">
        {/* Email */}
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-[#161616]">
            Email Address
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#8D8D8D]" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              autoComplete="email"
              required
              className="w-full rounded-xl border border-[#DDE1E6] py-2.5 pl-10 pr-4 text-[15px] text-[#161616] outline-none transition-colors placeholder:text-[#8D8D8D] focus:border-[#0F62FE] focus:ring-2 focus:ring-[#0F62FE]/15"
            />
          </div>
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-[#161616]">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#8D8D8D]" />
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              className="w-full rounded-xl border border-[#DDE1E6] py-2.5 pl-10 pr-10 text-[15px] text-[#161616] outline-none transition-colors placeholder:text-[#8D8D8D] focus:border-[#0F62FE] focus:ring-2 focus:ring-[#0F62FE]/15"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8D8D8D] hover:text-[#525252] focus:outline-none focus-visible:text-[#525252]"
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Remember / Forgot */}
        <div className="flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-gray-300 text-[#0F62FE] focus:ring-[#0F62FE]"
              defaultChecked
            />
            <span className="text-sm text-[#525252]">Remember me</span>
          </label>
          <Link
            href="/auth/forgot-password"
            className="text-sm font-medium text-[#0F62FE] hover:underline"
          >
            Forgot Password?
          </Link>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-[#DA1E28]/25 bg-[#DA1E28]/5 px-3.5 py-2.5 text-sm text-[#A2191F]"
          >
            {error}
            {unverifiedEmail && (
              <>
                {" "}
                <Link
                  href={`/auth/verify-email?email=${encodeURIComponent(unverifiedEmail)}`}
                  className="font-semibold text-[#0F62FE] hover:underline"
                >
                  Verify your email
                </Link>
              </>
            )}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 h-11 w-full rounded-xl bg-[#0F62FE] text-[15px] font-medium text-white shadow-[0_10px_24px_-10px_rgba(15,98,254,0.85)] transition-colors hover:bg-[#0043CE] focus-visible:ring-2 focus-visible:ring-[#0F62FE] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Logging in…" : "Log In"}
        </button>
      </form>

      {/* Divider */}
      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#E4E7EB]" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="bg-white px-4 text-[#8D8D8D]">or</span>
        </div>
      </div>

      {/* Social */}
      <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
        <button
          type="button"
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#DDE1E6] py-2.5 text-sm font-medium text-[#161616] transition-colors hover:bg-[#F4F6F8]"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          Continue with Google
        </button>
        <button
          type="button"
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#DDE1E6] py-2.5 text-sm font-medium text-[#161616] transition-colors hover:bg-[#F4F6F8]"
        >
          <svg
            className="h-5 w-5 text-[#0A66C2]"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
          </svg>
          Continue with LinkedIn
        </button>
      </div>

      {/* Terms */}
      <p className="mt-4 text-center text-xs text-[#8D8D8D]">
        By continuing, you agree to our{" "}
        <Link href="#" className="font-medium text-[#0F62FE] hover:underline">
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link href="#" className="font-medium text-[#0F62FE] hover:underline">
          Privacy Policy
        </Link>
        .
      </p>
    </section>
  );
}