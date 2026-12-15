import Link from "next/link";
import { Compass, Home, MessageCircle, Mountain } from "lucide-react";
import { waLink } from "@/lib/site";

export default function SiteNotFound() {
  return (
    <section className="shell flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-sage/25 text-forest">
        <Mountain className="h-7 w-7" />
      </span>
      <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.2em] text-moss">
        404 · Off the trail
      </p>
      <h1 className="display mt-3 max-w-xl text-[clamp(2.4rem,6vw,3.8rem)] text-forest">
        This path isn&apos;t on our map.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-7 text-moss">
        The page you were looking for has moved, changed, or never existed. The hills are
        still here — start again from somewhere familiar.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-2">
        <Link href="/" className="btn btn-primary px-5 py-3 text-xs">
          <Home className="h-3.5 w-3.5" /> Back home
        </Link>
        <Link href="/experiences" className="btn btn-outline px-5 py-3 text-xs">
          <Compass className="h-3.5 w-3.5" /> Browse experiences
        </Link>
        <a
          href={waLink("Hi Mankulam! I followed a link that seems to be broken.")}
          target="_blank"
          rel="noreferrer"
          className="btn btn-outline px-5 py-3 text-xs"
        >
          <MessageCircle className="h-3.5 w-3.5" /> Ask us
        </a>
      </div>
    </section>
  );
}
