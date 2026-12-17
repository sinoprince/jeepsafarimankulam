import type { Metadata } from "next";
import { MessageCircle, Star } from "lucide-react";
import { prisma } from "@/lib/db";
import { site, waLink } from "@/lib/site";
import { FeedbackCard } from "@/components/site/FeedbackCard";
import { FeedbackForm } from "@/components/forms/FeedbackForm";

export const metadata: Metadata = {
  title: "Guest Feedback",
  description:
    "Read what travellers say about our jeep safaris and guided trips in Mankulam and Munnar, and share your own experience.",
  alternates: { canonical: "/feedback" },
};

export default async function FeedbackPage({
  searchParams,
}: {
  searchParams: Promise<{ trip?: string }>;
}) {
  const { trip } = await searchParams;
  const [packages, feedback] = await Promise.all([
    prisma.package.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }],
      select: { slug: true, title: true },
    }),
    prisma.feedback.findMany({
      where: { status: "approved" },
      orderBy: [{ createdAt: "desc" }],
      take: 30,
      include: { package: { select: { title: true, slug: true } } },
    }),
  ]);

  return (
    <>
      <section className="border-b border-forest/10 bg-forest text-cream">
        <div className="shell py-14 sm:py-20">
          <span className="eyebrow eyebrow-light">Guest feedback</span>
          <h1 className="display mt-4 max-w-3xl text-[clamp(2.6rem,6vw,4.6rem)]">
            The hills, in their words.
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-cream/60">
            Every note below comes from a traveller who travelled with us. We publish them
            after a quick check, and we read every one — good or otherwise.
          </p>
        </div>
      </section>

      <section className="shell grid gap-10 py-16 lg:grid-cols-[1fr_0.9fr] lg:gap-14 lg:py-20">
        <div>
          <span className="eyebrow">From our guests</span>
          <h2 className="mt-4 font-display text-[2.4rem] leading-none text-forest sm:text-[3rem]">
            Stories worth repeating.
          </h2>
          {feedback.length ? (
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {feedback.map((item) => (
                <FeedbackCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-[1.5rem] border border-dashed border-forest/20 bg-white/40 p-8 text-center">
              <Star className="mx-auto h-7 w-7 text-gold" />
              <p className="mt-4 font-display text-xl text-forest">No reviews published yet.</p>
              <p className="mt-2 text-sm leading-6 text-moss">
                Be the first to tell us about your trip — we&apos;ll share it here once we&apos;ve
                checked it.
              </p>
            </div>
          )}
          <a
            href={waLink("Hi Mankulam! I'd like to share feedback about my trip.")}
            target="_blank"
            rel="noreferrer"
            className="btn btn-outline mt-8"
          >
            <MessageCircle className="h-4 w-4" /> Send feedback on WhatsApp instead
          </a>
          <p className="mt-3 text-[11px] text-moss">Or call us on {site.phoneDisplay}.</p>
        </div>

        <div className="lg:pt-2">
          <FeedbackForm
            packages={packages}
            initialPackage={packages.some((p) => p.slug === trip) ? trip : undefined}
          />
        </div>
      </section>
    </>
  );
}
