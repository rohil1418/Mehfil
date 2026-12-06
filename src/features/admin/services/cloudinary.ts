import "server-only";
import { v2 as cloudinary } from "cloudinary";
import type { UploadKind, UploadSignature } from "../types";

export const UPLOAD_FOLDERS: Record<UploadKind, string> = {
  concerts: "mehfil/concerts",
  tours: "mehfil/tours",
};
const ALLOWED_FORMATS = "jpg,jpeg,png,webp";

function config() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Missing CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY or CLOUDINARY_API_SECRET in .env");
  }
  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
  return { cloudName, apiKey, apiSecret };
}

export function signUpload(kind: UploadKind): UploadSignature {
  const { cloudName, apiKey, apiSecret } = config();
  const folder = UPLOAD_FOLDERS[kind];
  const timestamp = Math.floor(Date.now() / 1000);
  const params = { timestamp, folder, allowed_formats: ALLOWED_FORMATS };
  const signature = cloudinary.utils.api_sign_request(params, apiSecret);
  return { cloudName, apiKey, timestamp, signature, folder, allowedFormats: ALLOWED_FORMATS };
}

export function isOurImage(url: string, publicId: string) {
  const { cloudName } = config();
  return (
    url.startsWith(`https://res.cloudinary.com/${cloudName}/image/upload/`) &&
    Object.values(UPLOAD_FOLDERS).some((folder) => publicId.startsWith(`${folder}/`))
  );
}

export async function destroyImage(publicId: string) {
  try {
    config();
    await cloudinary.uploader.destroy(publicId);
  } catch (e) {
    console.error("Could not delete Cloudinary image:", publicId, e);
  }
}