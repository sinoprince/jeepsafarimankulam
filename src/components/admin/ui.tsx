import type { ReactNode } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-5 border-b border-forest/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1 className="mt-2 font-display text-[2.15rem] leading-none text-forest sm:text-[2.6rem]">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-[0.82rem] leading-6 text-moss">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

const tones = {
  light: "bg-white/70 text-forest ring-1 ring-forest/10",
  forest: "bg-forest text-cream",
  sage: "bg-sage/25 text-forest",
  gold: "bg-gold/20 text-forest",
  clay: "bg-clay/10 text-clay",
  cream: "bg-cream-deep/70 text-forest",
} as const;

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "light",
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon: LucideIcon;
  tone?: keyof typeof tones;
}) {
  return (
    <div className={`rounded-2xl p-5 ${tones[tone]}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[9px] font-bold uppercase tracking-[0.16em] opacity-60">{label}</p>
        <Icon className="h-4 w-4 opacity-60" />
      </div>
      <p className="mt-3 font-display text-[1.8rem] leading-none">{value}</p>
      {hint && <p className="mt-2 text-[10px] leading-4 opacity-60">{hint}</p>}
    </div>
  );
}

const bookingStatus: Record<string, string> = {
  pending: "bg-gold/20 text-forest",
  confirmed: "bg-sage/30 text-forest",
  completed: "bg-forest/10 text-moss",
  cancelled: "bg-clay/10 text-clay",
};

const paymentStatus: Record<string, string> = {
  unpaid: "bg-cream-deep text-moss",
  advance_paid: "bg-gold/20 text-forest",
  paid: "bg-sage/30 text-forest",
  refunded: "bg-clay/10 text-clay",
};

const leadStage: Record<string, string> = {
  new: "bg-gold/20 text-forest",
  contacted: "bg-sage/20 text-forest",
  quoted: "bg-forest/10 text-forest",
  won: "bg-sage/30 text-forest",
  lost: "bg-clay/10 text-clay",
};

export function StatusPill({
  value,
  kind = "booking",
}: {
  value: string;
  kind?: "booking" | "payment" | "lead" | "plain";
}) {
  const map =
    kind === "payment" ? paymentStatus : kind === "lead" ? leadStage : bookingStatus;
  const cls = kind === "plain" ? "bg-white/70 text-moss ring-1 ring-forest/10" : map[value] || "bg-cream-deep text-moss";
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em] ${cls}`}>
      {value.replace(/_/g, " ")}
    </span>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-forest/20 bg-white/40 px-6 py-14 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-sage/20 text-forest">
        <Icon className="h-5 w-5" />
      </span>
      <h2 className="mt-4 font-display text-2xl text-forest">{title}</h2>
      <p className="mt-2 max-w-sm text-[0.8rem] leading-6 text-moss">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Pager({
  page,
  totalPages,
  basePath,
  searchParams = {},
}: {
  page: number;
  totalPages: number;
  basePath: string;
  searchParams?: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;

  const href = (nextPage: number) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
      if (value && key !== "page") params.set(key, value);
    }
    if (nextPage > 1) params.set("page", String(nextPage));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  return (
    <div className="flex items-center justify-between gap-4 pt-2">
      <p className="text-[11px] text-moss">
        Page {page} of {totalPages}
      </p>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link href={href(page - 1)} className="btn btn-outline px-4 py-2 text-[11px]">
            Previous
          </Link>
        ) : (
          <span className="btn btn-outline cursor-not-allowed px-4 py-2 text-[11px] opacity-40">
            Previous
          </span>
        )}
        {page < totalPages ? (
          <Link href={href(page + 1)} className="btn btn-outline px-4 py-2 text-[11px]">
            Next
          </Link>
        ) : (
          <span className="btn btn-outline cursor-not-allowed px-4 py-2 text-[11px] opacity-40">
            Next
          </span>
        )}
      </div>
    </div>
  );
}

export function SectionCard({
  title,
  action,
  children,
  className = "",
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-forest/10 bg-[#fffdf8]/80 ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 border-b border-forest/10 px-5 py-4">
          {title && <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-moss">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
