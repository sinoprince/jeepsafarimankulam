import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ReceiptText,
  ShieldCheck,
  User,
  Users,
  Wallet,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { formatDateLong, formatDateTime } from "@/lib/dates";
import { formatINR } from "@/lib/money";
import { site } from "@/lib/site";
import { customerWhatsApp } from "@/lib/contact";
import { PageHeader, SectionCard, StatusPill } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { BookingDetailsForm } from "@/components/admin/BookingDetailsForm";
import { recordPayment, setBookingStatus } from "../actions";

export const metadata: Metadata = { title: "Booking detail" };
export const dynamic = "force-dynamic";

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      package: true,
      guide: true,
      payments: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!booking) notFound();

  const paidTotal = booking.payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + p.amount, 0);
  const balance = Math.max(0, booking.amount - paidTotal);
  const guests = booking.adults + booking.children;
  const customerWa = customerWhatsApp(
    booking.phone,
    `Namaskaram ${booking.name}! This is Mankulam Jeep Safari & Tours about your booking ${booking.ref} (${formatDateLong(booking.travelDate)}).`
  );

  const transitions = [
    {
      value: "confirmed",
      label: "Confirm booking",
      show: booking.status === "pending",
      className: "btn btn-primary w-full py-2.5 text-xs",
      confirm: undefined,
    },
    {
      value: "completed",
      label: "Mark as completed",
      show: booking.status === "confirmed",
      className: "btn btn-outline w-full py-2.5 text-xs",
      confirm: undefined,
    },
    {
      value: "cancelled",
      label: "Cancel booking",
      show: booking.status !== "cancelled",
      className: "btn btn-outline w-full py-2.5 text-xs text-clay",
      confirm: "Cancel this booking? Payment records are kept unchanged.",
    },
    {
      value: "pending",
      label: "Reopen as pending",
      show: booking.status === "cancelled" || booking.status === "completed",
      className: "btn btn-outline w-full py-2.5 text-xs",
      confirm: undefined,
    },
  ];

  return (
    <>
      <Link
        href="/admin/bookings"
        className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-moss transition hover:text-forest"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All bookings
      </Link>

      <div className="mt-4">
        <PageHeader
          eyebrow={`${booking.source} booking · ${formatDateLong(booking.travelDate)}`}
          title={`Booking ${booking.ref}`}
          description={`${booking.name} · ${booking.package?.title || "Custom Munnar trip"} · ${guests} ${
            guests === 1 ? "guest" : "guests"
          }`}
          actions={
            <>
              <Link
                href={`/pay/${booking.ref}`}
                target="_blank"
                className="btn btn-outline px-4 py-2.5 text-xs"
              >
                <ReceiptText className="h-3.5 w-3.5" /> Guest payment page
              </Link>
              <a
                href={customerWa}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary px-4 py-2.5 text-xs"
              >
                <MessageCircle className="h-3.5 w-3.5" /> WhatsApp guest
              </a>
            </>
          }
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            icon: CalendarDays,
            label: "Trip date",
            value: formatDateLong(booking.travelDate),
          },
          {
            icon: Users,
            label: "Guests",
            value: `${guests} · ${booking.jeeps} ${booking.jeeps === 1 ? "jeep" : "jeeps"}`,
          },
          {
            icon: Wallet,
            label: "Trip total",
            value: formatINR(booking.amount),
          },
          {
            icon: CircleDollarSign,
            label: "Collected",
            value: formatINR(paidTotal),
          },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-forest/10 bg-[#fffdf8]/80 p-4">
            <item.icon className="h-4 w-4 text-clay" />
            <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.14em] text-moss">
              {item.label}
            </p>
            <p className="mt-1 text-[0.8rem] font-semibold leading-5 text-forest">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-4">
          <SectionCard title="Trip details">
            <dl className="grid gap-x-6 gap-y-4 p-5 sm:grid-cols-2">
              {[
                { label: "Experience", value: booking.package?.title || "Custom trip" },
                { label: "Date", value: formatDateLong(booking.travelDate) },
                { label: "Start / slot", value: booking.slot || "To confirm" },
                { label: "Pickup", value: booking.pickup || "To confirm" },
                { label: "Guide", value: booking.guide?.name || "Driver-guide included" },
                { label: "Payment option", value: booking.payOption },
              ].map((item) => (
                <div key={item.label}>
                  <dt className="text-[9px] font-bold uppercase tracking-[0.13em] text-moss">
                    {item.label}
                  </dt>
                  <dd className="mt-1 text-[0.82rem] font-medium capitalize leading-5 text-forest">
                    {item.value}
                  </dd>
                </div>
              ))}
              {booking.notes && (
                <div className="sm:col-span-2">
                  <dt className="text-[9px] font-bold uppercase tracking-[0.13em] text-moss">
                    Notes
                  </dt>
                  <dd className="mt-1 whitespace-pre-wrap rounded-xl bg-cream-deep/50 p-3 text-[0.78rem] leading-6 text-forest/80">
                    {booking.notes}
                  </dd>
                </div>
              )}
            </dl>
          </SectionCard>

          <SectionCard
            title="Payment ledger"
            action={<StatusPill value={booking.paymentStatus} kind="payment" />}
          >
            <div className="grid gap-4 p-5 sm:grid-cols-3">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-moss">
                  Trip total
                </p>
                <p className="mt-1 font-display text-2xl text-forest">{formatINR(booking.amount)}</p>
              </div>
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-moss">
                  Collected
                </p>
                <p className="mt-1 font-display text-2xl text-forest">{formatINR(paidTotal)}</p>
              </div>
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-moss">
                  Balance
                </p>
                <p className="mt-1 font-display text-2xl text-clay">{formatINR(balance)}</p>
              </div>
            </div>

            {booking.payments.length > 0 ? (
              <div className="border-t border-forest/10 px-5">
                <table className="w-full text-left text-[0.75rem]">
                  <thead className="text-[8px] uppercase tracking-[0.12em] text-moss">
                    <tr>
                      <th className="py-3 font-bold">When</th>
                      <th className="py-3 font-bold">Provider</th>
                      <th className="py-3 font-bold">Reference</th>
                      <th className="py-3 font-bold">Amount</th>
                      <th className="py-3 font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-forest/10">
                    {booking.payments.map((payment) => (
                      <tr key={payment.id}>
                        <td className="py-3 text-moss">{formatDateTime(payment.createdAt)}</td>
                        <td className="py-3 capitalize text-forest">{payment.provider}</td>
                        <td className="py-3 font-mono text-[9px] text-moss">
                          {payment.paymentId || payment.orderId || "—"}
                        </td>
                        <td className="py-3 font-semibold text-forest">{formatINR(payment.amount)}</td>
                        <td className="py-3">
                          <StatusPill value={payment.status} kind="plain" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="border-t border-forest/10 px-5 py-4 text-[11px] leading-5 text-moss">
                No payment records yet. Online orders are created when a guest starts checkout.
              </p>
            )}

            <div className="border-t border-forest/10 bg-cream-deep/30 p-4">
              <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-moss">
                Record an offline payment
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {booking.paymentStatus === "unpaid" && (
                  <form action={recordPayment}>
                    <input type="hidden" name="id" value={booking.id} />
                    <input type="hidden" name="intent" value="advance" />
                    <SubmitButton
                      className="btn btn-outline px-3.5 py-2 text-[10px]"
                      pendingLabel="Recording…"
                      confirm={`Record the ${site.advancePercent}% advance as received (cash / UPI)?`}
                    >
                      Record advance
                    </SubmitButton>
                  </form>
                )}
                {booking.paymentStatus !== "paid" && booking.paymentStatus !== "refunded" && (
                  <form action={recordPayment}>
                    <input type="hidden" name="id" value={booking.id} />
                    <input type="hidden" name="intent" value="full" />
                    <SubmitButton
                      className="btn btn-primary px-3.5 py-2 text-[10px]"
                      pendingLabel="Recording…"
                      confirm={`Record the remaining ${formatINR(balance)} as paid?`}
                    >
                      Record full payment
                    </SubmitButton>
                  </form>
                )}
                {(booking.paymentStatus === "paid" || booking.paymentStatus === "advance_paid") && (
                  <form action={recordPayment}>
                    <input type="hidden" name="id" value={booking.id} />
                    <input type="hidden" name="intent" value="refund" />
                    <SubmitButton
                      className="btn btn-outline px-3.5 py-2 text-[10px] text-clay"
                      pendingLabel="Updating…"
                      confirm="Mark this booking as refunded? Existing paid ledger entries will be marked refunded."
                    >
                      Mark refunded
                    </SubmitButton>
                  </form>
                )}
              </div>
              <p className="mt-2 text-[9px] leading-4 text-moss/70">
                Manual payments are recorded in the ledger with the provider “manual”. Use
                your payment gateway dashboard (PayU or Razorpay) for actual refunds.
              </p>
            </div>
          </SectionCard>

          <SectionCard title="Edit booking">
            <BookingDetailsForm
              booking={{
                id: booking.id,
                name: booking.name,
                phone: booking.phone,
                email: booking.email,
                travelDate: booking.travelDate,
                slot: booking.slot,
                adults: booking.adults,
                children: booking.children,
                jeeps: booking.jeeps,
                pickup: booking.pickup,
                notes: booking.notes,
                amount: booking.amount,
              }}
            />
          </SectionCard>
        </div>

        <aside className="space-y-4">
          <SectionCard title="Guest">
            <div className="space-y-4 p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sage/25 font-display text-lg text-forest">
                  {booking.name.charAt(0)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[0.9rem] font-semibold text-forest">{booking.name}</p>
                  <p className="text-[10px] uppercase tracking-[0.1em] text-moss">
                    {booking.source}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 border-t border-forest/10 pt-4 text-[0.78rem]">
                <a
                  href={`tel:${booking.phone}`}
                  className="flex items-center gap-2.5 text-forest transition hover:text-clay"
                >
                  <Phone className="h-3.5 w-3.5 text-clay" /> {booking.phone}
                </a>
                <a
                  href={customerWa}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 text-forest transition hover:text-clay"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-clay" /> WhatsApp
                </a>
                {booking.email && (
                  <a
                    href={`mailto:${booking.email}`}
                    className="flex items-center gap-2.5 break-all text-forest transition hover:text-clay"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0 text-clay" /> {booking.email}
                  </a>
                )}
                <p className="flex items-center gap-2.5 text-moss">
                  <MapPin className="h-3.5 w-3.5 text-clay" /> {site.address}
                </p>
              </div>

              <div className="grid gap-2 border-t border-forest/10 pt-4">
                <a
                  href={customerWa}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary w-full py-2.5 text-[11px]"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> Message on WhatsApp
                </a>
                <a
                  href={customerWhatsApp(
                    booking.phone,
                    `Hi ${booking.name}, here is the secure payment link for ${booking.ref}: ${site.url}/pay/${booking.ref}`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline w-full py-2.5 text-[11px]"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Send payment link
                </a>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Status">
            <div className="space-y-2 p-4">
              <div className="mb-3 grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-cream-deep/50 p-3">
                  <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-moss">
                    Booking
                  </p>
                  <div className="mt-1.5">
                    <StatusPill value={booking.status} />
                  </div>
                </div>
                <div className="rounded-xl bg-cream-deep/50 p-3">
                  <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-moss">
                    Payment
                  </p>
                  <div className="mt-1.5">
                    <StatusPill value={booking.paymentStatus} kind="payment" />
                  </div>
                </div>
              </div>

              {transitions
                .filter((t) => t.show)
                .map((transition) => (
                  <form key={transition.value} action={setBookingStatus}>
                    <input type="hidden" name="id" value={booking.id} />
                    <input type="hidden" name="status" value={transition.value} />
                    <SubmitButton
                      className={transition.className}
                      pendingLabel="Updating…"
                      confirm={transition.confirm}
                    >
                      {transition.label}
                    </SubmitButton>
                  </form>
                ))}
            </div>
          </SectionCard>

          <SectionCard title="Record">
            <div className="space-y-3 p-5 text-[11px] leading-5 text-moss">
              <p className="flex items-start gap-2">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay" />
                Created {formatDateTime(booking.createdAt)}
              </p>
              <p className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay" />
                Last updated {formatDateTime(booking.updatedAt)}
              </p>
              {booking.razorpayOrderId && (
                <p className="flex items-start gap-2">
                  <ReceiptText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay" />
                  <span className="break-all font-mono text-[9px]">{booking.razorpayOrderId}</span>
                </p>
              )}
              <p className="flex items-start gap-2">
                <User className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay" />
                {booking.email ? "Email on file" : "No email provided"}
              </p>
              <p className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay" />
                Free cancellation up to 48h before travel
              </p>
            </div>
          </SectionCard>
        </aside>
      </div>
    </>
  );
}
