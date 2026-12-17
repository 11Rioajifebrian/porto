export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function readingTime(markdown: string) {
  const words = markdown.replace(/```[\s\S]*?```/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function formatDate(iso: string | null | undefined, opts: Intl.DateTimeFormatOptions = {}) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Jakarta", ...opts,
  }).format(d);
}

export function pad(n: number, size = 2) {
  return String(n).padStart(size, "0");
}

export function isExternal(href: string) {
  return /^https?:\/\//i.test(href);
}

/** Hanya izinkan http(s), mailto, tel, atau path relatif — mencegah `javascript:` di data CMS. */
export function safeHref(href: string | undefined | null) {
  if (!href) return "";
  const v = href.trim();
  if (v.startsWith("/") || /^(https?:|mailto:|tel:)/i.test(v)) return v;
  return "";
}

export function toList(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}
