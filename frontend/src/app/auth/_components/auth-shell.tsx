import type { ReactNode } from "react";
import { Briefcase } from "lucide-react";

import { AuthBanner } from "../login/_components/auth-banner";

/** Shared page frame for the auth screens: background, dark brand panel, form panel. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#F4F6F8] antialiased">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -right-40 -top-40 h-128 w-lg rounded-full bg-[#0F62FE]/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-128 w-lg rounded-full bg-[#00A3A6]/10 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-4 py-4 sm:px-6 lg:px-8">
        <div className="grid w-full overflow-hidden rounded-2xl border border-[#E4E7EB] bg-white shadow-[0_30px_70px_-30px_rgba(22,22,22,0.35)] lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1fr)]">
          <AuthBanner />
          <section className="flex flex-col justify-center px-6 py-6 sm:px-10 sm:py-8 lg:px-12">
            <div className="mb-5 flex items-center gap-2.5 lg:hidden">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F62FE]">
                <Briefcase className="h-5 w-5 text-white" strokeWidth={2.2} />
              </span>
              <span className="text-sm font-semibold tracking-wide text-[#161616]">
                HireNaija
              </span>
            </div>
            {children}
          </section>
        </div>
      </div>
    </main>
  );
}

export const authInputClass =
  "w-full rounded-xl border border-[#DDE1E6] py-2.5 pl-10 text-[15px] text-[#161616] outline-none transition-colors placeholder:text-[#8D8D8D] focus:border-[#0F62FE] focus:ring-2 focus:ring-[#0F62FE]/15 aria-invalid:border-[#DA1E28]";

export const authButtonClass =
  "flex h-11 w-full items-center justify-center rounded-xl bg-[#0F62FE] text-[15px] font-medium text-white shadow-[0_10px_24px_-10px_rgba(15,98,254,0.85)] transition-colors hover:bg-[#0043CE] focus-visible:ring-2 focus-visible:ring-[#0F62FE] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

export function AuthError({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded-xl border border-[#DA1E28]/25 bg-[#DA1E28]/5 px-3.5 py-2.5 text-sm text-[#A2191F]"
    >
      {children}
    </p>
  );
}

/** FastAPI sends `detail` as text, or as a list of field errors on a 422. */
export function apiErrorMessage(data: unknown, fallback: string): string {
  const detail = (data as { detail?: unknown } | null)?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && typeof detail[0]?.msg === "string") {
    return detail[0].msg.replace(/^Value error,\s*/i, "");
  }
  return fallback;
}
