import Link from "next/link";

export default function GlobalNotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-cream px-5 py-16">
      <div className="w-full max-w-lg text-center">
        <svg viewBox="0 0 40 40" className="mx-auto h-16 w-16" aria-hidden="true">
          <circle cx="20" cy="20" r="19" fill="#10291f" />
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
        <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.2em] text-moss">
          404 · Page not found
        </p>
        <h1 className="mt-3 font-display text-[clamp(2rem,5vw,3rem)] leading-tight text-forest">
          This path isn&apos;t on our map.
        </h1>
        <p className="mt-4 text-sm leading-7 text-moss">
          The page may have moved or never existed. Head back to Mankulam and start again.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-2">
          <Link href="/" className="btn btn-primary px-5 py-3 text-xs">
            Back home
          </Link>
          <Link href="/experiences" className="btn btn-outline px-5 py-3 text-xs">
            Browse experiences
          </Link>
        </div>
      </div>
    </main>
  );
}
