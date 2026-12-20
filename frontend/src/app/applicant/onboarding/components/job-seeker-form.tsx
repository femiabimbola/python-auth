"use client";

import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ChevronLeft,
  ChevronRight,
  Send,
  Loader2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { toast } from "sonner";

import {
  JobSeekerFormData,
  jobSeekerSchema,
  stepSchemas,
  stepNames,
  SalaryCurrency,
} from "../schema";
import { StepContact } from "./steps/step-contact";
import { StepProfessional } from "./steps/step-professional";
import { StepPreferences } from "./steps/step-preferences";
import { StepMedia } from "./steps/step-media";
import { StepReview } from "./steps/step-review";

const steps = [
  StepContact,
  StepProfessional,
  StepPreferences,
  StepMedia,
  StepReview,
];

const defaultValues: JobSeekerFormData = {
  phone_number: "",
  country: "",
  state: "",
  city: "",
  headline: "",
  summary: "",
  years_of_experience: null,
  preferred_job_type: null,
  preferred_workplace_type: null,
  preferred_salary_min: null,
  preferred_salary_max: null,
  preferred_salary_currency: SalaryCurrency.NGN,
  is_open_to_remote: true,
  is_open_to_relocation: false,
  resume_url: "",
  profile_image_url: "",
  is_profile_public: true,
};

export function JobSeekerForm() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const form = useForm({
    resolver: zodResolver(jobSeekerSchema),
    defaultValues,
    mode: "onChange",
  });

  const CurrentStepComponent = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;
  const isFirstStep = currentStep === 0;
  const progressPercent = ((currentStep + 1) / steps.length) * 100;

  const validateCurrentStep = useCallback(async () => {
    if (currentStep >= stepSchemas.length) return true;

    const currentSchema = stepSchemas[currentStep];
    const shape =
      "shape" in currentSchema
        ? currentSchema.shape
        : (currentSchema as any)._def.schema.shape;

    const fields = Object.keys(shape) as Array<keyof JobSeekerFormData>;
    return await form.trigger(fields);
  }, [currentStep, form]);

  const handleNext = useCallback(
    async (e?: React.SyntheticEvent) => {
      if (e) e.preventDefault();
      if (isLastStep) return;

      const isValid = await validateCurrentStep();
      if (isValid) setCurrentStep((prev) => prev + 1);
      else toast.error("Please fix the errors before proceeding.");
    },
    [isLastStep, validateCurrentStep],
  );

  const handleBack = useCallback(() => {
    if (!isFirstStep) setCurrentStep((prev) => prev - 1);
  }, [isFirstStep]);

  const handleSubmit = useCallback(
    async (data: JobSeekerFormData) => {
      const isFormValid = await form.trigger();
      if (!isFormValid) {
        toast.error("Validation failed. Please review all steps.");
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setIsSubmitting(true);

      const payload = {
        ...data,
        preferred_job_type: data.preferred_job_type
          ? data.preferred_job_type.toLowerCase()
          : null,
        preferred_workplace_type: data.preferred_workplace_type
          ? data.preferred_workplace_type.toLowerCase()
          : null,
        summary: data.summary?.trim() || null,
        resume_url: data.resume_url?.trim() || null,
        profile_image_url: data.profile_image_url?.trim() || null,
        years_of_experience: data.years_of_experience ?? null,
        preferred_salary_min: data.preferred_salary_min ?? 0,
        preferred_salary_max: data.preferred_salary_max ?? 0,
      };

      try {
        const response = await fetch("/api/users/job-seeker/profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal,
          credentials: "include",
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(
            errData.detail || errData.message || "Failed to create profile.",
          );
        }

        toast.success("Profile created successfully!", {
          description: "Your job seeker profile has been saved.",
        });

        // replace (not push) so Back doesn't return to the finished onboarding form
        router.replace("/applicant/dashboard");
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError")
          return;

        const message =
          error instanceof Error
            ? error.message
            : "Failed to connect to the server.";
        toast.error(message);
      } finally {
        setIsSubmitting(false);
      }
    },
    [form, router],
  );

  return (
    <div className="w-full max-w-2xl">
      {/* Brand header */}
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F62FE] shadow-lg shadow-[#0F62FE]/30">
            <Sparkles className="h-4 w-4 text-white" />
          </span>
          <span className="text-sm font-semibold tracking-wide text-[#161616]">
            HireHub
          </span>
        </div>
        <div className="text-sm text-[#525252]">
          Step{" "}
          <span className="font-semibold text-[#161616]">
            {currentStep + 1}
          </span>{" "}
          of {steps.length}
        </div>
      </div>

      {/* Hero heading */}
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-[#161616] sm:text-4xl">
          Create Your Profile
        </h1>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-[#525252]">
          Set up your job seeker profile to get discovered by top employers.
        </p>
      </div>

      <FormProvider {...form}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (isLastStep) form.handleSubmit(handleSubmit)(e);
            else handleNext(e);
          }}
        >
          <Card className="gap-0 overflow-hidden rounded-3xl border-[#E4E7EB] bg-white py-0 shadow-[0_30px_70px_-30px_rgba(22,22,22,0.35)]">
            <CardHeader className="border-b border-[#E4E7EB] bg-white px-6 py-5 sm:px-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-[#161616]">
                    {currentStep < stepNames.length
                      ? stepNames[currentStep]
                      : "Review & Submit"}
                  </h2>
                  <p className="mt-0.5 text-sm text-[#525252]">
                    Step {currentStep + 1} of {steps.length}
                  </p>
                </div>
                <div className="text-sm font-semibold text-[#0F62FE]">
                  {Math.round(progressPercent)}%
                </div>
              </div>

              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#E4E7EB]">
                <div
                  className="h-full rounded-full bg-linear-to-r from-[#0F62FE] to-[#00A3A6] transition-all duration-500 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </CardHeader>

            <CardContent className="min-h-[380px] px-6 py-6 sm:px-8 sm:py-8">
              <CurrentStepComponent />
            </CardContent>

            <CardFooter className="flex justify-between border-t border-[#E4E7EB] bg-[#F4F6F8]/50 px-6 py-4 sm:px-8">
              <Button
                type="button"
                variant="outline"
                onClick={handleBack}
                disabled={isFirstStep || isSubmitting}
                className="h-10 gap-1.5 rounded-xl border-[#DDE1E6] bg-white text-[#525252] hover:bg-white hover:text-[#161616] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </Button>

              {isLastStep ? (
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-10 min-w-[150px] gap-1.5 rounded-xl bg-[#0F62FE] text-white shadow-[0_10px_24px_-10px_rgba(15,98,254,0.85)] hover:bg-[#0043CE] focus-visible:ring-2 focus-visible:ring-[#0F62FE] focus-visible:ring-offset-2 disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Submit Profile
                    </>
                  )}
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleNext}
                  className="h-10 gap-1.5 rounded-xl bg-[#0F62FE] text-white shadow-[0_10px_24px_-10px_rgba(15,98,254,0.85)] hover:bg-[#0043CE] focus-visible:ring-2 focus-visible:ring-[#0F62FE] focus-visible:ring-offset-2"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              )}
            </CardFooter>
          </Card>
        </form>
      </FormProvider>
    </div>
  );
}