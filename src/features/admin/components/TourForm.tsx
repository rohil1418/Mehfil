"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { GENRES } from "@/features/concerts";
import { Field } from "@/shared/components/ui/Field";
import { createTourAction, updateTourAction } from "../actions";
import type { TourFormValues } from "../types";
import { GalleryUpload } from "./GalleryUpload";
import { ImageUpload } from "./ImageUpload";

const inputCls =
  "w-full rounded-xl border border-line bg-background px-3 py-2.5 text-sm outline-none focus:border-primary";

export function TourForm({ initial, tourId }: { initial: TourFormValues; tourId?: string }) {
  const router = useRouter();
  const editing = Boolean(tourId);
  const [v, setV] = useState(initial);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof TourFormValues>(key: K, value: TourFormValues[K]) =>
    setV((p) => ({ ...p, [key]: value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");

    const payload = {
      artist: v.artist,
      title: v.title,
      genre: v.genre,
      language: v.language,
      ageLimit: v.ageLimit,
      duration: v.duration,
      about: v.about,
      tags: v.tags.split(",").map((t) => t.trim()).filter(Boolean),
      colorFrom: v.colorFrom,
      colorTo: v.colorTo,
      banner: v.banner,
      gallery: v.gallery,
    };

    const res = editing ? await updateTourAction(tourId!, payload) : await createTourAction(payload);
    if (!res.ok) {
      setError(res.error);
      setSaving(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    router.push("/admin/tours");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {error && (
        <p role="alert" className="rounded-xl border border-accent bg-accent/10 p-3 text-sm text-accent">
          {error}
        </p>
      )}

      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-display text-2xl font-bold">Tour details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Artist or band" required value={v.artist} onChange={(e) => set("artist", e.target.value)} />
          <Field
            label="Tour name"
            required
            placeholder="RuPay Aura India Tour"
            value={v.title}
            onChange={(e) => set("title", e.target.value)}
          />
          <div>
            <label htmlFor="tour-genre" className="mb-1 block text-sm font-medium">
              Genre
            </label>
            <select
              id="tour-genre"
              value={v.genre}
              onChange={(e) => set("genre", e.target.value as TourFormValues["genre"])}
              className={inputCls}
            >
              {GENRES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
          <Field label="Language" required value={v.language} onChange={(e) => set("language", e.target.value)} />
          <Field label="Age limit" required placeholder="5yrs +" value={v.ageLimit} onChange={(e) => set("ageLimit", e.target.value)} />
          <Field
            label="Duration (optional)"
            placeholder="7 Hours"
            value={v.duration}
            onChange={(e) => set("duration", e.target.value)}
          />
          <div className="sm:col-span-2">
            <Field
              label="Tags (optional, comma separated)"
              placeholder="Bhangra, Bollywood, Folk, Hip Hop"
              value={v.tags}
              onChange={(e) => set("tags", e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="tour-about" className="mb-1 block text-sm font-medium">
              About the event
            </label>
            <textarea
              id="tour-about"
              required
              rows={6}
              value={v.about}
              onChange={(e) => set("about", e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="flex items-center gap-4 sm:col-span-2">
            <label className="flex items-center gap-2 text-sm font-medium">
              Colour 1
              <input type="color" value={v.colorFrom} onChange={(e) => set("colorFrom", e.target.value)} className="h-9 w-12 rounded border border-line bg-background" />
            </label>
            <label className="flex items-center gap-2 text-sm font-medium">
              Colour 2
              <input type="color" value={v.colorTo} onChange={(e) => set("colorTo", e.target.value)} className="h-9 w-12 rounded border border-line bg-background" />
            </label>
            <div
              aria-hidden
              className="h-9 flex-1 rounded-lg"
              style={{ background: `linear-gradient(135deg, ${v.colorFrom}, ${v.colorTo})` }}
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-display text-2xl font-bold">Banner image</h2>
        <p className="mb-3 mt-1 text-sm text-muted">
          Shown at the top of the tour page and on the home card. If empty, a show&apos;s poster is used.
        </p>
        <ImageUpload kind="tours" value={v.banner} onChange={(img) => set("banner", img)} />
      </section>

      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-display text-2xl font-bold">Gallery</h2>
        <p className="mb-3 mt-1 text-sm text-muted">Photos from past shows, rehearsals or the artist.</p>
        <GalleryUpload value={v.gallery} onChange={(images) => set("gallery", images)} />
      </section>

      <button
        type="submit"
        disabled={saving}
        className="flex items-center gap-2 rounded-xl bg-accent px-6 py-3 font-bold text-white disabled:opacity-70"
      >
        {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {editing ? "Save changes" : "Create tour"}
      </button>
    </form>
  );
}