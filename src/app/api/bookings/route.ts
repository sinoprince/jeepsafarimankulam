import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { bookingInputSchema } from "@/lib/validation";
import { amountDueFor, bookingRef, computeAmount, formatINR } from "@/lib/money";
import { formatDateLong } from "@/lib/dates";
import { site } from "@/lib/site";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import {
  createRazorpayOrder,
  getRazorpayKeyId,
} from "@/lib/razorpay";
import { activePaymentGateway } from "@/lib/payment-gateway";
import { notifyOwner } from "@/lib/meta";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const limited = rateLimit(`booking:${clientIp(req)}`, 8, 10 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many requests. Please try again in a few minutes or message us on WhatsApp." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = bookingInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please check the booking details." },
      { status: 400 }
    );
  }
  const input = parsed.data;

  const pkg = await prisma.package.findFirst({
    where: { slug: input.packageSlug, active: true },
  });
  if (!pkg) {
    return NextResponse.json({ error: "That experience is not available." }, { status: 404 });
  }

  const guide = input.guideId
    ? await prisma.guide.findFirst({ where: { id: input.guideId, active: true } })
    : null;

  const adults = input.adults;
  const children = input.children;
  const jeeps = pkg.pricePerJeep ? input.jeeps : 1;
  const amount = computeAmount(pkg, {
    adults,
    children,
    jeeps,
    guideRate: guide?.ratePerDay ?? null,
  });

  if (amount <= 0) {
    return NextResponse.json(
      { error: "This experience is priced on request. Please message us on WhatsApp." },
      { status: 400 }
    );
  }

  const amountDue = amountDueFor(amount, input.payOption, site.advancePercent);
  const ref = bookingRef();

  const booking = await prisma.booking.create({
    data: {
      ref,
      packageId: pkg.id,
      guideId: guide?.id ?? null,
      name: input.name,
      phone: input.phone,
      email: input.email || null,
      travelDate: input.travelDate,
      slot: input.slot || null,
      adults,
      children,
      jeeps,
      pickup: input.pickup || null,
      notes: input.notes || null,
      amount,
      amountDue,
      payOption: input.payOption,
      paymentStatus: "unpaid",
      status: "pending",
      source: "website",
    },
  });

  await prisma.lead.create({
    data: {
      name: input.name,
      phone: input.phone,
      email: input.email || null,
      channel: "website",
      interest: pkg.title,
      stage: "new",
      pax: adults + children,
      travelDate: input.travelDate,
      value: amount,
      notes: `Booking ${ref} · ${pkg.title}${guide ? ` + guide ${guide.name}` : ""} · ${formatDateLong(input.travelDate)} · ${input.payOption} payment`,
    },
  });

  const gateway = activePaymentGateway();
  let order: { id: string; amount: number; currency: string } | null = null;

  if (input.payOption !== "onsite" && amountDue > 0 && gateway === "razorpay") {
    try {
      const created = await createRazorpayOrder({
        amountInRupees: amountDue,
        receipt: ref,
        notes: {
          ref,
          package: pkg.title,
          name: input.name,
          phone: input.phone,
        },
      });
      order = { id: created.id, amount: created.amount, currency: created.currency };
      await prisma.booking.update({
        where: { id: booking.id },
        data: { razorpayOrderId: created.id },
      });
      await prisma.payment.create({
        data: {
          bookingId: booking.id,
          orderId: created.id,
          amount: amountDue,
          status: "created",
        },
      });
    } catch (error) {
      console.error("[bookings] Razorpay order failed", error);
      order = null;
    }
  }

  await notifyOwner(
    [
      "🆕 New website booking",
      "",
      `${ref} · ${input.name} · ${input.phone}`,
      `${pkg.title}${guide ? ` + ${guide.name}` : ""}`,
      `${formatDateLong(input.travelDate)} · ${adults + children} guests · ${formatINR(amount)}`,
      `${input.payOption} · due ${formatINR(amountDue)}`,
      "",
      `CRM: ${site.url}/admin/bookings`,
    ].join("\n")
  );

  return NextResponse.json({
    ok: true,
    ref,
    amount,
    amountDue,
    order,
    razorpayKey: order ? getRazorpayKeyId() : null,
    gateway,
    paymentConfigured: Boolean(gateway),
  });
}
