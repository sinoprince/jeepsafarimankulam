import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { activePaymentGateway } from "@/lib/payment-gateway";
import {
  buildPayuRequest,
  newPayuTxnId,
  payuConfigured,
  publicBaseUrl,
} from "@/lib/payu";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({ ref: z.string().trim().min(3).max(40) });

export async function POST(req: Request) {
  const limited = rateLimit(`payu-order:${clientIp(req)}`, 15, 10 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again shortly." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Booking reference is required." }, { status: 400 });
  }

  if (activePaymentGateway() !== "payu" || !payuConfigured) {
    return NextResponse.json(
      {
        error:
          "Online payments aren't enabled yet. Please pay at pickup or message us on WhatsApp.",
      },
      { status: 503 }
    );
  }

  const booking = await prisma.booking.findUnique({ where: { ref: parsed.data.ref } });
  if (!booking) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }
  if (booking.paymentStatus === "paid" || booking.paymentStatus === "advance_paid") {
    return NextResponse.json({ error: "This booking is already paid." }, { status: 400 });
  }
  if (booking.amountDue <= 0) {
    return NextResponse.json(
      { error: "This booking is marked pay-at-pickup. Please pay our team on the day." },
      { status: 400 }
    );
  }
  if (booking.status === "cancelled") {
    return NextResponse.json(
      { error: "This booking is cancelled. Please contact us if you need help." },
      { status: 400 }
    );
  }

  try {
    const txnid = newPayuTxnId();
    const checkout = buildPayuRequest({
      booking,
      txnid,
      baseUrl: publicBaseUrl(req),
    });

    // Keep the ledger tidy when a guest retries checkout: only the newest
    // unfinished attempt should stay actionable.
    await prisma.payment.updateMany({
      where: { bookingId: booking.id, provider: "payu", status: "created" },
      data: { status: "abandoned" },
    });

    await prisma.payment.create({
      data: {
        bookingId: booking.id,
        provider: "payu",
        orderId: txnid,
        amount: booking.amountDue,
        status: "created",
      },
    });

    return NextResponse.json({
      ok: true,
      gateway: "payu",
      action: checkout.action,
      fields: checkout.fields,
    });
  } catch (error) {
    console.error("[payu] initiate failed", error);
    return NextResponse.json(
      { error: "Could not start the payment. Please try again or pay at pickup." },
      { status: 500 }
    );
  }
}
