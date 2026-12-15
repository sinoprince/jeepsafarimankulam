"use client";

import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="grid min-h-screen place-items-center bg-cream px-5 py-16">
      <div className="w-full max-w-lg text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-clay/10 text-clay">
          <AlertTriangle className="h-7 w-7" />
        </span>
        <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.2em] text-moss">
          Something went wrong
        </p>
        <h1 className="mt-3 font-display text-[clamp(2rem,5vw,3rem)] leading-tight text-forest">
          The trail went quiet for a moment.
        </h1>
        <p className="mt-4 text-sm leading-7 text-moss">
          An unexpected error stopped this page from loading. Try again — if it keeps
          happening, message us on WhatsApp and we&apos;ll sort it out.
        </p>
        {error.digest && (
          <p className="mt-3 font-mono text-[10px] text-moss/60">Reference: {error.digest}</p>
        )}
        <div className="mt-7 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={reset} className="btn btn-primary px-5 py-3 text-xs">
            <RotateCcw className="h-3.5 w-3.5" /> Try again
          </button>
          <Link href="/" className="btn btn-outline px-5 py-3 text-xs">
            <Home className="h-3.5 w-3.5" /> Back home
          </Link>
        </div>
      </div>
    </main>
  );
}
