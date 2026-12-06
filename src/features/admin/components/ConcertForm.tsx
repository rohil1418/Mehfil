"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { GENRES } from "@/features/concerts";
import { Field } from "@/shared/components/ui/Field";
import { createConcertAction, updateConcertAction } from "../actions";
import type { ConcertFormTier, ConcertFormValues, TourOption } from "../types";
import { ImageUpload } from "./ImageUpload";

const MAX_TIERS = 8;
const inputCls =
  "w-full rounded-xl border border-line bg-background px-3 py-2.5 text-sm outline-none focus:border-primary";

export function ConcertForm({
  initial,
  concertId,
  tours,
}: {
  initial: ConcertFormValues;
  concertId?: string;
  tours: TourOption[];
}) {
  const router = useRouter();
  const editing = Boolean(concertId);
  const [v, setV] = useState(initial);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof ConcertFormValues>(key: K, value: ConcertFormValues[K]) =>
    setV((p) => ({ ...p, [key]: value }));
  const setTier = (key: string, patch: Partial<ConcertFormTier>) =>
    setV((p) => ({ ...p, tiers: p.tiers.map((t) => (t.key === key ? { ...t, ...patch } : t)) }));
  const addTier = () =>
    setV((p) => ({
      ...p,
      tiers: [
        ...p.tiers,
        { key: crypto.randomUUID(), name: "", price: "", capacity: "", sold: 0, held: 0, locked: false },
      ],
    }));
  const removeTier = (key: string) => setV((p) => ({ ...p, tiers: p.tiers.filter((t) => t.key !== key) }));

  const hasTour = Boolean(v.tourId);

  function pickTour(id: string) {
    const t = tours.find((x) => x.id === id);
    if (!t) return set("tourId", "");
    setV((p) => ({
      ...p,
      tourId: t.id,
      artist: t.artist,
      tour: t.title,
      genre: t.genre,
      language: t.language,
      ageLimit: t.ageLimit,
      about: t.about,
      colorFrom: t.colorFrom,
      colorTo: t.colorTo,
    }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");

    const payload = {
      tourId: v.tourId || null,
      artist: v.artist,
      tour: v.tour,
      genre: v.genre,
      venue: v.venue,
      address: v.address,
      city: v.city,
      date: v.date,
      time: v.time,
      doorsOpen: v.doorsOpen,
      ageLimit: v.ageLimit,
      language: v.language,
      colorFrom: v.colorFrom,
      colorTo: v.colorTo,
      about: v.about,
      image: v.image,
      tiers: v.tiers.map((t) => ({ id: t.id, name: t.name, price: Number(t.price), capacity: Number(t.capacity) })),
    };

    const res = editing ? await updateConcertAction(concertId!, payload) : await createConcertAction(payload);
    if (!res.ok) {
      setError(res.error);
      setSaving(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    router.push("/admin/concerts");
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
        <h2 className="font-display text-2xl font-bold">Concert</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
            <label htmlFor="tour-select" className="mb-1 block text-sm font-medium">
              Tour (optional)
            </label>
            <select id="tour-select" value={v.tourId} onChange={(e) => pickTour(e.target.value)} className={inputCls}>
              <option value="">No tour (single show)</option>
              {tours.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.artist} – {t.title}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-muted">
              Choosing a tour fills the details below and shows this concert on that tour's page. Artist and tour name
              come from the tour.
            </p>
          </div>
          <Field label="Artist or band" required value={v.artist} onChange={(e) => set("artist", e.target.value)} />
          <Field label="Tour or show name" required value={v.tour} onChange={(e) => set("tour", e.target.value)} />
          <div>
            <label htmlFor="genre" className="mb-1 block text-sm font-medium">
              Genre
            </label>
            <select
              id="genre"
              value={v.genre}
              onChange={(e) => set("genre", e.target.value as ConcertFormValues["genre"])}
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
          <Field
            label="Date"
            type="date"
            required
            min={editing ? undefined : new Date().toISOString().slice(0, 10)}
            value={v.date}
            onChange={(e) => set("date", e.target.value)}
          />
          <Field label="Show time" required placeholder="7:00 PM" value={v.time} onChange={(e) => set("time", e.target.value)} />
          <Field label="Gates open" required placeholder="5:30 PM" value={v.doorsOpen} onChange={(e) => set("doorsOpen", e.target.value)} />
          <Field label="Age limit" required placeholder="All ages" value={v.ageLimit} onChange={(e) => set("ageLimit", e.target.value)} />
          <div className="sm:col-span-2">
            <label htmlFor="about" className="mb-1 block text-sm font-medium">
              About the show
            </label>
            <textarea
              id="about"
              required
              rows={4}
              value={v.about}
              onChange={(e) => set("about", e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="flex items-center gap-4 sm:col-span-2">
            <label className="flex items-center gap-2 text-sm font-medium">
              Poster colour 1
              <input type="color" value={v.colorFrom} onChange={(e) => set("colorFrom", e.target.value)} className="h-9 w-12 rounded border border-line bg-background" />
            </label>
            <label className="flex items-center gap-2 text-sm font-medium">
              Poster colour 2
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
        <h2 className="font-display text-2xl font-bold">Venue</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Venue name" required value={v.venue} onChange={(e) => set("venue", e.target.value)} />
          <Field label="City" required value={v.city} onChange={(e) => set("city", e.target.value)} />
          <div className="sm:col-span-2">
            <Field label="Full address" required value={v.address} onChange={(e) => set("address", e.target.value)} />
          </div>
            <div className="sm:col-span-2">
            <p className="mb-1 text-sm font-medium">Poster image (optional)</p>
            <ImageUpload value={v.image} onChange={(img) => set("image", img)} />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold">Ticket categories</h2>
          <button
            type="button"
            onClick={addTier}
            disabled={v.tiers.length >= MAX_TIERS}
            className="inline-flex items-center gap-1 rounded-xl border border-line px-3 py-2 text-sm font-bold text-primary disabled:opacity-40"
          >
            <Plus className="h-4 w-4" aria-hidden /> Add category
          </button>
        </div>
        <p className="mt-1 text-sm text-muted">
          Price is in rupees. Changing a price affects only new bookings. Capacity can't go below tickets already sold.
        </p>

        <ul className="mt-4 space-y-3">
          <AnimatePresence initial={false}>
            {v.tiers.map((t) => (
              <motion.li
                key={t.key}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="grid items-end gap-3 sm:grid-cols-[1fr_140px_140px_auto]">
                  <Field label="Name" required placeholder="General" value={t.name} onChange={(e) => setTier(t.key, { name: e.target.value })} />
                  <Field label="Price (₹)" type="number" required min={1} value={t.price} onChange={(e) => setTier(t.key, { price: e.target.value })} />
                  <Field
                    label="Capacity"
                    type="number"
                    required
                    min={Math.max(1, t.sold + t.held)}
                    value={t.capacity}
                    onChange={(e) => setTier(t.key, { capacity: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => removeTier(t.key)}
                    disabled={t.locked || v.tiers.length === 1}
                    title={t.locked ? "Has bookings, can't be removed" : "Remove category"}
                    aria-label={`Remove ${t.name || "category"}`}
                    className="grid h-10 w-10 place-items-center rounded-xl border border-line text-accent disabled:opacity-30"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </div>
                {(t.sold > 0 || t.held > 0) && (
                  <p className="mt-1 text-xs text-muted">
                    Sold {t.sold} · Held {t.held}
                  </p>
                )}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </section>

      <button
        type="submit"
        disabled={saving}
        className="flex items-center gap-2 rounded-xl bg-accent px-6 py-3 font-bold text-white disabled:opacity-70"
      >
        {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {editing ? "Save changes" : "Create concert"}
      </button>
    </form>
  );
}