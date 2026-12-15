import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { markBookingPaid, recordFailedPayment } from "@/lib/bookings";
import { publicBaseUrl, verifyPayuResponse } from "@/lib/payu";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function callbackPayload(params: Record<string, string>): string {
  const keep = [
    "status",
    "unmappedstatus",
    "txnid",
    "mihpayid",
    "amount",
    "mode",
    "bank_ref_num",
    "error",
    "error_Message",
    "PG_TYPE",
    "udf1",
    "udf2",
    "udf3",
  ];
  const safe = Object.fromEntries(
    keep.filter((key) => params[key]).map((key) => [key, params[key]])
  );
  return JSON.stringify(safe).slice(0, 2000);
}

async function readParams(req: Request): Promise<Record<string, string>> {
  const contentType = req.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return {};
    return Object.fromEntries(
      Object.entries(body as Record<string, unknown>).map(([key, value]) => [
        key,
        String(value ?? ""),
      ])
    );
  }

  const form = await req.formData().catch(() => null);
  if (!form) return {};
  return Object.fromEntries(
    [...form.entries()].map(([key, value]) => [key, String(value)])
  );
}

export async function POST(req: Request) {
  const params = await readParams(req);
  const txnid = (params.txnid || "").trim();

  if (!txnid || !verifyPayuResponse(params)) {
    console.warn("[payu] invalid callback signature", { txnid });
    return new NextResponse("Invalid payment signature", {
      status: 400,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const payment = await prisma.payment.findFirst({
    where: { provider: "payu", orderId: txnid },
    include: { booking: true },
  });
  if (!payment) {
    console.warn("[payu] callback for unknown transaction", { txnid });
    return new NextResponse("Unknown transaction", {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const ref = payment.booking.ref;
  if (params.udf1 && params.udf1 !== ref) {
    console.warn("[payu] reference mismatch", { txnid, udf1: params.udf1, ref });
    return new NextResponse("Transaction reference mismatch", {
      status: 400,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const postedAmount = Number(params.amount);
  if (
    !Number.isFinite(postedAmount) ||
    Math.abs(postedAmount - payment.amount) > 0.01
  ) {
    console.warn("[payu] amount mismatch", {
      txnid,
      postedAmount: params.amount,
      expected: payment.amount,
    });
    return new NextResponse("Transaction amount mismatch", {
      status: 400,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const status = (params.status || "").toLowerCase();
  const paymentId = (params.mihpayid || txnid).slice(0, 100);
  const base = publicBaseUrl(req);
  const redirectTo = (result: "success" | "failed" | "pending") =>
    NextResponse.redirect(
      `${base}/pay/${encodeURIComponent(ref)}?payment=${result}`,
      303
    );

  try {
    if (status === "success") {
      const result = await markBookingPaid({
        ref,
        orderId: txnid,
        paymentId,
        amount: payment.amount,
        provider: "payu",
      });
      if (!result.ok) {
        return new NextResponse("Booking not found", { status: 404 });
      }
      await prisma.payment.updateMany({
        where: { provider: "payu", orderId: txnid },
        data: { raw: callbackPayload(params) },
      });
      return redirectTo("success");
    }

    if (status === "pending") {
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: "pending",
          paymentId,
          raw: callbackPayload(params),
        },
      });
      return redirectTo("pending");
    }

    await recordFailedPayment({
      orderId: txnid,
      paymentId,
      reason:
        params.error_Message ||
        params.error ||
        params.unmappedstatus ||
        "Payment failed",
      provider: "payu",
    });
    return redirectTo("failed");
  } catch (error) {
    console.error("[payu] callback handling failed", error);
    return new NextResponse("Could not process payment callback", {
      status: 500,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
