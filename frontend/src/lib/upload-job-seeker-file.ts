// @/lib/upload-job-seeker-file.ts

type UploadKind = "resume" | "profile-image";

type UploadResult = {
  object_key: string;
  content_type: string;
  file_size: number;
};

/**
 * Reads the response body as text and attempts to parse it as JSON.
 * Falls back to the raw text if parsing fails.
 */
async function readErrorDetail(response: Response): Promise<string> {
  try {
    const text = await response.text();
    if (!text) return "";
    try {
      const json = JSON.parse(text);
      return typeof json === "string" ? json : JSON.stringify(json);
    } catch {
      return text;
    }
  } catch {
    return "";
  }
}

export async function uploadJobSeekerFile(
  file: File,
  kind: UploadKind
): Promise<UploadResult> {
  const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

  if (!apiBase) {
    throw new Error(
      "API URL is not configured. Set NEXT_PUBLIC_API_URL in your environment."
    );
  }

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

  const maxSize = kind === "resume" ? 5 * 1024 * 1024 : 2 * 1024 * 1024;

  if (file.size > maxSize) {
    throw new Error(
      kind === "resume"
        ? "Resume must not exceed 5 MB."
        : "Profile image must not exceed 2 MB."
    );
  }

  // 1. Request a presigned upload URL from FastAPI
  const presignUrl = `${apiBase}/api/users/job-seeker/upload-url`;

  const presignResponse = await fetch(presignUrl, {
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
  });

  if (!presignResponse.ok) {
    const detail = await readErrorDetail(presignResponse);
    console.error("[uploadJobSeekerFile] Presign request failed", {
      status: presignResponse.status,
      url: presignUrl,
      detail,
    });

    if (presignResponse.status === 404) {
      throw new Error(
        `Upload endpoint not found at ${presignUrl}. Check that the backend route exists.`
      );
    }

    if (presignResponse.status === 401 || presignResponse.status === 403) {
      throw new Error("You are not authorized to upload files. Please sign in again.");
    }

    throw new Error(
      detail
        ? `Could not prepare file upload: ${detail}`
        : `Could not prepare file upload (status ${presignResponse.status}).`
    );
  }

  const presignData = (await presignResponse.json()) as {
    upload_url: string;
    object_key: string;
    content_type?: string;
    headers?: Record<string, string>;
  };

  if (!presignData?.upload_url || !presignData?.object_key) {
    throw new Error("Upload server returned an invalid presigned response.");
  }

  // 2. Upload the file directly to Neon Object Storage
  const uploadResponse = await fetch(presignData.upload_url, {
    method: "PUT",
    headers: {
      "Content-Type": file.type,
      ...(presignData.headers ?? {}),
    },
    body: file,
  });

  if (!uploadResponse.ok) {
    const detail = await readErrorDetail(uploadResponse);
    console.error("[uploadJobSeekerFile] Storage PUT failed", {
      status: uploadResponse.status,
      url: presignData.upload_url,
      detail,
    });
    throw new Error(
      detail
        ? `File upload to storage failed: ${detail}`
        : `File upload to storage failed (status ${uploadResponse.status}).`
    );
  }

  // 3. Confirm the upload with FastAPI
  const completeUrl = `${apiBase}/api/users/job-seeker/upload-complete`;

  const completeResponse = await fetch(completeUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({
      object_key: presignData.object_key,
    }),
  });

  if (!completeResponse.ok) {
    const detail = await readErrorDetail(completeResponse);
    console.error("[uploadJobSeekerFile] Upload confirmation failed", {
      status: completeResponse.status,
      url: completeUrl,
      detail,
    });
    throw new Error(
      detail
        ? `Could not verify uploaded file: ${detail}`
        : `Could not verify uploaded file (status ${completeResponse.status}).`
    );
  }

  return (await completeResponse.json()) as UploadResult;
}