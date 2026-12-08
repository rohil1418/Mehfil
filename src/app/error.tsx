"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-display text-4xl font-extrabold">Something went wrong</h1>
      <p className="mt-3 text-muted">We could not load this page. Please try again in a moment.</p>
      <button onClick={reset} className="mt-6 rounded-xl bg-accent px-6 py-3 font-bold text-white">
        Try again
      </button>
    </div>
  );
}