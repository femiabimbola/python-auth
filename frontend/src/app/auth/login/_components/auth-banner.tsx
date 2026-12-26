import {
  Search,
  ChartNoAxesCombined,
  ShieldCheck,
  Briefcase,
  Users,
} from "lucide-react";

const FEATURES = [
  {
    icon: Search,
    title: "Explore Top Opportunities",
    description: "Across leading companies",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Build Your Career",
    description: "With the right opportunities",
  },
  {
    icon: Users,
    title: "Connect with Employers",
    description: "Directly and easily",
  },
] as const;

function TealSwash() {
  return (
    <svg
      viewBox="0 0 100 9"
      preserveAspectRatio="none"
      className="absolute -bottom-1 left-0 h-2 w-full"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2.5 6.2 C 28 1.2, 72 1.2, 97.5 5"
        stroke="#00ABB8"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AuthBanner() {
  return (
    <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#161616] p-8 lg:flex">
      {/* Ambient background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-20 -top-24 h-80 w-80 rounded-full bg-[#0F62FE]/45 blur-3xl" />
        <div className="absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-[#00A3A6]/35 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.07)_1px,transparent_1px)] bg-size-[48px_48px]" />
      </div>

      {/* Brand */}
      <div className="relative flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F62FE] shadow-lg shadow-[#0F62FE]/30">
          <Briefcase className="h-5 w-5 text-white" strokeWidth={2.2} />
        </span>
        <span className="text-sm font-semibold tracking-wide text-white">
          HireNaija
        </span>
      </div>

      {/* Hero content */}
      <div className="relative my-6 space-y-4">
        <h2 className="max-w-xs text-3xl font-semibold leading-[1.15] tracking-tight text-white xl:text-4xl">
          Your Next
          <br />
          Opportunity
          <br />
          <span className="relative inline-block">
            Awaits
            <TealSwash />
          </span>
        </h2>

        <p className="max-w-sm text-sm leading-relaxed text-white/60">
          Find great jobs, grow your career, and achieve more with{" "}
          <span className="font-semibold text-white/90">HireNaija</span>.
        </p>

        <ul className="space-y-3 pt-1">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <li key={title} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15 backdrop-blur">
                <Icon
                  className="h-5 w-5 text-white"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </span>
              <span className="flex flex-col">
                <span className="text-sm font-semibold text-white">
                  {title}
                </span>
                <span className="text-xs leading-relaxed text-white/50">
                  {description}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Footer */}
      <div className="relative flex items-center gap-2 text-xs text-white/40">
        <ShieldCheck className="h-4 w-4 text-[#00A3A6]" />
        Secure, encrypted sign-in
      </div>
    </aside>
  );
}