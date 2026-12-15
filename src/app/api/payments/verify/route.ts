import { NextResponse } from "next/server";
import { z } from "zod";
import { markBookingPaid } from "@/lib/bookings";
import { verifyPaymentSignature } from "@/lib/razorpay";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  orderId: z.string().min(3),
  paymentId: z.string().min(3),
  signature: z.string().min(3),
  ref: z.string().optional(),
});

export async function POST(req: Request) {
  const limited = rateLimit(`verify:${clientIp(req)}`, 30, 10 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json({ error: "Too many attempts." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Missing payment details." }, { status: 400 });
  }

  const valid = verifyPaymentSignature({
    orderId: parsed.data.orderId,
    paymentId: parsed.data.paymentId,
    signature: parsed.data.signature,
  });

  if (!valid) {
    return NextResponse.json({ error: "Invalid payment signature." }, { status: 400 });
  }

  const result = await markBookingPaid({
    orderId: parsed.data.orderId,
    ref: parsed.data.ref,
    paymentId: parsed.data.paymentId,
  });

  if (!result.ok) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, ref: result.ref });
}
