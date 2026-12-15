import crypto from "crypto";
import { site } from "@/lib/site";

const TEST_URL = "https://test.payu.in/_payment";
const LIVE_URL = "https://secure.payu.in/_payment";

export const payuConfigured = Boolean(
  process.env.PAYU_KEY && process.env.PAYU_SALT
);

export type PayuMode = "test" | "live";

export function payuMode(): PayuMode {
  const mode = (process.env.PAYU_ENV || "test").trim().toLowerCase();
  return mode === "live" || mode === "production" ? "live" : "test";
}

export function payuActionUrl(): string {
  return payuMode() === "live" ? LIVE_URL : TEST_URL;
}

function clean(value: string | null | undefined, max = 255): string {
  return (value || "").replace(/\|/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

function sha512(value: string): string {
  return crypto.createHash("sha512").update(value, "utf8").digest("hex");
}

function safeEqualHex(left: string, right: string): boolean {
  const a = Buffer.from(left.toLowerCase(), "utf8");
  const b = Buffer.from(right.toLowerCase(), "utf8");
  if (a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

/**
 * PayU expects a unique, alphanumeric transaction id per attempt.
 * Keep it comfortably under the 25-character limit.
 */
export function newPayuTxnId(): string {
  return `MKP${Date.now().toString(36).toUpperCase()}${crypto
    .randomBytes(4)
    .toString("hex")
    .toUpperCase()}`;
}

export type PayuBooking = {
  id: string;
  ref: string;
  name: string;
  phone: string;
  email: string | null;
  amountDue: number;
};

export type PayuCheckout = {
  action: string;
  fields: Record<string, string>;
};

/**
 * Build the hosted-checkout form fields, including the forward SHA-512 hash.
 * The salt never leaves the server.
 */
export function buildPayuRequest(input: {
  booking: PayuBooking;
  txnid: string;
  baseUrl: string;
}): PayuCheckout {
  const key = process.env.PAYU_KEY;
  const salt = process.env.PAYU_SALT;
  if (!key || !salt) throw new Error("PayU is not configured");

  const base = input.baseUrl.replace(/\/+$/, "");
  const callback = `${base}/api/payments/payu/callback`;
  const amount = input.booking.amountDue.toFixed(2);
  const productinfo = clean(`Mankulam booking ${input.booking.ref}`, 100);
  const firstname = clean(input.booking.name.split(/\s+/)[0], 60) || "Guest";
  const email =
    clean(input.booking.email, 100) ||
    clean(process.env.PAYU_FALLBACK_EMAIL, 100) ||
    site.email;
  const phone = input.booking.phone.replace(/\D/g, "").slice(-10);
  const udf1 = clean(input.booking.ref, 60);
  const udf2 = clean(input.booking.id, 60);
  const udf3 = "website";

  const hash = sha512(
    [
      key,
      input.txnid,
      amount,
      productinfo,
      firstname,
      email,
      udf1,
      udf2,
      udf3,
      "", // udf4
      "", // udf5
      "", // udf6
      "", // udf7
      "", // udf8
      "", // udf9
      "", // udf10
      salt,
    ].join("|")
  );

  return {
    action: payuActionUrl(),
    fields: {
      key,
      txnid: input.txnid,
      amount,
      productinfo,
      firstname,
      email,
      phone,
      surl: callback,
      furl: callback,
      udf1,
      udf2,
      udf3,
      service_provider: "payu_paisa",
      hash,
    },
  };
}

/**
 * Verify PayU's reverse hash on the browser return / callback.
 *
 * Reverse sequence:
 * sha512(SALT|status||||||udf5|udf4|udf3|udf2|udf1|email|firstname|productinfo|amount|txnid|key)
 *
 * If PayU adds convenience charges it prepends the `additionalCharges` value
 * to the hash; support both forms.
 */
export function verifyPayuResponse(
  params: Record<string, string>
): boolean {
  const salt = process.env.PAYU_SALT;
  const key = process.env.PAYU_KEY;
  if (!salt || !key) return false;
  if (params.key !== key) return false;
  if (!params.hash || !params.status || !params.txnid) return false;

  const base = [
    salt,
    params.status,
    "", // udf10
    "", // udf9
    "", // udf8
    "", // udf7
    "", // udf6
    params.udf5 || "",
    params.udf4 || "",
    params.udf3 || "",
    params.udf2 || "",
    params.udf1 || "",
    params.email || "",
    params.firstname || "",
    params.productinfo || "",
    params.amount || "",
    params.txnid,
    key,
  ].join("|");

  const expected = sha512(
    params.additionalCharges ? `${params.additionalCharges}|${base}` : base
  );
  return safeEqualHex(expected, params.hash);
}

/**
 * Public origin PayU should return the guest to. Prefer a real APP_URL,
 * otherwise use the forwarded host (cloud tunnel / reverse proxy).
 */
export function publicBaseUrl(req: Request): string {
  const configured = (process.env.APP_URL || "").trim().replace(/\/+$/, "");
  if (
    configured &&
    !/^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(configured)
  ) {
    return configured;
  }

  const forwardedHost = req.headers.get("x-forwarded-host");
  const host = forwardedHost || req.headers.get("host");
  const proto =
    req.headers.get("x-forwarded-proto") ||
    (host && /^(localhost|127\.0\.0\.1)(:|\/|$)/i.test(host) ? "http" : "https");

  if (host) return `${proto}://${host}`;

  const url = new URL(req.url);
  return `${url.protocol}//${url.host}`;
}
