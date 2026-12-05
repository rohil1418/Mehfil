export const formatPrice = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

export const formatDate = (
  iso: string,
  opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }
) =>
  new Intl.DateTimeFormat("en-IN", { ...opts, timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`)
  );

export const formatDateTime = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(
    new Date(iso)
  );