
"use client";

import { Controller, useFormContext } from "react-hook-form";
import {
  Briefcase,
  Clock,
  FileText,
} from "lucide-react";

import {
  Field,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { JobSeekerFormData } from "../../schema";
import { cn } from "@/lib/utils";

const inputClass =
  "h-11 w-full rounded-xl border border-[#DDE1E6] bg-white px-3 pr-9 text-[15px] text-[#161616] placeholder:text-[#8D8D8D] outline-none transition-colors focus:border-[#0F62FE] focus:ring-2 focus:ring-[#0F62FE]/15 aria-invalid:border-[#DA1E28] aria-invalid:ring-[#DA1E28]/15";

const inputWithIconClass = `${inputClass} pl-9`;

const iconClass =
  "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8D8D8D]";

export function StepProfessional() {
  const { control, watch } = useFormContext<JobSeekerFormData>();

  const summary = watch("summary") || "";
  const maxChars = 2000;

  return (
    <div className="space-y-6">
      {/* Section header */}
      <div className="flex items-start gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0F62FE]/10 text-[#0F62FE] ring-1 ring-[#0F62FE]/15">
          <Briefcase className="h-5 w-5" />
        </span>

        <div>
          <h3 className="text-base font-semibold text-[#161616]">
            Professional Information
          </h3>

          <p className="mt-0.5 text-sm text-[#525252]">
            Showcase your professional background
          </p>
        </div>
      </div>

      {/* Professional headline */}
      <Controller
        name="headline"
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel
              htmlFor={field.name}
              className="text-sm font-medium text-[#161616]"
            >
              Professional Headline
            </FieldLabel>

            <div className="relative">
              <Briefcase className={iconClass} />

              <Input
                {...field}
                id={field.name}
                placeholder="Senior Python Developer"
                className={inputWithIconClass}
                aria-invalid={fieldState.invalid}
              />
            </div>

            {fieldState.invalid && (
              <FieldError errors={[fieldState.error]} />
            )}
          </Field>
        )}
      />

      {/* Years of experience */}
      <Controller
        name="years_of_experience"
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel
              htmlFor={field.name}
              className="text-sm font-medium text-[#161616]"
            >
              Years of Experience
            </FieldLabel>

            <div className="relative">
              <Clock className={iconClass} />

              <Input
                {...field}
                id={field.name}
                type="number"
                min={0}
                max={50}
                placeholder="5"
                className={inputWithIconClass}
                aria-invalid={fieldState.invalid}
                value={field.value ?? ""}
                onChange={(e) =>
                  field.onChange(
                    e.target.value
                      ? Number(e.target.value)
                      : null
                  )
                }
              />
            </div>

            {fieldState.invalid && (
              <FieldError errors={[fieldState.error]} />
            )}
          </Field>
        )}
      />

      {/* Professional summary */}
      <Controller
        name="summary"
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel
              htmlFor={field.name}
              className="text-sm font-medium text-[#161616]"
            >
              Professional Summary
            </FieldLabel>

            <div className="relative">
              <FileText className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[#8D8D8D]" />

              <Textarea
                {...field}
                id={field.name}
                placeholder="Tell employers about your background, skills, achievements, and career goals..."
                className="min-h-36 w-full resize-y rounded-xl border border-[#DDE1E6] bg-white pl-9 pr-3 pt-3 text-[15px] text-[#161616] placeholder:text-[#8D8D8D] outline-none transition-colors focus:border-[#0F62FE] focus:ring-2 focus:ring-[#0F62FE]/15 aria-invalid:border-[#DA1E28] aria-invalid:ring-[#DA1E28]/15"
                maxLength={maxChars}
                aria-invalid={fieldState.invalid}
              />
            </div>

            <div className="flex items-start justify-between gap-3">
              {fieldState.invalid ? (
                <FieldError errors={[fieldState.error]} />
              ) : (
                <p className="text-xs text-[#8D8D8D]">
                  Highlight your key skills and achievements
                </p>
              )}

              <span
                className={cn(
                  "shrink-0 text-xs tabular-nums",
                  summary.length > maxChars * 0.9
                    ? "text-amber-600"
                    : "text-[#8D8D8D]"
                )}
              >
                {summary.length}/{maxChars}
              </span>
            </div>
          </Field>
        )}
      />
    </div>
  );
}
