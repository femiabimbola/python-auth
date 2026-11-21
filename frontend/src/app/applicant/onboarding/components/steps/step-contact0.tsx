"use client";

import { Controller, useFormContext } from "react-hook-form";
import { Phone, Globe, MapPin, MapPinned } from "lucide-react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { JobSeekerFormData } from "../../schema";

const inputClass =
  "h-11 rounded-xl border-[#DDE1E6] pl-9 text-[15px] text-[#161616] placeholder:text-[#8D8D8D] focus:border-[#0F62FE] focus:ring-2 focus:ring-[#0F62FE]/15 aria-invalid:border-[#DA1E28] aria-invalid:ring-[#DA1E28]/15";

const iconClass =
  "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8D8D8D]";

export function StepContact() {
  const { control } = useFormContext<JobSeekerFormData>();

  return (
    <div className="space-y-6">
      {/* Section header */}
      <div className="flex items-start gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0F62FE]/10 text-[#0F62FE] ring-1 ring-[#0F62FE]/15">
          <Phone className="h-5 w-5" />
        </span>
        <div>
          <h3 className="text-base font-semibold text-[#161616]">
            Contact & Identity
          </h3>
          <p className="mt-0.5 text-sm text-[#525252]">
            How employers can reach you
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Phone */}
        <Controller
          name="phone_number"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel
                htmlFor={field.name}
                className="text-sm font-medium text-[#161616]"
              >
                Phone Number
              </FieldLabel>
              <div className="relative">
                <Phone className={iconClass} />
                <Input
                  {...field}
                  id={field.name}
                  type="tel"
                  placeholder="+2348012345678"
                  className={inputClass}
                  aria-invalid={fieldState.invalid}
                />
              </div>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Country */}
        <Controller
          name="country"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel
                htmlFor={field.name}
                className="text-sm font-medium text-[#161616]"
              >
                Country
              </FieldLabel>
              <div className="relative">
                <Globe className={iconClass} />
                <Input
                  {...field}
                  id={field.name}
                  placeholder="Nigeria"
                  className={inputClass}
                  aria-invalid={fieldState.invalid}
                />
              </div>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* State */}
        <Controller
          name="state"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel
                htmlFor={field.name}
                className="text-sm font-medium text-[#161616]"
              >
                State
              </FieldLabel>
              <div className="relative">
                <MapPinned className={iconClass} />
                <Input
                  {...field}
                  id={field.name}
                  placeholder="Lagos"
                  className={inputClass}
                  aria-invalid={fieldState.invalid}
                />
              </div>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* City */}
        <Controller
          name="city"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel
                htmlFor={field.name}
                className="text-sm font-medium text-[#161616]"
              >
                City
              </FieldLabel>
              <div className="relative">
                <MapPin className={iconClass} />
                <Input
                  {...field}
                  id={field.name}
                  placeholder="Ikeja"
                  className={inputClass}
                  aria-invalid={fieldState.invalid}
                />
              </div>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
    </div>
  );
}