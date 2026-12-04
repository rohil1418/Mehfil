export function safeRedirect(next?: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}