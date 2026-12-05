"use client";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2, ShieldAlert, XCircle } from "lucide-react";
import { formatDate, formatDateTime } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { checkInAction } from "../actions";
import type { CheckInResult } from "../types";

export function CheckInForm() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CheckInResult | null>(null);
  const [error, setError] = useState("");
  const [scan, setScan] = useState(0);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading || !code.trim()) return;

    setLoading(true);
    setError("");
    const res = await checkInAction(code);
    setLoading(false);

    if (res.ok) {
      setResult(res.data);
      setScan((n) => n + 1);
    } else {
      setResult(null);
      setError(res.error);
    }
    setCode("");
    inputRef.current?.focus();
  }

  const style =
    result?.kind === "ok"
      ? { box: "border-emerald-500 bg-emerald-500/10", text: "text-emerald-600", Icon: CheckCircle2, title: "Entry allowed" }
      : result?.kind === "already"
        ? { box: "border-amber-500 bg-amber-500/10", text: "text-amber-600", Icon: ShieldAlert, title: "Already checked in" }
        : { box: "border-accent bg-accent/10", text: "text-accent", Icon: XCircle, title: "Invalid ticket" };

  return (
    <div className="mx-auto max-w-xl">
      <form onSubmit={onSubmit} className="rounded-2xl border border-line bg-surface p-5">
        <label htmlFor="ticket-code" className="mb-1 block text-sm font-medium">
          Ticket code
        </label>
        <div className="flex gap-2">
          <input
            id="ticket-code"
            ref={inputRef}
            autoFocus
            autoComplete="off"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="MEH-XXXXXXXX.xxxxxxxxxxxxxxxx"
            className="min-w-0 flex-1 rounded-xl border border-line bg-background px-3 py-2.5 font-mono text-sm outline-none focus:border-primary"
          />
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 font-bold text-white disabled:opacity-70"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} Verify
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">
          Paste the code from the QR, or use a USB barcode scanner (it types the code and presses Enter).
        </p>
      </form>

      <div className="mt-6" aria-live="polite">
        {error && (
          <p role="alert" className="rounded-xl border border-accent bg-accent/10 p-3 text-sm text-accent">
            {error}
          </p>
        )}

        <AnimatePresence mode="wait">
          {result && (
            <motion.div
              key={scan}
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              className={cn("rounded-2xl border-2 p-6", style.box)}
            >
              <div className={cn("flex items-center gap-3", style.text)}>
                <style.Icon className="h-10 w-10" aria-hidden />
                <h2 className="font-display text-3xl font-extrabold">{style.title}</h2>
              </div>

              {result.kind === "invalid" ? (
                <p className="mt-3 text-sm text-muted">This code is not a valid Mehfil ticket. Do not allow entry.</p>
              ) : (
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-muted">Name</dt>
                    <dd className="font-bold">{result.name}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Admit</dt>
                    <dd className="font-bold">{result.admit}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-muted">Concert</dt>
                    <dd className="font-bold">
                      {result.concert} ·{" "}
                      {formatDate(result.date, { day: "numeric", month: "short", year: "numeric" })}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Tickets</dt>
                    <dd>{result.tickets}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Reference</dt>
                    <dd className="font-mono">{result.reference}</dd>
                  </div>
                  {result.kind === "already" && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-muted">First checked in</dt>
                      <dd className="font-bold">{formatDateTime(result.checkedInAt)}</dd>
                    </div>
                  )}
                </dl>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}