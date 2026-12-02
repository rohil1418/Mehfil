import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-24 text-center">
      <h1 className="font-display text-4xl font-extrabold">Concert not found</h1>
      <p className="mt-3 text-muted">This concert does not exist or has been removed.</p>
      <Link href="/" className="mt-6 inline-block rounded-xl bg-accent px-6 py-3 font-bold text-white">
        Browse concerts
      </Link>
    </div>
  );
}