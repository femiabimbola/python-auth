
"use client";

import { Controller, useFormContext } from "react-hook-form";
import {
  Briefcase,
  Building2,
  Wallet,
  Monitor,
  Plane,
  ArrowRightLeft,
  ChevronDown,
  Banknote,
} from "lucide-react";

import {
  Field,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";

import { Input } from "@/components/ui/input";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Switch } from "@/components/ui/switch";

import {
  JobSeekerFormData,
  JobType,
  WorkplaceType,
  SalaryCurrency,
} from "../../schema";

const inputClass =
  "h-11 w-full rounded-xl border border-[#DDE1E6] bg-white px-3 pr-9 text-[15px] text-[#161616] placeholder:text-[#8D8D8D] outline-none transition-colors focus:border-[#0F62FE] focus:ring-2 focus:ring-[#0F62FE]/15 aria-invalid:border-[#DA1E28] aria-invalid:ring-[#DA1E28]/15";

const selectTriggerClass =
  "h-11 w-full rounded-xl border border-[#DDE1E6] bg-white px-3 text-[15px] text-[#161616] shadow-none outline-none transition-colors focus:border-[#0F62FE] focus:ring-2 focus:ring-[#0F62FE]/15 data-[placeholder]:text-[#8D8D8D]";

const iconClass =
  "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8D8D8D]";

const jobTypeOptions = [
  { value: JobType.FULL_TIME, label: "Full Time" },
  { value: JobType.PART_TIME, label: "Part Time" },
  { value: JobType.CONTRACT, label: "Contract" },
  { value: JobType.INTERNSHIP, label: "Internship" },
  { value: JobType.FREELANCE, label: "Freelance" },
];

const workplaceOptions = [
  { value: WorkplaceType.ONSITE, label: "On-site" },
  { value: WorkplaceType.HYBRID, label: "Hybrid" },
  { value: WorkplaceType.REMOTE, label: "Remote" },
];

const currencyOptions = [
  { value: SalaryCurrency.NGN, label: "₦ NGN (Naira)" },
  { value: SalaryCurrency.USD, label: "$ USD (Dollar)" },
  { value: SalaryCurrency.EUR, label: "€ EUR (Euro)" },
  { value: SalaryCurrency.GBP, label: "£ GBP (Pound)" },
];

