"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { advanceAmount } from "@/lib/money";
import { isValidIndianPhone, normalizePhone } from "@/lib/validation";
import { site } from "@/lib/site";

const statusSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["pending", "confirmed", "completed", "cancelled"]),
});

function refreshBooking(id?: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/bookings");
  if (id) revalidatePath(`/admin/bookings/${id}`);
}

export async function setBookingStatus(formData: FormData): Promise<void> {
  await requireAdmin();
  const parsed = statusSchema.safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
  });
  if (!parsed.success) return;

  await prisma.booking.update({
    where: { id: parsed.data.id },
    data: { status: parsed.data.status },
  });
  refreshBooking(parsed.data.id);
}

const detailsSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2, "Name is too short").max(80),
  phone: z.string().trim().refine(isValidIndianPhone, "Enter a valid Indian mobile number"),
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  travelDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid travel date"),
  slot: z.string().trim().max(60).optional().or(z.literal("")),
  adults: z.coerce.number().int().min(1).max(30),
  children: z.coerce.number().int().min(0).max(20),
  jeeps: z.coerce.number().int().min(1).max(10),
  pickup: z.string().trim().max(160).optional().or(z.literal("")),
  notes: z.string().trim().max(1200).optional().or(z.literal("")),
  amount: z.coerce.number().int().min(0).max(2000000),
});

export async function updateBookingDetails(
  _prev: { error?: string; ok?: boolean },
  formData: FormData
): Promise<{ error?: string; ok?: boolean }> {
  await requireAdmin();

  const parsed = detailsSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    travelDate: formData.get("travelDate"),
    slot: formData.get("slot"),
    adults: formData.get("adults"),
    children: formData.get("children"),
    jeeps: formData.get("jeeps"),
    pickup: formData.get("pickup"),
    notes: formData.get("notes"),
    amount: formData.get("amount"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Please check the booking details." };
  }

  const input = parsed.data;
  const booking = await prisma.booking.findUnique({ where: { id: input.id } });
  if (!booking) return { error: "Booking not found." };

  const amountDue =
    booking.paymentStatus === "unpaid"
      ? booking.payOption === "onsite"
        ? 0
        : booking.payOption === "full"
          ? input.amount
          : advanceAmount(input.amount, site.advancePercent)
      : booking.amountDue;

  await prisma.booking.update({
    where: { id: input.id },
    data: {
      name: input.name,
      phone: normalizePhone(input.phone),
      email: input.email || null,
      travelDate: input.travelDate,
      slot: input.slot || null,
      adults: input.adults,
      children: input.children,
      jeeps: input.jeeps,
      pickup: input.pickup || null,
      notes: input.notes || null,
      amount: input.amount,
      amountDue,
    },
  });

  refreshBooking(input.id);
  return { ok: true };
}

export async function recordPayment(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  const intent = String(formData.get("intent") || "");
  if (!id || !["advance", "full", "refund"].includes(intent)) return;

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { payments: true },
  });
  if (!booking) return;

  const alreadyPaid = booking.payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + p.amount, 0);

  if (intent === "refund") {
    await prisma.booking.update({
      where: { id },
      data: { paymentStatus: "refunded" },
    });
    await prisma.payment.updateMany({
      where: { bookingId: id, status: "paid" },
      data: { status: "refunded" },
    });
    refreshBooking(id);
    return;
  }

  if (intent === "advance") {
    const amount =
      booking.amountDue > 0
        ? booking.amountDue
        : advanceAmount(booking.amount, site.advancePercent);
    const orderId = `manual-${id}-advance`;
    await prisma.booking.update({
      where: { id },
      data: {
        paymentStatus: booking.payOption === "full" ? "paid" : "advance_paid",
        status: booking.status === "pending" ? "confirmed" : booking.status,
      },
    });
    await prisma.payment.upsert({
      where: { provider_orderId: { provider: "manual", orderId } },
      update: { bookingId: id, amount, status: "paid" },
      create: {
        bookingId: id,
        provider: "manual",
        orderId,
        amount,
        status: "paid",
      },
    });
    await prisma.lead.updateMany({
      where: { notes: { contains: booking.ref }, stage: { not: "won" } },
      data: { stage: "won", value: booking.amount },
    });
    refreshBooking(id);
    return;
  }

  // Full payment: record whatever is still outstanding in the ledger.
  const outstanding = Math.max(0, booking.amount - alreadyPaid);
  const orderId = `manual-${id}-full`;
  await prisma.booking.update({
    where: { id },
    data: {
      paymentStatus: "paid",
      status: booking.status === "pending" ? "confirmed" : booking.status,
    },
  });
  if (outstanding > 0) {
    await prisma.payment.upsert({
      where: { provider_orderId: { provider: "manual", orderId } },
      update: { bookingId: id, amount: outstanding, status: "paid" },
      create: {
        bookingId: id,
        provider: "manual",
        orderId,
        amount: outstanding,
        status: "paid",
      },
    });
  }
  await prisma.lead.updateMany({
    where: { notes: { contains: booking.ref }, stage: { not: "won" } },
    data: { stage: "won", value: booking.amount },
  });
  refreshBooking(id);
}
