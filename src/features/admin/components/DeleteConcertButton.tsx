"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { deleteConcertAction, deleteTourAction } from "../actions";

export function DeleteConcertButton({
  id,
  name,
  blockedReason,
  kind = "concert",
}: {
  id: string;
  name: string;
  blockedReason?: string;
  kind?: "concert" | "tour";
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (blockedReason) {
    return (
      <button disabled title={blockedReason} className="text-sm font-bold text-accent opacity-30">
        Delete
      </button>
    );
  }

  async function remove() {
    setBusy(true);
    setError("");
    const res = kind === "tour" ? await deleteTourAction(id) : await deleteConcertAction(id);
    if (!res.ok) {
      setError(res.error);
      setBusy(false);
      setConfirming(false);
      return;
    }
    router.refresh();
  }

  return (
    <div>
      <AnimatePresence mode="wait" initial={false}>
        {confirming ? (
          <motion.span
            key="confirm"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className="inline-flex items-center gap-2 text-sm"
            role="alertdialog"
            aria-label={`Delete ${name}?`}
          >
            <span className="text-muted">Delete?</span>
            <button onClick={remove} disabled={busy} className="font-bold text-accent disabled:opacity-50">
              {busy ? "Deleting…" : "Yes"}
            </button>
            <button onClick={() => setConfirming(false)} disabled={busy} className="font-bold text-muted">
              No
            </button>
          </motion.span>
        ) : (
          <motion.button
            key="delete"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setConfirming(true)}
            className="text-sm font-bold text-accent"
          >
            Delete
          </motion.button>
        )}
      </AnimatePresence>
      {error && (
        <p role="alert" className="mt-1 max-w-48 text-xs text-accent">
          {error}
        </p>
      )}
    </div>
  );
}