
type UploadKind = "resume" | "profile-image";

type UploadResult = {
  object_key: string;
  content_type: string;
  file_size: number;
};

export async function uploadJobSeekerFile(
  file: File,
  kind: UploadKind
): Promise<UploadResult> {
  const allowedTypes =
    kind === "resume"
      ? ["application/pdf"]
      : ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    throw new Error(
      kind === "resume"
        ? "Please select a PDF file."
        : "Please select a JPG, PNG, or WebP image."
    );
  }

  const maxSize =
    kind === "resume"
      ? 5 * 1024 * 1024
      : 2 * 1024 * 1024;

  if (file.size > maxSize) {
    throw new Error(
      kind === "resume"
        ? "Resume must not exceed 5 MB."
        : "Profile image must not exceed 2 MB."
    );
  }

  // 1. Request a presigned upload URL
  const presignResponse = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/users/job-seeker/upload-url`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        file_name: file.name,
        content_type: file.type,
        file_size: file.size,
      }),
    }
  );

  if (!presignResponse.ok) {
    throw new Error("Could not prepare file upload.");
  }

  const presignData = await presignResponse.json();

  // 2. Upload directly to Neon Object Storage
  const uploadResponse = await fetch(
    presignData.upload_url,
    {
      method: "PUT",
      headers: {
        "Content-Type": file.type,
      },
      body: file,
    }
  );

  if (!uploadResponse.ok) {
    throw new Error("File upload to storage failed.");
  }

  // 3. Confirm upload with FastAPI
  const completeResponse = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/users/job-seeker/upload-complete`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        object_key: presignData.object_key,
      }),
    }
  );

  if (!completeResponse.ok) {
    throw new Error("Could not verify uploaded file.");
  }

  return completeResponse.json();
}
