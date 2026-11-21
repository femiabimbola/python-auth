"use client";

import { Controller, useFormContext } from "react-hook-form";
import { useMemo } from "react";
import { Phone, Globe, MapPin, ChevronDown } from "lucide-react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { countries } from "countries-list";
import { NigeriaSelect } from "react-nigeria-select";
import { JobSeekerFormData } from "../../schema";

const inputClass =
  "h-11 w-full rounded-xl border border-[#DDE1E6] bg-white px-3 pr-9 text-[15px] text-[#161616] placeholder:text-[#8D8D8D] outline-none transition-colors focus:border-[#0F62FE] focus:ring-2 focus:ring-[#0F62FE]/15 aria-invalid:border-[#DA1E28] aria-invalid:ring-[#DA1E28]/15";

const inputWithIconClass = `${inputClass} pl-9`;

const iconClass =
  "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8D8D8D]";

// Build the sorted country list once at module scope
const COUNTRY_OPTIONS = Object.entries(countries)
  .map(([code, data]) => ({ code, name: data.name }))
  .sort((a, b) => a.name.localeCompare(b.name));

export function StepContact() {
  const { control, watch, setValue } = useFormContext<JobSeekerFormData>();
  const selectedCountry = watch("country");
  const isNigeria = selectedCountry === "NG";

  return (
    <div className="space-y-6">
      {/* Section header — unchanged */}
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
        {/* Phone — unchanged */}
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
                  className={inputWithIconClass}
                  aria-invalid={fieldState.invalid}
                />
              </div>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Country — native <select> with reliable data */}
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
                <select
                  id={field.name}
                  {...field}
                  onChange={(e) => {
                    field.onChange(e.target.value);
                    setValue("state", "");
                    setValue("city", "");
                  }}
                  aria-invalid={fieldState.invalid}
                  className={`${inputWithIconClass} appearance-none cursor-pointer`}
                >
                  <option value="">Select a country</option>
                  {COUNTRY_OPTIONS.map(({ code, name }) => (
                    <option key={code} value={code}>
                      {name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8D8D8D]" />
              </div>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Nigeria vs the rest */}
        {isNigeria ? (
          <div className="md:col-span-2">
            <Controller
              name="state"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel className="text-sm font-medium text-[#161616]">
                    State & LGA
                  </FieldLabel>
                  <NigeriaSelect
                    onChange={(values) => {
                      field.onChange(values.state);
                      setValue("city", values.lga);
                    }}
                    required
                    selectClassName={inputClass}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>
        ) : (
          <>
            <Controller
              name="state"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel
                    htmlFor={field.name}
                    className="text-sm font-medium text-[#161616]"
                  >
                    State / Province
                  </FieldLabel>
                  <div className="relative">
                    <MapPin className={iconClass} />
                    <Input
                      {...field}
                      id={field.name}
                      placeholder="e.g., California"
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
                      placeholder="e.g., San Francisco"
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
          </>
        )}
      </div>
    </div>
  );
}