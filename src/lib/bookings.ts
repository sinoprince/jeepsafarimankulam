import { prisma } from "@/lib/db";
import { notifyOwner } from "@/lib/meta";
import { formatINR } from "@/lib/money";
import { site } from "@/lib/site";

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  );
}

/**
 * Mark a booking as paid and keep the CRM in sync.
 * Idempotent: safe to call from both the browser confirmation and the webhook.
 */
export async function markBookingPaid(input: {
  ref?: string;
  orderId?: string;
  paymentId: string;
  amount?: number;
  provider?: "razorpay" | "payu";
}): Promise<{ ok: boolean; ref?: string }> {
  const provider = input.provider || "razorpay";

  // PayU txnids live on the generic Payment row, not on the booking.
  const gatewayPayment =
    provider !== "razorpay" && input.orderId
      ? await prisma.payment.findFirst({
          where: { provider, orderId: input.orderId },
          include: { booking: true },
        })
      : null;

  const booking =
    gatewayPayment?.booking ||
    (await prisma.booking.findFirst({
      where: {
        OR: [
          ...(input.orderId && provider === "razorpay"
            ? [{ razorpayOrderId: input.orderId }]
            : []),
          ...(input.ref ? [{ ref: input.ref }] : []),
        ],
      },
    }));
  if (!booking) return { ok: false };

  const existingPayment = await prisma.payment.findFirst({
    where: {
      bookingId: booking.id,
      provider,
      OR: [
        ...(input.orderId ? [{ orderId: input.orderId }] : []),
        { paymentId: input.paymentId },
      ],
    },
  });
  const alreadyRecorded = existingPayment?.status === "paid";

  const alreadyFullyPaid = booking.paymentStatus === "paid";
  const nextPaymentStatus = alreadyFullyPaid
    ? "paid"
    : booking.payOption === "advance"
      ? "advance_paid"
      : "paid";

  await prisma.booking.update({
    where: { id: booking.id },
    data: {
      paymentStatus: nextPaymentStatus,
      status: booking.status === "pending" ? "confirmed" : booking.status,
      ...(provider === "razorpay"
        ? {
            razorpayPaymentId: input.paymentId,
            ...(input.orderId ? { razorpayOrderId: input.orderId } : {}),
          }
        : {}),
    },
  });

  // D1 does not support Prisma interactive transactions. The unique indexes on
  // Payment (provider + orderId / paymentId) keep duplicate callbacks from
  // creating duplicate ledger rows.
  const paymentData = {
    status: "paid",
    paymentId: input.paymentId,
    amount: input.amount ?? booking.amountDue,
  };

  if (existingPayment) {
    await prisma.payment.update({
      where: { id: existingPayment.id },
      data: paymentData,
    });
  } else {
    try {
      await prisma.payment.create({
        data: {
          bookingId: booking.id,
          provider,
          orderId:
            input.orderId ??
            (provider === "razorpay" ? booking.razorpayOrderId : null),
          paymentId: input.paymentId,
          amount: input.amount ?? booking.amountDue,
          status: "paid",
        },
      });
    } catch (error) {
      if (!isUniqueConstraintError(error)) throw error;
      const conflict = await prisma.payment.findFirst({
        where: {
          provider,
          OR: [
            ...(input.orderId ? [{ orderId: input.orderId }] : []),
            { paymentId: input.paymentId },
          ],
        },
      });
      if (!conflict) throw error;
      await prisma.payment.update({
        where: { id: conflict.id },
        data: paymentData,
      });
    }
  }

  await prisma.lead.updateMany({
    where: { notes: { contains: booking.ref }, stage: { not: "won" } },
    data: { stage: "won", value: booking.amount },
  });

  if (!alreadyFullyPaid && !alreadyRecorded) {
    await notifyOwner(
      `💰 Payment received\n\n${booking.ref} · ${formatINR(input.amount ?? booking.amountDue)}\n${booking.name} · ${booking.phone}\n${booking.paymentStatus === "unpaid" ? "Advance" : "Balance"} for ${formatINR(booking.amount)}\n\nCRM: ${site.adminUrl}/admin/bookings`
    );
  }

  return { ok: true, ref: booking.ref };
}

export async function recordFailedPayment(input: {
  orderId: string;
  paymentId?: string;
  reason?: string;
  provider?: "razorpay" | "payu";
}): Promise<void> {
  const provider = input.provider || "razorpay";

  const existing = await prisma.payment.findFirst({
    where: { provider, orderId: input.orderId },
  });
  if (existing) {
    // Never downgrade a confirmed payment if a late/duplicate failure arrives.
    if (existing.status === "paid") return;
    await prisma.payment.update({
      where: { id: existing.id },
      data: {
        status: "failed",
        paymentId: input.paymentId,
        raw: input.reason?.slice(0, 2000),
      },
    });
    return;
  }

  // Razorpay orders created outside the app may only have the booking link.
  if (provider !== "razorpay") return;
  const booking = await prisma.booking.findFirst({
    where: { razorpayOrderId: input.orderId },
  });
  if (!booking) return;

  const fallback = await prisma.payment.findFirst({
    where: { bookingId: booking.id, orderId: input.orderId },
  });
  if (fallback) {
    await prisma.payment.update({
      where: { id: fallback.id },
      data: {
        status: "failed",
        paymentId: input.paymentId,
        raw: input.reason?.slice(0, 2000),
      },
    });
  }
}
