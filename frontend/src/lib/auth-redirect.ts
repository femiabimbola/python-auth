/** Where to send a user right after login, based on role and onboarding state. */
export function resolveRedirect(role: string, hasProfile: boolean): string {
  switch (role) {
    case "employer":
      return hasProfile ? "/employer/dashboard" : "/employer/onboarding";
    case "job_seeker":
      return hasProfile ? "/applicant/dashboard" : "/applicant/onboarding";
    case "admin":
    case "superadmin":
      return "/odin";
    default:
      return "/";
  }
}
