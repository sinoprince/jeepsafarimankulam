import Link from "next/link";

export function Logo({
  variant = "dark",
  className = "",
}: {
  variant?: "dark" | "light";
  className?: string;
}) {
  const title = variant === "light" ? "text-cream" : "text-forest";
  const sub = variant === "light" ? "text-cream/55" : "text-moss";

  return (
    <Link
      href="/"
      className={`group inline-flex items-center gap-2.5 ${className}`}
      aria-label="Mankulam Jeep Safari & Tours — home"
    >
      <span
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border ${
          variant === "light" ? "border-cream/25" : "border-forest/15"
        } bg-forest`}
      >
        <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
          <circle cx="27.5" cy="12.5" r="3" fill="#d5a34a" />
          <path
            d="M6.5 26l7.6-10 5.4 6.6 4.4-5.7L33.5 26"
            fill="none"
            stroke="#f6f1e6"
            strokeWidth="1.7"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M10.5 31c4-2.1 7.2-2.1 10.3 0 3 2 6 2 8.7 0"
            fill="none"
            stroke="#f6f1e6"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.55"
          />
        </svg>
      </span>
      <span className="leading-none">
        <span
          className={`block font-display text-[1.45rem] font-medium tracking-[-0.03em] ${title}`}
        >
          Mankulam
        </span>
        <span className={`mt-1 block text-[9px] font-bold uppercase tracking-[0.24em] ${sub}`}>
          Jeep Safari &amp; Tours
        </span>
      </span>
    </Link>
  );
}
