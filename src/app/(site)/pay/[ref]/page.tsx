import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CalendarDays, CheckCircle2, Clock, MessageCircle, PhoneCall, ShieldCheck, Users, Wallet } from "lucide-react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { formatDateLong } from "@/lib/dates";
import { site, waLink } from "@/lib/site";
import { activePaymentGateway, gatewayLabel } from "@/lib/payment-gateway";
import { PayNow } from "@/components/forms/PayNow";

export const metadata: Metadata = {
  title: "Your Booking",
  robots: { index: false, follow: false },
};

const statusStyles: Record<string, string> = {
  pending: "bg-gold/20 text-forest",
  confirmed: "bg-sage/30 text-forest",
  completed: "bg-forest text-cream",
  cancelled: "bg-clay/15 text-clay",
};

export default async function PayBookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ ref: string }>;
  searchParams: Promise<{ payment?: string }>;
}) {
  const { ref } = await params;
  const { payment } = await searchParams;
  const gateway = activePaymentGateway();
  const gatewayName = gatewayLabel(gateway);
  const booking = await prisma.booking.findUnique({
    where: { ref: decodeURIComponent(ref).toUpperCase() },
    include: { package: true, guide: true },
  });

  if (!booking) notFound();

  const paid = booking.paymentStatus === "paid";
  const advancePaid = booking.paymentStatus === "advance_paid";
  const cancelled = booking.status === "cancelled";
  const guests = booking.adults + booking.children;
  const balance = Math.max(0, booking.amount - booking.amountDue);

  return (
    <section className="shell max-w-4xl py-12 sm:py-16">
      <Link
        href="/experiences"
        className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-moss hover:text-forest"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to experiences
      </Link>

      <div className="mt-6 overflow-hidden rounded-[1.75rem] border border-forest/10 bg-[#fffdf8]">
        <div className="border-b border-forest/10 bg-cream-deep/50 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-moss">
                Booking reference
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tracking-tight text-forest">
                {booking.ref}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className={`chip ${statusStyles[booking.status] || "bg-cream-deep text-forest"}`}>
                {booking.status}
              </span>
              <span className="chip bg-white/60 text-forest ring-1 ring-forest/10">
                {booking.paymentStatus.replace("_", " ")}
              </span>
            </div>
          </div>
          <h1 className="mt-5 font-display text-[2rem] leading-tight text-forest sm:text-[2.6rem]">
            {booking.package?.title || "Custom Munnar trip"}
          </h1>
          <p className="mt-2 text-sm text-moss">
            For {booking.name} · {formatDateLong(booking.travelDate)}
          </p>
        </div>

        <div className="grid gap-0 md:grid-cols-2">
          <div className="border-b border-forest/10 p-6 sm:p-8 md:border-b-0 md:border-r">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.16em] text-moss">
              Trip details
            </h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.1em] text-moss">Date</dt>
                  <dd className="mt-0.5 font-semibold text-forest">
                    {formatDateLong(booking.travelDate)}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Users className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.1em] text-moss">Guests</dt>
                  <dd className="mt-0.5 font-semibold text-forest">
                    {guests} {guests === 1 ? "guest" : "guests"}
                    {booking.jeeps > 1 ? ` · ${booking.jeeps} jeeps` : ""}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.1em] text-moss">Start</dt>
                  <dd className="mt-0.5 font-semibold text-forest">
                    {booking.slot || "We'll confirm with you"}
                  </dd>
                </div>
              </div>
              {booking.pickup && (
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.1em] text-moss">Pickup</dt>
                    <dd className="mt-0.5 font-semibold text-forest">{booking.pickup}</dd>
                  </div>
                </div>
              )}
              {booking.guide && (
                <div className="flex items-start gap-3">
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.1em] text-moss">Guide</dt>
                    <dd className="mt-0.5 font-semibold text-forest">{booking.guide.name}</dd>
                  </div>
                </div>
              )}
            </dl>
            {booking.notes && (
              <p className="mt-5 rounded-xl bg-cream-deep/50 p-3 text-[11px] leading-5 text-moss">
                <span className="font-semibold text-forest">Your note:</span> {booking.notes}
              </p>
            )}
          </div>

          <div className="p-6 sm:p-8">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.16em] text-moss">
              Payment summary
            </h2>
            <div className="mt-5 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-moss">Trip total</span>
                <span className="font-semibold text-forest">{formatINR(booking.amount)}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-moss">Booking type</span>
                <span className="font-semibold capitalize text-forest">
                  {booking.payOption === "onsite" ? "Pay at pickup" : booking.payOption}
                </span>
              </div>
              {booking.paymentStatus !== "unpaid" && (
                <div className="flex items-center justify-between gap-4 text-forest">
                  <span className="text-moss">Paid online</span>
                  <span className="font-semibold">{formatINR(booking.amountDue)}</span>
                </div>
              )}
              {booking.payOption === "advance" && !paid && (
                <div className="flex items-center justify-between gap-4 border-t border-forest/10 pt-2.5">
                  <span className="text-moss">Balance at pickup</span>
                  <span className="font-semibold text-forest">{formatINR(balance)}</span>
                </div>
              )}
            </div>

            <div className="mt-6">
              {cancelled ? (
                <div className="rounded-xl bg-clay/10 p-4 text-xs leading-6 text-clay">
                  This booking was cancelled. If you think this is a mistake, please
                  contact us and we&apos;ll sort it out.
                </div>
              ) : paid ? (
                <div className="rounded-xl bg-sage/20 p-4">
                  <p className="flex items-center gap-2 text-sm font-semibold text-forest">
                    <CheckCircle2 className="h-4 w-4" /> Paid in full — see you in Munnar.
                  </p>
                  <p className="mt-1.5 text-[11px] leading-5 text-moss">
                    We&apos;ll message you on WhatsApp with pickup details. Keep this
                    reference handy.
                  </p>
                </div>
              ) : advancePaid ? (
                <div className="rounded-xl bg-sage/20 p-4">
                  <p className="flex items-center gap-2 text-sm font-semibold text-forest">
                    <CheckCircle2 className="h-4 w-4" /> Advance received. Booking confirmed.
                  </p>
                  <p className="mt-1.5 text-[11px] leading-5 text-moss">
                    The balance of {formatINR(balance)} can be paid at pickup by cash or
                    UPI.
                  </p>
                </div>
              ) : booking.amountDue <= 0 ? (
                <div className="rounded-xl bg-cream-deep/60 p-4">
                  <p className="flex items-center gap-2 text-sm font-semibold text-forest">
                    <Wallet className="h-4 w-4" /> Pay at pickup
                  </p>
                  <p className="mt-1.5 text-[11px] leading-5 text-moss">
                    Your booking is reserved. Please pay {formatINR(booking.amount)} to
                    your driver-guide at the start of the trip.
                  </p>
                </div>
              ) : (
                <>
                  {payment === "failed" && (
                    <p className="mb-3 rounded-xl bg-clay/10 px-3 py-2.5 text-[11px] leading-5 text-clay">
                      The payment was not completed and no money was deducted.
                      You can try again below, or pay at pickup.
                    </p>
                  )}
                  {payment === "pending" && (
                    <p className="mb-3 rounded-xl bg-gold/20 px-3 py-2.5 text-[11px] leading-5 text-forest">
                      Your bank is still confirming this payment. We&apos;ll
                      update this page as soon as it clears — please don&apos;t
                      pay twice.
                    </p>
                  )}
                  <PayNow
                    bookingRef={booking.ref}
                    amountDue={booking.amountDue}
                    customerName={booking.name}
                    customerPhone={booking.phone}
                    description={`${booking.package?.title || "Munnar trip"} · ${booking.ref}`}
                    gateway={gateway}
                  />
                </>
              )}
            </div>

            <div className="mt-5 rounded-xl border border-forest/10 p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-moss">
                Need help?
              </p>
              <div className="mt-2 flex flex-wrap gap-3">
                <a
                  href={waLink(`Hi Mankulam! I have a question about booking ${booking.ref}.`)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-forest hover:text-clay"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> WhatsApp us
                </a>
                <a
                  href={`tel:${site.phone}`}
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-forest hover:text-clay"
                >
                  <PhoneCall className="h-3.5 w-3.5" /> {site.phoneDisplay}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-5 text-center text-[10px] leading-5 text-moss">
        {gateway ? `Payments are processed by ${gatewayName}. ` : "Online payments are being set up. "}
        By paying you agree to our{" "}
        <Link href="/policies" className="underline hover:text-forest">
          booking and cancellation policy
        </Link>
        .
      </p>
    </section>
  );
}
