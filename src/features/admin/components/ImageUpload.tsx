"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, X } from "lucide-react";
import { cloudinaryLoader } from "@/shared/lib/cloudinary";
import { IMAGE_TYPES, checkImageFile, uploadToCloudinary } from "../upload";
import type { ConcertImage, UploadKind } from "../types";

export function ImageUpload({
  value,
  onChange,
  kind = "concerts",
}: {
  value: ConcertImage | null;
  onChange: (image: ConcertImage | null) => void;
  kind?: UploadKind;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const problem = checkImageFile(file);
    if (problem) return setError(problem);

    setBusy(true);
    setError("");
    try {
      onChange(await uploadToCloudinary(file, kind));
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
              alt="Image preview"
              fill
              sizes="448px"
              className="object-cover"
            />
            <button
              type="button"
              onClick={() => onChange(null)}
              disabled={busy}
              aria-label="Remove image"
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
            Click to upload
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

      <input ref={inputRef} type="file" accept={IMAGE_TYPES.join(",")} onChange={onPick} className="sr-only" aria-label="Upload image" />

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