import { payuConfigured } from "@/lib/payu";
import { razorpayConfigured } from "@/lib/razorpay";

export type PaymentGateway = "payu" | "razorpay" | null;

/**
 * Choose one gateway for the whole app.
 *
 * Set PAYMENT_GATEWAY=payu or PAYMENT_GATEWAY=razorpay to force a choice.
 * Otherwise PayU wins when configured, then Razorpay. An explicitly chosen
 * gateway without keys returns null instead of silently charging through the
 * other provider.
 */
export function activePaymentGateway(): PaymentGateway {
  const preferred = (process.env.PAYMENT_GATEWAY || "").trim().toLowerCase();

  if (preferred === "payu") return payuConfigured ? "payu" : null;
  if (preferred === "razorpay") return razorpayConfigured ? "razorpay" : null;

  if (payuConfigured) return "payu";
  if (razorpayConfigured) return "razorpay";
  return null;
}

export function gatewayLabel(gateway: PaymentGateway): string {
  if (gateway === "payu") return "PayU";
  if (gateway === "razorpay") return "Razorpay";
  return "our payment partner";
}
