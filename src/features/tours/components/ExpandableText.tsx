"use client";
import { useState } from "react";
import { cn } from "@/shared/lib/utils";

export function ExpandableText({ text, limit = 320 }: { text: string; limit?: number }) {
  const [open, setOpen] = useState(false);
  const long = text.length > limit;

  return (
    <div>
      <p className={cn("whitespace-pre-line text-muted", !open && long && "line-clamp-4")}>{text}</p>
      {long && (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="mt-2 text-sm font-bold text-accent"
        >
          {open ? "Read less" : "Read more"}
        </button>
      )}
    </div>
  );
}