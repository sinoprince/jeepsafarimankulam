export function formatINR(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function priceLabel(pkg: {
  pricePerPerson: number | null;
  pricePerJeep: number | null;
}): string {
  if (pkg.pricePerJeep) return `${formatINR(pkg.pricePerJeep)} / jeep`;
  if (pkg.pricePerPerson) return `${formatINR(pkg.pricePerPerson)} / person`;
  return "On request";
}

export function computeAmount(
  pkg: { pricePerPerson: number | null; pricePerJeep: number | null },
  input: { adults: number; children: number; jeeps: number; guideRate?: number | null }
): number {
  let total = 0;
  if (pkg.pricePerJeep) {
    total += pkg.pricePerJeep * Math.max(1, input.jeeps);
  } else if (pkg.pricePerPerson) {
    total +=
      pkg.pricePerPerson * Math.max(1, input.adults) +
      Math.round(pkg.pricePerPerson * 0.5) * Math.max(0, input.children);
  }
  if (input.guideRate) total += input.guideRate;
  return Math.max(0, Math.round(total));
}

export function advanceAmount(total: number, percent: number): number {
  if (total <= 0) return 0;
  const raw = (total * Math.min(100, Math.max(0, percent))) / 100;
  return Math.ceil(raw / 10) * 10;
}

export function amountDueFor(
  total: number,
  payOption: string,
  percent: number
): number {
  if (payOption === "onsite") return 0;
  if (payOption === "full") return total;
  return advanceAmount(total, percent);
}

export function bookingRef(): string {
  const stamp = Date.now().toString(36).slice(-4).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `MKL-${stamp}${rand}`;
}

export function pct(part: number, whole: number): number {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}
