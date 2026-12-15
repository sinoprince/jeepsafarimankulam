import { NextResponse } from "next/server";
import { markBookingPaid, recordFailedPayment } from "@/lib/bookings";
import { verifyWebhookSignature } from "@/lib/razorpay";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RazorpayWebhook = {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        error_description?: string;
        notes?: Record<string, string>;
      };
    };
    order?: {
      entity?: {
        id?: string;
        amount?: number;
        receipt?: string;
        notes?: Record<string, string>;
      };
    };
  };
};

export async function POST(req: Request) {
  const raw = await req.text();
  const signature = req.headers.get("x-razorpay-signature");

  if (!verifyWebhookSignature(raw, signature)) {
    console.warn("[razorpay] invalid webhook signature");
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let body: RazorpayWebhook;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: true });
  }

  const event = body.event || "";
  const payment = body.payload?.payment?.entity;
  const order = body.payload?.order?.entity;
  const orderId = payment?.order_id || order?.id;
  const ref = payment?.notes?.ref || order?.notes?.ref || order?.receipt;

  try {
    if (event === "payment.captured" || event === "order.paid") {
      if (orderId) {
        await markBookingPaid({
          orderId,
          ref,
          paymentId: payment?.id || `order-${orderId}`,
          amount: payment?.amount ? Math.round(payment.amount / 100) : order?.amount ? Math.round(order.amount / 100) : undefined,
        });
      }
    } else if (event === "payment.failed") {
      if (orderId) {
        await recordFailedPayment({
          orderId,
          paymentId: payment?.id,
          reason: payment?.error_description || "Payment failed",
        });
      }
    }
  } catch (error) {
    console.error("[razorpay] webhook handling failed", error);
    // Returning 200 prevents Razorpay from retrying endlessly; the verify
    // endpoint remains the primary path for confirming a payment.
  }

  return NextResponse.json({ ok: true });
}
