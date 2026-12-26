"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import type { LucideIcon } from "lucide-react";
import {
  Briefcase,
  Building2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";
import useSWRMutation from "swr/mutation";
import * as z from "zod";

// Mirrors the backend rules in UserCreate (users/schemas.py) so errors show inline.
const registerSchema = z
  .object({
    first_name: z
      .string()
      .trim()
      .min(2, "First name must be at least 2 characters."),
    last_name: z
      .string()
      .trim()
      .min(2, "Last name must be at least 2 characters."),
    email: z.email("Please enter a valid email address."),
    account_type: z
      .string()
      .refine(
        (v) => v === "employer" || v === "job_seeker",
        "Please select an account type.",
      ),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters long.")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter.")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter.")
      .regex(/[0-9]/, "Password must contain at least one number.")
      .regex(/[^A-Za-z0-9]/, "Password must contain at least one symbol."),
    confirm_password: z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords do not match.",
    path: ["confirm_password"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

const FORM_FIELDS: (keyof RegisterFormValues)[] = [
  "first_name",
  "last_name",
  "email",
  "account_type",
  "password",
  "confirm_password",
];

const ACCOUNT_TYPES: {
  value: "job_seeker" | "employer";
  label: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    value: "job_seeker",
    label: "Job Seeker",
    description: "I'm looking for opportunities",
    icon: User,
  },
  {
    value: "employer",
    label: "Employer",
    description: "I'm hiring talent",
    icon: Building2,
  },
];

type ValidationIssue = { loc?: (string | number)[]; msg: string };
type ErrorBody = { detail?: string | ValidationIssue[] };

class RegisterError extends Error {
  constructor(
    message: string,
    public status: number,
    public data: ErrorBody,
  ) {
    super(message);
  }
}

async function registerFetcher(
  url: string,
  { arg }: { arg: RegisterFormValues },
) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      first_name: arg.first_name,
      last_name: arg.last_name,
      email: arg.email,
      password: arg.password,
      account_type: arg.account_type,
      confirm_password: arg.confirm_password,
    }),
  });

  const data: ErrorBody = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new RegisterError(
      typeof data.detail === "string" ? data.detail : "Registration failed",
      response.status,
      data,
    );
  }
  return data;
}

function inputClass(invalid: boolean, extra = "") {
  return [
    "w-full rounded-xl border py-2.5 pl-10 text-[15px] text-[#161616] outline-none transition-colors placeholder:text-[#8D8D8D] focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60",
    invalid
      ? "border-[#DA1E28] focus:border-[#DA1E28] focus:ring-[#DA1E28]/15"
      : "border-[#DDE1E6] focus:border-[#0F62FE] focus:ring-[#0F62FE]/15",
    extra || "pr-4",
  ].join(" ");
}

