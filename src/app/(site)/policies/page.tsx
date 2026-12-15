import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CircleDollarSign,
  CloudRain,
  LockKeyhole,
  MessageCircle,
  PhoneCall,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { site, waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Payment, Cancellation & Privacy",
  description:
    "How bookings, advances, cancellations, refunds and your personal data work at Mankulam Jeep Safari & Tours in Munnar.",
  alternates: { canonical: "/policies" },
};

const sections = [
  { id: "booking", label: "Booking & advance" },
  { id: "cancellation", label: "Cancellation & refunds" },
  { id: "weather", label: "Weather & changes" },
  { id: "privacy", label: "Privacy" },
  { id: "terms", label: "Terms of service" },
];

export default function PoliciesPage() {
  return (
    <>
      <section className="border-b border-forest/10 bg-forest text-cream">
        <div className="shell py-14 sm:py-20">
          <span className="eyebrow eyebrow-light">The fine print</span>
          <h1 className="display mt-4 max-w-3xl text-[clamp(2.6rem,6vw,4.6rem)]">
            Clear terms, so the trip stays simple.
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-cream/60">
            Everything below is how we actually work: a small advance to hold your jeep,
            fair cancellation, and no surprises at pickup. If anything is unclear, ask us
            before you pay.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={waLink("Hi Mankulam! I have a question about your booking and cancellation policy.")}
              target="_blank"
              rel="noreferrer"
              className="btn btn-on-dark px-5 py-3 text-xs"
            >
              <MessageCircle className="h-3.5 w-3.5" /> Ask on WhatsApp
            </a>
            <a href={`tel:${site.phone}`} className="btn btn-outline-light px-5 py-3 text-xs">
              <PhoneCall className="h-3.5 w-3.5" /> {site.phoneDisplay}
            </a>
          </div>
        </div>
      </section>

      <div className="shell grid gap-10 py-12 lg:grid-cols-[16rem_1fr] lg:gap-16 lg:py-16">
        <aside className="self-start lg:sticky lg:top-24">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-moss">On this page</p>
          <nav className="mt-4 flex flex-wrap gap-2 lg:flex-col">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-forest/10 px-3 py-1.5 text-[11px] font-medium text-forest transition hover:border-forest/30 hover:bg-white/50 lg:rounded-none lg:border-0 lg:border-l lg:border-forest/15 lg:px-3 lg:py-1.5"
              >
                {section.label}
              </a>
            ))}
          </nav>
          <div className="mt-6 rounded-2xl border border-forest/10 bg-[#fffdf8]/70 p-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-moss">
              Quick answer
            </p>
            <p className="mt-2 text-[11px] leading-6 text-forest/80">
              A {site.advancePercent}% advance confirms your booking. Cancel more than 48
              hours before travel for a full refund of the advance. After that, the advance
              is non-refundable but we&apos;ll always try to reschedule.
            </p>
          </div>
        </aside>

        <div className="max-w-3xl space-y-12">
          <section id="booking" className="scroll-mt-28">
            <SectionTitle
              icon={CircleDollarSign}
              kicker="Booking & advance"
              title="A small advance holds the jeep."
            />
            <div className="prose-trail mt-4 text-sm">
              <p>
                Your booking is confirmed when we receive the advance shown on the booking
                page — {site.advancePercent}% of the trip total, or the full amount if you
                choose to pay in full. The balance is paid at pickup in cash or UPI, unless
                your confirmation says otherwise.
              </p>
              <p>
                Online payments are processed securely by our payment gateway. We never
                see or store your card, UPI or net-banking credentials. You&apos;ll receive
                a payment reference from the gateway and a booking reference from us.
              </p>
              <p>
                If you prefer to pay without a card, mention it in the booking notes or
                message us on WhatsApp. We can hold a jeep and confirm the advance by UPI
                directly.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="chip bg-sage/25 text-forest">Secure online payment</span>
              <span className="chip bg-cream-deep text-forest">Cash or UPI at pickup</span>
              <span className="chip bg-cream-deep text-forest">GST invoice on request</span>
            </div>
          </section>

          <section id="cancellation" className="scroll-mt-28">
            <SectionTitle
              icon={RefreshCw}
              kicker="Cancellation & refunds"
              title="Fair for guests, fair for drivers."
            />
            <div className="mt-4 overflow-hidden rounded-2xl border border-forest/10 bg-[#fffdf8]/70">
              <table className="w-full text-left text-[0.8rem]">
                <thead className="border-b border-forest/10 bg-cream-deep/40 text-[9px] uppercase tracking-[0.12em] text-moss">
                  <tr>
                    <th className="px-4 py-3 font-bold">When you cancel</th>
                    <th className="px-4 py-3 font-bold">What you get back</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest/10">
                  {[
                    ["More than 48 hours before travel", "Full refund of the advance"],
                    ["24–48 hours before travel", "50% of the advance refunded"],
                    ["Less than 24 hours before travel", "Advance is non-refundable"],
                    ["No-show on the day", "Advance is non-refundable"],
                  ].map(([when, what]) => (
                    <tr key={when}>
                      <td className="px-4 py-3.5 text-forest/80">{when}</td>
                      <td className="px-4 py-3.5 font-semibold text-forest">{what}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="prose-trail mt-4 text-sm">
              <p>
                Refunds are processed back to the original payment method through our
                payment gateway within 5–7 working days of approval. Bank timelines may add a day or two.
              </p>
              <p>
                Bookings made by paying at pickup have nothing to refund; simply tell us as
                early as you can so another guest can use the jeep.
              </p>
            </div>
          </section>

          <section id="weather" className="scroll-mt-28">
            <SectionTitle
              icon={CloudRain}
              kicker="Weather & changes"
              title="The hills get a vote too."
            />
            <div className="prose-trail mt-4 text-sm">
              <p>
                Mountain weather can close roads, viewpoints or forest permits with little
                notice. If a route is unsafe or closed, we&apos;ll offer the closest
                equivalent experience, move your date, or refund the amount paid for the
                affected portion — your choice.
              </p>
              <p>
                Light rain is normal in Munnar and does not usually cancel a safari. We
                provide rain ponchos and our jeeps are covered. We only cancel for genuinely
                unsafe conditions, and our decision is final for the safety of guests and
                drivers.
              </p>
              <p>
                Late-night or pre-dawn safaris (like Kolukkumalai sunrise) depend on the
                forest checkpoint opening on time. Occasionally the gate is delayed; we
                adjust the itinerary rather than cancel.
              </p>
            </div>
          </section>

          <section id="privacy" className="scroll-mt-28">
            <SectionTitle
              icon={LockKeyhole}
              kicker="Privacy"
              title="Your details stay with us."
            />
            <div className="prose-trail mt-4 text-sm">
              <p>
                We collect your name, phone number, email (optional), travel dates, group
                size and any notes you share. We use this to confirm and operate your trip,
                take payment, and contact you about changes. We do not sell or rent your
                data.
              </p>
              <p>
                Payment processing is handled by our payment gateway under its own privacy policy.
                Messages sent through WhatsApp or Instagram are processed by Meta; we store
                the conversation so a real person can follow up. Delivery partners we use
                (drivers, guides, homestays) receive only what they need to serve your
                booking.
              </p>
              <p>
                You can ask us to correct or delete your personal data by messaging{" "}
                <a href={waLink()} className="link-underline">
                  WhatsApp
                </a>{" "}
                or emailing{" "}
                <a href={`mailto:${site.email}`} className="link-underline">
                  {site.email}
                </a>
                . We keep booking and payment records for as long as tax rules require.
              </p>
              <p>
                This site uses only essential cookies — specifically, a signed session cookie
                for the owner login. We don&apos;t run advertising trackers or third-party
                analytics scripts.
              </p>
            </div>
          </section>

          <section id="terms" className="scroll-mt-28">
            <SectionTitle
              icon={ShieldCheck}
              kicker="Terms of service"
              title="The short, honest version."
            />
            <div className="prose-trail mt-4 text-sm">
              <p>
                Mankulam Jeep Safari &amp; Tours arranges private jeep safaris, guided tours
                and local guide services in and around Munnar, Kerala. By booking, you agree
                to these terms on behalf of everyone in your group.
              </p>
              <ul className="mt-4 space-y-3 text-sm leading-7 text-[#3d4f45]">
                {[
                  "Guests must follow the driver-guide's instructions, especially near viewpoints, water and wildlife. Illegal or unsafe behaviour can end a trip without refund.",
                  "Alcohol, smoking and loud music are not permitted inside forest areas or vehicles.",
                  "Seat belts must be worn where fitted. Children remain the responsibility of their guardians.",
                  "Itineraries may change for weather, road closures, forest permits, traffic or safety without reducing the value of the experience.",
                  "Entrance fees, permits, meals and personal expenses are included only where the booking page explicitly says so.",
                  "We are not liable for delays or losses caused by events beyond our control, but we will always help you find a fair solution.",
                  "This agreement is governed by the laws of Kerala, India. Disputes are subject to the jurisdiction of courts in Idukki.",
                ].map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-clay" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-moss">
                Last updated: December 2026 · Questions?{" "}
                <Link href="/contact" className="link-underline">
                  Contact us <ArrowRight className="h-3 w-3" />
                </Link>
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-forest/10 bg-forest p-6 text-cream sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-cream/40">
                  Still deciding?
                </p>
                <p className="mt-2 font-display text-2xl leading-tight">
                  Ask before you book. We&apos;d rather over-explain.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={waLink()}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-on-dark px-4 py-2.5 text-xs"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                </a>
                <Link href="/book" className="btn btn-outline-light px-4 py-2.5 text-xs">
                  <CalendarClock className="h-3.5 w-3.5" /> Book a trip
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

function SectionTitle({
  icon: Icon,
  kicker,
  title,
}: {
  icon: typeof CalendarClock;
  kicker: string;
  title: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sage/20 text-forest">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-moss">{kicker}</p>
        <h2 className="mt-1 font-display text-[1.75rem] leading-tight text-forest sm:text-[2rem]">
          {title}
        </h2>
      </div>
    </div>
  );
}
