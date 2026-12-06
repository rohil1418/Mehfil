"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, X } from "lucide-react";
import { cloudinaryLoader } from "@/shared/lib/cloudinary";
import { IMAGE_TYPES, checkImageFile, uploadToCloudinary } from "../upload";
import type { ConcertImage } from "../types";

const MAX_IMAGES = 30;
const iconBtn = "grid h-7 w-7 place-items-center rounded-full bg-black/70 text-white disabled:opacity-30";

export function GalleryUpload({
  value,
  onChange,
}: {
  value: ConcertImage[];
  onChange: (images: ConcertImage[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const busy = progress !== null;

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    const problems: string[] = [];
    const room = MAX_IMAGES - value.length;
    if (files.length > room) problems.push(`Only ${room} more photo(s) can be added (maximum ${MAX_IMAGES}).`);

    const picked = files.slice(0, Math.max(room, 0));
    let list = value;
    setErrors([]);
    setProgress({ done: 0, total: picked.length });

    for (const [i, file] of picked.entries()) {
      const problem = checkImageFile(file);
      if (problem) {
        problems.push(`${file.name}: ${problem}`);
      } else {
        try {
          list = [...list, await uploadToCloudinary(file, "tours")];
          onChange(list);
        } catch (err) {
          problems.push(`${file.name}: ${err instanceof Error ? err.message : "Upload failed."}`);
        }
      }
      setProgress({ done: i + 1, total: picked.length });
    }

    setProgress(null);
    setErrors(problems);
  }

  function move(index: number, delta: number) {
    const next = [...value];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  return (
    <div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
        <AnimatePresence initial={false}>
          {value.map((img, i) => (
            <motion.li
              key={img.publicId}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative aspect-square overflow-hidden rounded-xl border border-line"
            >
              <Image
                loader={cloudinaryLoader}
                src={img.url}
                alt={`Gallery photo ${i + 1}`}
                fill
                sizes="200px"
                className="object-cover"
              />
              <span className="absolute left-1.5 top-1.5 rounded-full bg-black/70 px-2 py-0.5 text-xs font-bold text-white">
                {i + 1}
              </span>
              <button
                type="button"
                onClick={() => onChange(value.filter((x) => x.publicId !== img.publicId))}
                disabled={busy}
                aria-label={`Remove photo ${i + 1}`}
                className={`${iconBtn} absolute right-1.5 top-1.5`}
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
              <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between">
                <button
                  type="button"
                  onClick={() => move(i, -1)}
                  disabled={busy || i === 0}
                  aria-label={`Move photo ${i + 1} earlier`}
                  className={iconBtn}
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => move(i, 1)}
                  disabled={busy || i === value.length - 1}
                  aria-label={`Move photo ${i + 1} later`}
                  className={iconBtn}
                >
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>

        {value.length < MAX_IMAGES && (
          <li>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
              className="flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-background px-2 text-center text-sm text-muted disabled:opacity-60"
            >
              {busy ? (
                <>
                  <Loader2 className="h-6 w-6 animate-spin" aria-hidden />
                  Uploading {progress.done}/{progress.total}
                </>
              ) : (
                <>
                  <ImagePlus className="h-6 w-6" aria-hidden />
                  Add photos
                </>
              )}
            </button>
          </li>
        )}
      </ul>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept={IMAGE_TYPES.join(",")}
        onChange={onPick}
        className="sr-only"
        aria-label="Upload gallery photos"
      />

      <p className="mt-2 text-xs text-muted">
        Photos show in this order on the tour page (first 5 as thumbnails, the rest open in the gallery). JPG, PNG or
        WebP, up to 5 MB each, maximum {MAX_IMAGES}.
      </p>
      {errors.length > 0 && (
        <ul role="alert" className="mt-2 space-y-1 text-sm text-accent">
          {errors.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      )}
    </div>
  );
}