function FieldErrorText({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs text-[#DA1E28]">{message}</p>;
}

export function RegisterForm() {
  const router = useRouter();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  const registerUrl = `${apiUrl}/api/auth/register`;

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const form = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
      account_type: "",
      password: "",
      confirm_password: "",
    },
  });

  const { trigger, isMutating } = useSWRMutation(registerUrl, registerFetcher);

  async function onSubmit(values: RegisterFormValues) {
    setApiError(null);

    try {
      await trigger(values);
      router.push(
        `/auth/verify-email?email=${encodeURIComponent(values.email)}`,
      );
    } catch (err) {
      if (!(err instanceof RegisterError)) {
        setApiError("Failed to connect to the server.");
        return;
      }
      const data = err.data;

      if (err.status === 422 && Array.isArray(data.detail)) {
        data.detail.forEach((detailErr) => {
          const fieldName = detailErr.loc?.[1] as keyof RegisterFormValues;
          if (FORM_FIELDS.includes(fieldName)) {
            form.setError(fieldName, {
              type: "server",
              message: detailErr.msg.replace(/^Value error,\s*/i, ""),
            });
          } else {
            setApiError(detailErr.msg.replace(/^Value error,\s*/i, ""));
          }
        });
      } else {
        setApiError(err.message || "Registration failed.");
      }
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
          href="/auth/login"
          className="text-sm font-medium text-[#0F62FE] hover:underline"
        >
          Log In
        </Link>
      </div>

      {/* Desktop top header */}
      <div className="hidden justify-end text-sm text-gray-600 lg:flex">
        <span>Already have an account? </span>
        <Link
          href="/auth/login"
          className="ml-1 flex items-center font-semibold text-[#0F62FE] hover:underline"
        >
          Log In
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
          Create Account
        </h1>
        <p className="mt-1 text-[15px] leading-relaxed text-[#525252]">
          Join HireNaija and take the next step
        </p>
      </div>

      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="mt-4 flex flex-col gap-3.5"
      >
        {/* Account type */}
        <Controller
          name="account_type"
          control={form.control}
          render={({ field, fieldState }) => (
            <fieldset className="flex flex-col gap-1">
              <legend className="mb-1 text-sm font-medium text-[#161616]">
                I am a...
              </legend>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {ACCOUNT_TYPES.map(
                  ({ value, label, description, icon: Icon }) => {
                    const selected = field.value === value;
                    return (
                      <label
                        key={value}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-[#0F62FE]/30 ${
                          selected
                            ? "border-[#0F62FE] bg-[#0F62FE]/5"
                            : fieldState.invalid
                              ? "border-[#DA1E28] hover:bg-[#F4F6F8]"
                              : "border-[#DDE1E6] hover:bg-[#F4F6F8]"
                        } ${isMutating ? "pointer-events-none opacity-60" : ""}`}
                      >
                        <input
                          type="radio"
                          name={field.name}
                          value={value}
                          checked={selected}
                          onChange={() => field.onChange(value)}
                          onBlur={field.onBlur}
                          disabled={isMutating}
                          className="sr-only"
                        />
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            selected
                              ? "bg-[#0F62FE] text-white"
                              : "bg-[#0F62FE]/10 text-[#0F62FE]"
                          }`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="flex flex-col">
                          <span className="text-sm font-semibold text-[#161616]">
                            {label}
                          </span>
                          <span className="text-xs text-[#525252]">
                            {description}
                          </span>
                        </span>
                      </label>
                    );
                  },
                )}
              </div>
              <FieldErrorText message={fieldState.error?.message} />
            </fieldset>
          )}
        />

        {/* First & last name */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {(
            [
              ["first_name", "First Name", "Enter first name", "given-name"],
              ["last_name", "Last Name", "Enter last name", "family-name"],
            ] as const
          ).map(([name, label, placeholder, autoComplete]) => (
            <Controller
              key={name}
              name={name}
              control={form.control}
              render={({ field, fieldState }) => (
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor={field.name}
                    className="text-sm font-medium text-[#161616]"
                  >
                    {label}
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#8D8D8D]" />
                    <input
                      {...field}
                      id={field.name}
                      type="text"
                      placeholder={placeholder}
                      autoComplete={autoComplete}
                      disabled={isMutating}
                      aria-invalid={fieldState.invalid}
                      className={inputClass(fieldState.invalid)}
                    />
                  </div>
                  <FieldErrorText message={fieldState.error?.message} />
                </div>
              )}
            />
          ))}
        </div>

        {/* Email */}
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <div className="flex flex-col gap-1">
              <label
                htmlFor={field.name}
                className="text-sm font-medium text-[#161616]"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#8D8D8D]" />
                <input
                  {...field}
                  id={field.name}
                  type="email"
                  placeholder="Enter your email address"
                  autoComplete="email"
                  disabled={isMutating}
                  aria-invalid={fieldState.invalid}
                  className={inputClass(fieldState.invalid)}
                />
              </div>
              <FieldErrorText message={fieldState.error?.message} />
            </div>
          )}
        />

        {/* Password & confirm password (side by side; hint shows while the password field has focus) */}
        <div className="group/pw flex flex-col gap-1">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {(
              [
                [
                  "password",
                  "Password",
                  "Create a password",
                  showPassword,
                  setShowPassword,
                ],
                [
                  "confirm_password",
                  "Confirm Password",
                  "Re-enter password",
                  showConfirmPassword,
                  setShowConfirmPassword,
                ],
              ] as const
            ).map(([name, label, placeholder, visible, setVisible]) => (
              <Controller
                key={name}
                name={name}
                control={form.control}
                render={({ field, fieldState }) => (
                  <div
                    className={`flex flex-col gap-1 ${name === "password" ? "pw-field" : ""}`}
                  >
                    <label
                      htmlFor={field.name}
                      className="text-sm font-medium text-[#161616]"
                    >
                      {label}
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#8D8D8D]" />
                      <input
                        {...field}
                        id={field.name}
                        type={visible ? "text" : "password"}
                        placeholder={placeholder}
                        autoComplete="new-password"
                        disabled={isMutating}
                        aria-invalid={fieldState.invalid}
                        aria-describedby={
                          name === "password" ? "password-hint" : undefined
                        }
                        className={inputClass(fieldState.invalid, "pr-10")}
                      />
                      <button
                        type="button"
                        onClick={() => setVisible((v) => !v)}
                        aria-label={
                          visible
                            ? `Hide ${label.toLowerCase()}`
                            : `Show ${label.toLowerCase()}`
                        }
                        aria-pressed={visible}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8D8D8D] hover:text-[#525252] focus:outline-none focus-visible:text-[#525252]"
                      >
                        {visible ? (
                          <EyeOff className="h-5 w-5" />
                        ) : (
                          <Eye className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                    <FieldErrorText message={fieldState.error?.message} />
                  </div>
                )}
              />
            ))}
          </div>
          {!form.formState.errors.password && (
            <p
              id="password-hint"
              className="hidden text-xs text-[#8D8D8D] group-has-[.pw-field:focus-within]/pw:block"
            >
              At least 8 characters, with upper &amp; lowercase letters, a
              number and a symbol.
            </p>
          )}
        </div>

        {/* Error */}
        {apiError && (
          <p
            role="alert"
            className="rounded-xl border border-[#DA1E28]/25 bg-[#DA1E28]/5 px-3.5 py-2.5 text-sm text-[#A2191F]"
          >
            {apiError}
          </p>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={isMutating}
          className="mt-1 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0F62FE] text-[15px] font-medium text-white shadow-[0_10px_24px_-10px_rgba(15,98,254,0.85)] transition-colors hover:bg-[#0043CE] focus-visible:ring-2 focus-visible:ring-[#0F62FE] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isMutating && <Loader2 className="h-5 w-5 animate-spin" />}
          {isMutating ? "Creating Account…" : "Create Account"}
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
        By creating an account, you agree to our{" "}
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