export function StepPreferences() {
  const { control } = useFormContext<JobSeekerFormData>();

  return (
    <div className="space-y-6">
      {/* Section header */}
      <div className="flex items-start gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0F62FE]/10 text-[#0F62FE] ring-1 ring-[#0F62FE]/15">
          <Wallet className="h-5 w-5" />
        </span>

        <div>
          <h3 className="text-base font-semibold text-[#161616]">
            Work Preferences
          </h3>

          <p className="mt-0.5 text-sm text-[#525252]">
            Set your ideal job criteria
          </p>
        </div>
      </div>

      {/* Job type and workplace */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Controller
          name="preferred_job_type"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel
                htmlFor={field.name}
                className="text-sm font-medium text-[#161616]"
              >
                Preferred Job Type
              </FieldLabel>

              <Select
                onValueChange={(val) =>
                  field.onChange(val as JobType)
                }
                value={field.value || ""}
              >
                <SelectTrigger
                  id={field.name}
                  className={selectTriggerClass}
                  aria-invalid={fieldState.invalid}
                >
                  <Briefcase className="mr-2 h-4 w-4 shrink-0 text-[#8D8D8D]" />
                  <SelectValue placeholder="Select job type" />
                </SelectTrigger>

                <SelectContent>
                  {jobTypeOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />

        <Controller
          name="preferred_workplace_type"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel
                htmlFor={field.name}
                className="text-sm font-medium text-[#161616]"
              >
                Workplace Type
              </FieldLabel>

              <Select
                onValueChange={(val) =>
                  field.onChange(val as WorkplaceType)
                }
                value={field.value || ""}
              >
                <SelectTrigger
                  id={field.name}
                  className={selectTriggerClass}
                  aria-invalid={fieldState.invalid}
                >
                  <Building2 className="mr-2 h-4 w-4 shrink-0 text-[#8D8D8D]" />
                  <SelectValue placeholder="Select workplace" />
                </SelectTrigger>

                <SelectContent>
                  {workplaceOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />
      </div>

      {/* Salary expectations */}
      <div className="space-y-4 rounded-2xl border border-[#DDE1E6] bg-[#F8FAFC] p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F62FE]/10 text-[#0F62FE]">
            <Banknote className="h-5 w-5" />
          </span>

          <div>
            <h4 className="text-sm font-semibold text-[#161616]">
              Salary Expectations
            </h4>

            <p className="mt-0.5 text-xs text-[#525252]">
              Set your preferred salary range
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-[1fr_auto_1fr]">
          {/* Minimum salary */}
          <Controller
            name="preferred_salary_min"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel
                  htmlFor={field.name}
                  className="text-xs font-medium text-[#525252]"
                >
                  Minimum Salary
                </FieldLabel>

                <div className="relative">
                  <Wallet className={iconClass} />

                  <Input
                    {...field}
                    id={field.name}
                    type="number"
                    min={0}
                    placeholder="Minimum"
                    className={`${inputClass} pl-9`}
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

          <div className="hidden h-11 items-center justify-center text-[#8D8D8D] md:flex">
            <ArrowRightLeft className="h-4 w-4" />
          </div>

          {/* Maximum salary */}
          <Controller
            name="preferred_salary_max"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel
                  htmlFor={field.name}
                  className="text-xs font-medium text-[#525252]"
                >
                  Maximum Salary
                </FieldLabel>

                <div className="relative">
                  <Wallet className={iconClass} />

                  <Input
                    {...field}
                    id={field.name}
                    type="number"
                    min={0}
                    placeholder="Maximum"
                    className={`${inputClass} pl-9`}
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
        </div>

        {/* Currency */}
        <Controller
          name="preferred_salary_currency"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel
                htmlFor={field.name}
                className="text-xs font-medium text-[#525252]"
              >
                Salary Currency
              </FieldLabel>

              <Select
                onValueChange={(val) =>
                  field.onChange(val as SalaryCurrency)
                }
                value={field.value || ""}
              >
                <SelectTrigger
                  id={field.name}
                  className={selectTriggerClass}
                  aria-invalid={fieldState.invalid}
                >
                  <Wallet className="mr-2 h-4 w-4 shrink-0 text-[#8D8D8D]" />
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>

                <SelectContent>
                  {currencyOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />
      </div>

      {/* Additional preferences */}
      <div className="space-y-3">
        <p className="text-sm font-semibold text-[#161616]">
          Additional Preferences
        </p>

        {/* Remote work */}
        <Controller
          name="is_open_to_remote"
          control={control}
          render={({ field }) => (
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#DDE1E6] bg-white p-4 transition-colors hover:border-[#0F62FE]/40">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F62FE]/10 text-[#0F62FE]">
                  <Monitor className="h-5 w-5" />
                </span>

                <div className="space-y-1">
                  <p className="text-sm font-medium text-[#161616]">
                    Open to Remote Work
                  </p>

                  <p className="text-xs leading-5 text-[#525252]">
                    Include remote positions in your job recommendations
                  </p>
                </div>
              </div>

              <Switch
                checked={field.value ?? false}
                onCheckedChange={field.onChange}
                aria-label="Open to remote work"
                className="data-[state=checked]:bg-[#0F62FE]"
              />
            </div>
          )}
        />

        {/* Relocation */}
        <Controller
          name="is_open_to_relocation"
          control={control}
          render={({ field }) => (
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#DDE1E6] bg-white p-4 transition-colors hover:border-[#0F62FE]/40">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F62FE]/10 text-[#0F62FE]">
                  <Plane className="h-5 w-5" />
                </span>

                <div className="space-y-1">
                  <p className="text-sm font-medium text-[#161616]">
                    Open to Relocation
                  </p>

                  <p className="text-xs leading-5 text-[#525252]">
                    Willing to relocate for the right opportunity
                  </p>
                </div>
              </div>

              <Switch
                checked={field.value ?? false}
                onCheckedChange={field.onChange}
                aria-label="Open to relocation"
                className="data-[state=checked]:bg-[#0F62FE]"
              />
            </div>
          )}
        />
      </div>
    </div>
  );
}
