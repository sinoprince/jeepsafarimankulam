export function formatDateLong(value: string | Date | null | undefined): string {
  if (!value) return "To be decided";
  const d = typeof value === "string" ? new Date(`${value}T00:00:00`) : value;
  if (Number.isNaN(d.getTime())) return String(value);
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatDateShort(value: string | Date): string {
  const d = typeof value === "string" ? new Date(`${value}T00:00:00`) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
  }).format(d);
}

export function formatDateTime(value: string | Date): string {
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
}

export function todayISO(): string {
  const d = new Date();
  const offset = d.getTimezoneOffset();
  return new Date(d.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

export function addDaysISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const offset = d.getTimezoneOffset();
  return new Date(d.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

/**
 * Understands the date formats people actually type in chat:
 * 20-12-2026, 20/12/2026, 2026-12-20, 20 Dec 2026, Dec 20.
 */
export function parseTravelDate(input: string): string | null {
  const text = input.trim();
  if (!text) return null;

  const iso = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  const dmy = text.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/);

  let candidate: Date | null = null;

  if (iso) {
    candidate = new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
  } else if (dmy) {
    let year = Number(dmy[3]);
    if (year < 100) year += 2000;
    candidate = new Date(year, Number(dmy[2]) - 1, Number(dmy[1]));
  } else {
    const parsed = Date.parse(text);
    if (!Number.isNaN(parsed)) candidate = new Date(parsed);
  }

  if (!candidate || Number.isNaN(candidate.getTime())) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const max = new Date();
  max.setFullYear(max.getFullYear() + 2);

  if (candidate < today || candidate > max) return null;

  const yyyy = candidate.getFullYear();
  const mm = String(candidate.getMonth() + 1).padStart(2, "0");
  const dd = String(candidate.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDateShort(date);
}
