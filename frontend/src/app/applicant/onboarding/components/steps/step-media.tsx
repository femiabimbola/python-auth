"use client";

import { useState } from "react";
import { Controller, useFormContext } from "react-hook-form";

import {
  FileText,
  Image as ImageIcon,
  Eye,
  EyeOff,
  ShieldCheck,
  Upload,
  FileCheck,
  CheckCircle2,
  Loader2,
  X,
} from "lucide-react";

import { uploadJobSeekerFile } from "@/lib/upload-job-seeker-file";

import {
  Field,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";

import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

import { JobSeekerFormData } from "../../schema";

export function StepMedia() {
  const {
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<JobSeekerFormData>();

  const isPublic = watch("is_profile_public");
  const resumeUrl = watch("resume_url");
  const profileImageUrl = watch("profile_image_url");

  const [resumeUploading, setResumeUploading] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);

  const [uploadError, setUploadError] = useState<{
    resume?: string;
    image?: string;
  }>({});

  const [resumeName, setResumeName] = useState("");
  const [imagePreview, setImagePreview] = useState("");

  const inputClass =
    "h-11 w-full rounded-xl border border-[#DDE1E6] bg-white px-3 text-[15px] text-[#161616] placeholder:text-[#8D8D8D] outline-none transition-colors focus:border-[#0F62FE] focus:ring-2 focus:ring-[#0F62FE]/15";

  const uploadFile = async (
    file: File,
    type: "resume" | "profile-image"
  ) => {
    const isResume = type === "resume";

    setUploadError((prev) => ({
      ...prev,
      [isResume ? "resume" : "image"]: undefined,
    }));

    if (isResume) {
      setResumeUploading(true);
    } else {
      setImageUploading(true);
    }

    try {
      const result = await uploadJobSeekerFile(file, type);

      if (isResume) {
        setValue("resume_url", result.object_key, {
          shouldValidate: true,
          shouldDirty: true,
        });

        setResumeName(file.name);
      } else {
        setValue("profile_image_url", result.object_key, {
          shouldValidate: true,
          shouldDirty: true,
        });

        setImagePreview((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(file);
        });
      }
    } catch (error) {
      setUploadError((prev) => ({
        ...prev,
        [isResume ? "resume" : "image"]:
          error instanceof Error
            ? error.message
            : "File upload failed. Please try again.",
      }));
    } finally {
      if (isResume) {
        setResumeUploading(false);
      } else {
        setImageUploading(false);
      }
    }
  };

  const removeResume = () => {
    setValue("resume_url", "", {
      shouldValidate: true,
      shouldDirty: true,
    });
    setResumeName("");
    setUploadError((prev) => ({ ...prev, resume: undefined }));
  };

  const removeImage = () => {
    setValue("profile_image_url", "", {
      shouldValidate: true,
      shouldDirty: true,
    });

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
      setImagePreview("");
    }

    setUploadError((prev) => ({ ...prev, image: undefined }));
  };

  return (
    <div className="space-y-6">

      {/* Section header */}
      <div className="flex items-start gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0F62FE]/10 text-[#0F62FE] ring-1 ring-[#0F62FE]/15">
          <FileText className="h-5 w-5" />
        </span>

        <div>
          <h3 className="text-base font-semibold text-[#161616]">
            Media & Visibility
          </h3>

          <p className="mt-0.5 text-sm text-[#525252]">
            Add your professional documents and manage your profile visibility
          </p>
        </div>
      </div>

      {/* Resume section */}
      <div className="space-y-4 rounded-2xl border border-[#DDE1E6] bg-white p-4 sm:p-5">

        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F62FE]/10 text-[#0F62FE]">
            <FileText className="h-5 w-5" />
          </span>

          <div>
            <h4 className="text-sm font-semibold text-[#161616]">
              Resume
            </h4>

            <p className="mt-0.5 text-xs text-[#525252]">
              Share your resume with potential employers
            </p>
          </div>
        </div>

        <Field>
          <FieldLabel
            htmlFor="resume-upload"
            className="text-sm font-medium text-[#161616]"
          >
            Upload Resume (PDF)
          </FieldLabel>

          {!resumeUrl ? (
            <div className="rounded-xl border border-dashed border-[#DDE1E6] bg-[#F8FAFC] p-4 transition-colors hover:border-[#0F62FE]/50">

              <label
                htmlFor="resume-upload"
                className={`flex cursor-pointer flex-col items-center justify-center gap-2 text-center ${
                  resumeUploading ? "pointer-events-none opacity-60" : ""
                }`}
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F62FE]/10 text-[#0F62FE]">
                  {resumeUploading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Upload className="h-5 w-5" />
                  )}
                </span>

                <div>
                  <p className="text-sm font-medium text-[#161616]">
                    {resumeUploading
                      ? "Uploading resume..."
                      : "Click to upload your resume"}
                  </p>

                  <p className="mt-1 text-xs text-[#8D8D8D]">
                    PDF only · Maximum 5 MB
                  </p>
                </div>
              </label>

              <Input
                id="resume-upload"
                type="file"
                accept=".pdf,application/pdf"
                disabled={resumeUploading || imageUploading}
                className="sr-only"
                onChange={async (e) => {
                  const file = e.target.files?.[0];

                  if (file) {
                    await uploadFile(file, "resume");
                  }

                  e.target.value = "";
                }}
              />
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#0F62FE]/20 bg-[#0F62FE]/4 p-3">

              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F62FE]/10 text-[#0F62FE]">
                  <FileCheck className="h-5 w-5" />
                </span>

                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#161616]">
                    {resumeName || "Resume uploaded"}
                  </p>

                  <p className="flex items-center gap-1 text-xs text-[#0F62FE]">
                    <CheckCircle2 className="h-3 w-3" />
                    Uploaded successfully
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={removeResume}
                disabled={resumeUploading || imageUploading}
                className="rounded-lg p-2 text-[#8D8D8D] transition-colors hover:bg-red-50 hover:text-[#DA1E28]"
                aria-label="Remove resume"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <p className="mt-1 text-xs leading-5 text-[#8D8D8D]">
            Your resume will be securely stored in Neon Object Storage.
          </p>

          {uploadError.resume && (
            <p className="text-sm text-[#DA1E28]">
              {uploadError.resume}
            </p>
          )}

          {errors.resume_url && (
            <FieldError errors={[errors.resume_url]} />
          )}
        </Field>
      </div>

      {/* Profile image section */}
      <div className="space-y-4 rounded-2xl border border-[#DDE1E6] bg-white p-4 sm:p-5">

        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F62FE]/10 text-[#0F62FE]">
            <ImageIcon className="h-5 w-5" />
          </span>

          <div>
            <h4 className="text-sm font-semibold text-[#161616]">
              Profile Image
            </h4>

            <p className="mt-0.5 text-xs text-[#525252]">
              Add a professional photo to your profile
            </p>
          </div>
        </div>

        <Field>
          <FieldLabel
            htmlFor="profile-image-upload"
            className="text-sm font-medium text-[#161616]"
          >
            Upload Profile Image
          </FieldLabel>

          <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-[#DDE1E6] bg-[#F8FAFC] p-5 sm:flex-row">

            {/* Image preview */}
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#DDE1E6] bg-white">

              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Profile preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <ImageIcon className="h-8 w-8 text-[#B0B7C3]" />
              )}
            </div>

            <div className="flex-1 text-center sm:text-left">
              <p className="text-sm font-medium text-[#161616]">
                {imageUploading
                  ? "Uploading image..."
                  : "Upload a professional photo"}
              </p>

              <p className="mt-1 text-xs leading-5 text-[#8D8D8D]">
                JPG, PNG or WebP · Maximum 2 MB
              </p>

              <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">

                <label
                  htmlFor="profile-image-upload"
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0F62FE] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#0043CE] ${
                    imageUploading || resumeUploading
                      ? "pointer-events-none opacity-60"
                      : ""
                  }`}
                >
                  {imageUploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}

                  {imagePreview || profileImageUrl
                    ? "Change Image"
                    : "Choose Image"}
                </label>

                {(imagePreview || profileImageUrl) && (
                  <button
                    type="button"
                    onClick={removeImage}
                    disabled={imageUploading || resumeUploading}
                    className="rounded-lg border border-[#DDE1E6] bg-white px-3 py-2 text-xs font-medium text-[#525252] hover:bg-red-50 hover:text-[#DA1E28]"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          <Input
            id="profile-image-upload"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={imageUploading || resumeUploading}
            className="sr-only"
            onChange={async (e) => {
              const file = e.target.files?.[0];

              if (file) {
                await uploadFile(file, "profile-image");
              }

              e.target.value = "";
            }}
          />

          {uploadError.image && (
            <p className="text-sm text-[#DA1E28]">
              {uploadError.image}
            </p>
          )}

          {errors.profile_image_url && (
            <FieldError errors={[errors.profile_image_url]} />
          )}
        </Field>
      </div>

      {/* Profile visibility */}
      <Controller
        name="is_profile_public"
        control={control}
        render={({ field }) => (
          <div
            className={`rounded-2xl border p-4 transition-colors sm:p-5 ${
              isPublic
                ? "border-[#0F62FE]/25 bg-[#0F62FE]/3"
                : "border-[#DDE1E6] bg-white"
            }`}
          >
            <div className="flex items-start justify-between gap-4">

              <div className="flex items-start gap-3">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    isPublic
                      ? "bg-[#0F62FE]/10 text-[#0F62FE]"
                      : "bg-[#F4F4F4] text-[#8D8D8D]"
                  }`}
                >
                  {isPublic ? (
                    <Eye className="h-5 w-5" />
                  ) : (
                    <EyeOff className="h-5 w-5" />
                  )}
                </span>

                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-[#161616]">
                    Profile Visibility
                  </h4>

                  <p className="text-xs leading-5 text-[#525252]">
                    {isPublic
                      ? "Your profile is visible to employers and recruiters."
                      : "Your profile is hidden from public view."}
                  </p>

                  <div className="flex items-center gap-1.5 pt-1">
                    <ShieldCheck
                      className={`h-3.5 w-3.5 ${
                        isPublic
                          ? "text-[#0F62FE]"
                          : "text-[#8D8D8D]"
                      }`}
                    />

                    <span
                      className={`text-xs font-medium ${
                        isPublic
                          ? "text-[#0F62FE]"
                          : "text-[#8D8D8D]"
                      }`}
                    >
                      {isPublic ? "Public profile" : "Private profile"}
                    </span>
                  </div>
                </div>
              </div>

              <Switch
                checked={field.value ?? false}
                onCheckedChange={field.onChange}
                aria-label="Make profile public"
                className="mt-1 data-[state=checked]:bg-[#0F62FE]"
              />
            </div>
          </div>
        )}
      />
    </div>
  );
}
