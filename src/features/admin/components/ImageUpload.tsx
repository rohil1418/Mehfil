"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, X } from "lucide-react";
import { cloudinaryLoader } from "@/shared/lib/cloudinary";
import { signUploadAction } from "../actions";
import type { ConcertImage } from "../types";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

async function uploadToCloudinary(file: File): Promise<ConcertImage> {
  const sig = await signUploadAction();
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

export function ImageUpload({
  value,
  onChange,
}: {
  value: ConcertImage | null;
  onChange: (image: ConcertImage | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!TYPES.includes(file.type)) return setError("Only JPG, PNG or WebP images are allowed.");
    if (file.size > MAX_BYTES) return setError("Image must be 5 MB or smaller.");

    setBusy(true);
    setError("");
    try {
      onChange(await uploadToCloudinary(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="relative aspect-video w-full max-w-md overflow-hidden rounded-xl border border-dashed border-line bg-background">
        {value ? (
          <>
            <Image
              loader={cloudinaryLoader}
              src={value.url}
              alt="Poster preview"
              fill
              sizes="448px"
              className="object-cover"
            />
            <button
              type="button"
              onClick={() => onChange(null)}
              disabled={busy}
              aria-label="Remove poster image"
              className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-black/70 text-white"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="flex h-full w-full flex-col items-center justify-center gap-2 text-sm text-muted"
          >
            <ImagePlus className="h-8 w-8" aria-hidden />
            Click to upload a poster
          </button>
        )}

        {busy && (
          <div className="absolute inset-0 grid place-items-center bg-black/50 text-white">
            <span className="flex items-center gap-2 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Uploading…
            </span>
          </div>
        )}
      </div>

      <input ref={inputRef} type="file" accept={TYPES.join(",")} onChange={onPick} className="sr-only" aria-label="Poster image" />

      {value && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="mt-2 text-sm font-bold text-primary disabled:opacity-50"
        >
          Replace image
        </button>
      )}
      <p className="mt-1 text-xs text-muted">Landscape (16:9) works best, at least 1200 px wide. JPG, PNG or WebP, up to 5 MB.</p>
      {error && (
        <p role="alert" className="mt-1 text-sm text-accent">
          {error}
        </p>
      )}
    </div>
  );
}