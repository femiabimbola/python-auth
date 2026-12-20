import { fetchApi } from '@/lib/fetch-api';
// import { JobSeekerForm } from "./components/job-seeker-form";
import { JobSeekerForm } from './components/job-seeker-form';
import { Toaster } from "@/components/ui/sonner";
import { redirect } from "next/navigation";

// Define the possible outcomes of checking the profile
type ProfileCheckResult =
  | { status: 'exists' }
  | { status: 'not_found' }
  | { status: 'unauthorized' }
  | { status: 'error'; message: string };

async function checkJobSeekerProfile(): Promise<ProfileCheckResult> {
  try {
    const res = await fetchApi('/api/users/job-seeker/profile', { cache: 'no-store' });

    if (res.status === 401) return { status: 'unauthorized' };
    if (res.status === 404) return { status: 'not_found' };
    if (res.status === 200) return { status: 'exists' };

    const body = await res.json().catch(() => ({}));
    return { status: 'error', message: body.detail || `HTTP ${res.status}` };
  } catch (err) {
    return {
      status: 'error',
      message: err instanceof Error ? err.message : 'Unknown error',
    };
  }
}

export default async function Home() {
  const result = await checkJobSeekerProfile();

  if (result.status === 'unauthorized') redirect('/login');
  if (result.status === 'exists') redirect('/applicant/dashboard');

  if (result.status === 'error') {
    console.error("Failed to check profile:", result.message);
  }

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#F4F6F8] antialiased">
      {/* Ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -right-40 -top-40 h-128 w-lg rounded-full bg-[#0F62FE]/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-128 w-lg rounded-full bg-[#00A3A6]/10 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(22,22,22,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(22,22,22,0.045)_1px,transparent_1px)] bg-size-[48px_48px] mask-[radial-gradient(ellipse_at_center,black_15%,transparent_72%)]" />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-3xl flex-col items-center px-4 py-8 sm:px-6 lg:py-12">
        <JobSeekerForm />
      </div>

      <Toaster position="bottom-right" richColors />
    </main>
  );
}