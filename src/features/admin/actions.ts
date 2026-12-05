"use server";
import { z } from "zod";
import { getAdminSession } from "@/features/auth/server";
import type { ActionResult } from "@/features/bookings";
import { checkIn } from "./services/admin.service";
import type { CheckInResult } from "./types";

export async function checkInAction(raw: unknown): Promise<ActionResult<CheckInResult>> {
  if (!(await getAdminSession())) return { ok: false, error: "Not allowed." };

  const parsed = z.string().trim().min(1).max(200).safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Enter or scan a ticket code." };

  try {
    return { ok: true, data: await checkIn(parsed.data) };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}