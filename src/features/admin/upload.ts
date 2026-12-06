import { signUploadAction } from "./actions";
import type { ConcertImage, UploadKind } from "./types";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function checkImageFile(file: File): string | null {
  if (!IMAGE_TYPES.includes(file.type)) return "Only JPG, PNG or WebP images are allowed.";
  if (file.size > MAX_IMAGE_BYTES) return "Image must be 5 MB or smaller.";
  return null;
}

export async function uploadToCloudinary(file: File, kind: UploadKind): Promise<ConcertImage> {
  const sig = await signUploadAction(kind);
  if (!sig.ok) throw new Error(sig.error);

  const { cloudName, apiKey, timestamp, signature, folder, allowedFormats } = sig.data;
  const body = new FormData();
  body.append("file", file);
  body.append("api_key", apiKey);
  body.append("timestamp", String(timestamp));
  body.append("signature", signature);
  body.append("folder", folder);
  body.append("allowed_formats", allowedFormats);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: "POST", body });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.error?.message ?? "Upload failed. Please try again.");
  return { url: json.secure_url as string, publicId: json.public_id as string };
}