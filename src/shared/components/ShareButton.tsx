"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Link2, Mail, Share2 } from "lucide-react";

interface Props {
  path: string;
  title: string;
  text: string;
}

const itemCls =
  "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-background";

export function ShareButton({ path, title, text }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const getUrl = () => `${process.env.NEXT_PUBLIC_SITE_URL || window.location.origin}${path}`;

  function openLink(build: (url: string) => string) {
    window.open(build(getUrl()), "_blank", "noopener,noreferrer");
    setOpen(false);
  }

  async function nativeShare() {
    try {
      await navigator.share({ title, text, url: getUrl() });
      setOpen(false);
    } catch {

    }
  }

  async function copy() {
    const url = getUrl();
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const input = document.createElement("input");
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  const message = (url: string) => `${text} ${url}`;
  const enc = encodeURIComponent;

  return (
    <div ref={ref} className="relative print:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2 text-sm font-bold text-primary transition-colors hover:bg-background"
      >
        <Share2 className="h-4 w-4" aria-hidden /> Share
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-12 z-30 w-64 origin-top-right rounded-2xl border border-line bg-surface p-2 shadow-xl shadow-primary/10"
          >
            {canNativeShare && (
              <button role="menuitem" onClick={nativeShare} className={itemCls}>
                <Share2 className="h-4 w-4 text-primary" aria-hidden /> Share via… (Instagram, apps)
              </button>
            )}
            <button role="menuitem" onClick={() => openLink((u) => `https://wa.me/?text=${enc(message(u))}`)} className={itemCls}>
              <span className="h-3 w-3 rounded-full bg-[#25D366]" aria-hidden /> WhatsApp
            </button>
            <button
              role="menuitem"
              onClick={() => openLink((u) => `https://www.facebook.com/sharer/sharer.php?u=${enc(u)}`)}
              className={itemCls}
            >
              <span className="h-3 w-3 rounded-full bg-[#1877F2]" aria-hidden /> Facebook
            </button>
            <button
              role="menuitem"
              onClick={() => openLink((u) => `https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(u)}`)}
              className={itemCls}
            >
              <span className="h-3 w-3 rounded-full bg-black" aria-hidden /> X (Twitter)
            </button>
            <button
              role="menuitem"
              onClick={() => openLink((u) => `https://t.me/share/url?url=${enc(u)}&text=${enc(text)}`)}
              className={itemCls}
            >
              <span className="h-3 w-3 rounded-full bg-[#229ED9]" aria-hidden /> Telegram
            </button>
            <button
              role="menuitem"
              onClick={() => openLink((u) => `mailto:?subject=${enc(title)}&body=${enc(message(u))}`)}
              className={itemCls}
            >
              <Mail className="h-4 w-4 text-primary" aria-hidden /> Email
            </button>
            <button role="menuitem" onClick={copy} className={itemCls}>
              {copied ? (
                <Check className="h-4 w-4 text-emerald-600" aria-hidden />
              ) : (
                <Link2 className="h-4 w-4 text-primary" aria-hidden />
              )}
              <span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
            </button>
            <p className="px-3 pb-1 pt-2 text-xs text-muted">For Instagram, copy the link and paste it in your story or message.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}