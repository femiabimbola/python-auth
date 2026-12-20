
import { AuthBanner } from "./_components/auth-banner";
import { LoginForm } from "./_components/login-form";

export default function LoginPage() {
  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#F4F6F8] antialiased">
      {/* Ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -right-40 -top-40 h-128 w-lg rounded-full bg-[#0F62FE]/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-128 w-lg rounded-full bg-[#00A3A6]/10 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(22,22,22,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(22,22,22,0.045)_1px,transparent_1px)] bg-size-[48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_15%,transparent_72%)]" />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid w-full overflow-hidden rounded-3xl border border-[#E4E7EB] bg-white shadow-[0_30px_70px_-30px_rgba(22,22,22,0.35)] lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1fr)]">
          <AuthBanner />
          <LoginForm />
        </div>
      </div>
    </main>
  );
}