"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, Loader2, MessageCircle, ShieldCheck } from "lucide-react";
import { formatINR } from "@/lib/money";
import { site, waLink } from "@/lib/site";
import {
  loadRazorpay,
  type RazorpayCheckoutResponse,
} from "@/components/forms/razorpay-client";
import { startPayuCheckout } from "@/components/forms/payu-client";

type Gateway = "payu" | "razorpay" | null;

export function PayNow({
  bookingRef,
  amountDue,
  customerName,
  customerPhone,
  description,
  gateway,
}: {
  bookingRef: string;
  amountDue: number;
  customerName: string;
  customerPhone: string;
  description: string;
  gateway: Gateway;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pay() {
    setError(null);
    setBusy(true);

    if (gateway === "payu") {
      const started = await startPayuCheckout(bookingRef);
      if (!started.ok) {
        setError(started.error);
        setBusy(false);
      }
      return;
    }

    if (gateway !== "razorpay") {
      setError("Online payment isn't set up yet. Please pay at pickup or message us on WhatsApp.");
      setBusy(false);
      return;
    }

    try {
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref: bookingRef }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not start the payment.");
        return;
      }
      if (!data.order || !data.razorpayKey) {
        setError(
          "Online payment isn't set up yet. Please pay at pickup or message us on WhatsApp for UPI details."
        );
        return;
      }
      const loaded = await loadRazorpay();
      if (!loaded) {
        setError("Could not load the payment window. Please check your connection and try again.");
        return;
      }

      const rzp = new window.Razorpay!({
        key: data.razorpayKey,
        amount: data.order.amount,
        currency: "INR",
        name: site.fullName,
        description,
        order_id: data.order.id,
        prefill: { name: customerName, contact: customerPhone },
        notes: { booking: bookingRef },
        theme: { color: "#10291f" },
        handler: async (response: RazorpayCheckoutResponse) => {
          const verify = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
              ref: bookingRef,
            }),
          });
          if (verify.ok) {
            router.refresh();
          } else {
            setError("Payment received but verification failed. Please message us with your reference.");
          }
        },
        modal: {
          ondismiss: () => setBusy(false),
        },
      });
      rzp.on("payment.failed", () => {
        setError("The payment did not go through. Please try again or pay at pickup.");
      });
      rzp.open();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!gateway) {
    return (
      <div>
        <div className="rounded-xl bg-cream-deep/60 p-4">
          <p className="text-sm font-semibold text-forest">
            Online payment isn&apos;t enabled yet.
          </p>
          <p className="mt-1.5 text-[11px] leading-5 text-moss">
            Your booking is reserved. Please pay at pickup, or message us on
            WhatsApp and we&apos;ll send UPI details.
          </p>
        </div>
        <a
          href={waLink(`Hi Mankulam! I'd like to pay for booking ${bookingRef}.`)}
          target="_blank"
          rel="noreferrer"
          className="btn btn-outline mt-3 w-full py-3 text-xs"
        >
          <MessageCircle className="h-4 w-4" /> WhatsApp us
        </a>
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={pay}
        disabled={busy}
        className="btn btn-primary w-full py-4"
      >
        {busy ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {gateway === "payu" ? "Redirecting to PayU…" : "Opening secure checkout…"}
          </>
        ) : (
          <>
            <CreditCard className="h-4 w-4" /> Pay {formatINR(amountDue)} securely
          </>
        )}
      </button>
      {error && (
        <p className="mt-3 rounded-xl bg-clay/10 px-3 py-2.5 text-[11px] leading-5 text-clay">
          {error}
        </p>
      )}
      <p className="mt-3 flex items-center justify-center gap-1.5 text-[10px] text-moss">
        <ShieldCheck className="h-3 w-3" /> UPI · Cards · Netbanking via{" "}
        {gateway === "payu" ? "PayU" : "Razorpay"}
      </p>
    </div>
  );
}
