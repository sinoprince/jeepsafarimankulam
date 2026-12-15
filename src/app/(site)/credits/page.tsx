import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Camera, ExternalLink, Info } from "lucide-react";
import { imageCredits } from "@/data/image-credits";

export const metadata: Metadata = {
  title: "Photo Credits",
  description:
    "Photographers and licences for the Munnar photographs used on mankulam.online.",
  alternates: { canonical: "/credits" },
};

export default function CreditsPage() {
  return (
    <>
      <section className="border-b border-forest/10 bg-cream-deep/40">
        <div className="shell py-14 sm:py-16">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-moss hover:text-forest"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Home
          </Link>
          <span className="eyebrow mt-6 flex">Photography</span>
          <h1 className="display mt-4 max-w-3xl text-[clamp(2.4rem,5.5vw,4rem)] text-forest">
            The hills, through other eyes.
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-moss">
            The landscape photographs on this site are shared by photographers on Wikimedia
            Commons. We&apos;re grateful for their work — each image is credited below with
            its licence and original source.
          </p>
        </div>
      </section>

      <section className="shell py-12 sm:py-16">
        <div className="flex items-start gap-2.5 rounded-2xl border border-forest/10 bg-[#fffdf8]/70 p-4 text-[11px] leading-6 text-moss">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay" />
          <p>
            These photos illustrate the Munnar landscape and are not photographs of our own
            vehicles, guides or guests. Vehicle and guide imagery on experience pages is used
            for illustration only. Ask us on WhatsApp if you&apos;d like recent photos from
            our own trips.
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {imageCredits.map((credit) => (
            <article
              key={credit.file}
              className="group overflow-hidden rounded-2xl border border-forest/10 bg-[#fffdf8]/80"
            >
              <div className="relative h-44 overflow-hidden bg-cream-deep">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/images/${credit.file}`}
                  alt={credit.title}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-forest/75 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.1em] text-cream backdrop-blur">
                  <Camera className="h-2.5 w-2.5" /> {credit.license}
                </span>
              </div>
              <div className="p-4">
                <h2 className="font-display text-xl leading-tight text-forest">
                  {credit.title}
                </h2>
                <p className="mt-1 text-[11px] text-moss">by {credit.author}</p>
                <a
                  href={credit.source}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-semibold text-clay transition hover:text-forest"
                >
                  <ExternalLink className="h-3 w-3" /> View on Wikimedia Commons
                </a>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-forest/10 bg-cream-deep/30 p-5 text-[11px] leading-6 text-moss">
          <p className="font-semibold text-forest">Licence notes</p>
          <p className="mt-1.5">
            Images are licensed under Creative Commons Attribution-ShareAlike 4.0
            International (CC BY-SA 4.0). Reuse must credit the photographer, link to the
            licence, and share adaptations under the same terms. Full licence text:{" "}
            <a
              href="https://creativecommons.org/licenses/by-sa/4.0/"
              target="_blank"
              rel="noreferrer"
              className="link-underline"
            >
              creativecommons.org/licenses/by-sa/4.0
            </a>
            .
          </p>
          <p className="mt-2">
            The Mankulam name, logo, written content and site design remain ©{" "}
            {new Date().getFullYear()} Mankulam Jeep Safari &amp; Tours.
          </p>
        </div>
      </section>
    </>
  );
}
