import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import {
  createRazorpayOrder,
  getRazorpayKeyId,
  razorpayConfigured,
} from "@/lib/razorpay";
import { activePaymentGateway } from "@/lib/payment-gateway";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({ ref: z.string().trim().min(3).max(40) });

export async function POST(req: Request) {
  const limited = rateLimit(`pay-order:${clientIp(req)}`, 15, 10 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json({ error: "Too many attempts. Please try again shortly." }, { status: 429 });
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
  if (activePaymentGateway() !== "razorpay" || !razorpayConfigured) {
    return NextResponse.json(
      { error: "Razorpay is not the active payment gateway. Please refresh the payment page." },
      { status: 503 }
    );
  }

  try {
    const order = await createRazorpayOrder({
      amountInRupees: booking.amountDue,
      receipt: booking.ref,
      notes: {
        ref: booking.ref,
        name: booking.name,
        phone: booking.phone,
      },
    });

    await prisma.booking.update({
      where: { id: booking.id },
      data: { razorpayOrderId: order.id },
    });
    await prisma.payment.create({
      data: {
        bookingId: booking.id,
        orderId: order.id,
        amount: booking.amountDue,
        status: "created",
      },
    });

    return NextResponse.json({
      ok: true,
      order: { id: order.id, amount: order.amount, currency: order.currency },
      razorpayKey: getRazorpayKeyId(),
    });
  } catch (error) {
    console.error("[payments] create-order failed", error);
    return NextResponse.json(
      { error: "Could not start the payment. Please try again or pay at pickup." },
      { status: 500 }
    );
  }
}
