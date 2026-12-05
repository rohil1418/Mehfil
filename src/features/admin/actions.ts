"use server";
import { z } from "zod";
import { getAdminSession } from "@/features/auth/server";
import type { ActionResult } from "@/features/bookings";
import { GENRES } from "@/features/concerts";
import { checkIn } from "./services/admin.service";
import { AdminError, createConcert, deleteConcert, updateConcert } from "./services/concerts-admin.service";
import type { CheckInResult, UploadSignature } from "./types";
import { signUpload } from "./services/cloudinary";

const NOT_ALLOWED = { ok: false, error: "Not allowed." } as const;

function fail(e: unknown): { ok: false; error: string } {
  if (e instanceof AdminError) return { ok: false, error: e.message };
  if (typeof e === "object" && e !== null && "code" in e && e.code === "P2002") {
    return { ok: false, error: "Ticket category names must be different." };
  }
  console.error(e);
  return { ok: false, error: "Something went wrong. Please try again." };
}

const text = (min: number, max: number) => z.string().trim().min(min).max(max);

const concertSchema = z
  .object({
    artist: text(2, 80),
    tour: text(2, 100),
    genre: z.enum(GENRES),
    venue: text(2, 100),
    address: text(5, 200),
    city: text(2, 60),
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date")
      .refine((d) => !Number.isNaN(Date.parse(d)), "Enter a valid date"),
    time: text(1, 20),
    doorsOpen: text(1, 20),
    ageLimit: text(1, 30),
    language: text(1, 60),
    colorFrom: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Pick a valid colour"),
    colorTo: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Pick a valid colour"),
    about: text(10, 1000),
    image: z
      .object({ url: z.string().url().max(500), publicId: z.string().min(1).max(200) })
      .nullable(),
    tiers: z
      .array(
        z.object({
          id: z.string().min(1).optional(),
          name: text(1, 40),
          price: z.number().int().min(1).max(1_000_000),
          capacity: z.number().int().min(1).max(1_000_000),
        })
      )
      .min(1, "Add at least one ticket category")
      .max(8),
  })
  .refine((d) => new Set(d.tiers.map((t) => t.name.toLowerCase())).size === d.tiers.length, {
    message: "Ticket category names must be different.",
    path: ["tiers"],
  });

function firstIssue(error: z.ZodError) {
  const issue = error.issues[0];
  const field = issue.path.join(" › ");
  return field ? `${field}: ${issue.message}` : issue.message;
}

export async function checkInAction(raw: unknown): Promise<ActionResult<CheckInResult>> {
  if (!(await getAdminSession())) return NOT_ALLOWED;

  const parsed = z.string().trim().min(1).max(200).safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Enter or scan a ticket code." };

  try {
    return { ok: true, data: await checkIn(parsed.data) };
  } catch (e) {
    return fail(e);
  }
}

export async function createConcertAction(raw: unknown): Promise<ActionResult<{ id: string }>> {
  if (!(await getAdminSession())) return NOT_ALLOWED;

  const parsed = concertSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

  try {
    return { ok: true, data: { id: await createConcert(parsed.data) } };
  } catch (e) {
    return fail(e);
  }
}

export async function updateConcertAction(id: string, raw: unknown): Promise<ActionResult<null>> {
  if (!(await getAdminSession())) return NOT_ALLOWED;

  const parsed = concertSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

  try {
    await updateConcert(id, parsed.data);
    return { ok: true, data: null };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteConcertAction(id: string): Promise<ActionResult<null>> {
  if (!(await getAdminSession())) return NOT_ALLOWED;

  try {
    await deleteConcert(id);
    return { ok: true, data: null };
  } catch (e) {
    return fail(e);
  }
}

export async function signUploadAction(): Promise<ActionResult<UploadSignature>> {
  if (!(await getAdminSession())) return NOT_ALLOWED;

  try {
    return { ok: true, data: signUpload() };
  } catch (e) {
    return fail(e);
  }
}