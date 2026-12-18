"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { addDaysISO, todayISO } from "@/lib/dates";
import { amountDueFor, computeAmount, formatINR } from "@/lib/money";
import { site, waLink } from "@/lib/site";
import {
  loadRazorpay,
  type RazorpayCheckoutResponse,
} from "@/components/forms/razorpay-client";
import { startPayuCheckout } from "@/components/forms/payu-client";

export type BookingPackageOption = {
  slug: string;
  title: string;
  category: string;
  pricePerPerson: number | null;
  pricePerJeep: number | null;
  maxGuests: number;
  duration: string;
};

export type BookingGuideOption = {
  id: string;
  name: string;
  ratePerDay: number;
  languages: string;
};

type Result = {
  ref: string;
  amount: number;
  amountDue: number;
  paid: boolean;
  paymentConfigured: boolean;
  pending: boolean;
};

type PayOption = "advance" | "full" | "onsite";

function cleanPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export function BookingForm({
  packages,
  guides = [],
  initialPackage,
  advancePercent = site.advancePercent,
}: {
  packages: BookingPackageOption[];
  guides?: BookingGuideOption[];
  initialPackage?: string;
  advancePercent?: number;
}) {
  const [packageSlug, setPackageSlug] = useState(
    initialPackage && packages.some((p) => p.slug === initialPackage)
      ? initialPackage
      : packages[0]?.slug || ""
  );
  const [needGuide, setNeedGuide] = useState(false);
  const [guideLanguage, setGuideLanguage] = useState("English");
  const [travelDate, setTravelDate] = useState(addDaysISO(7));
  const [slot, setSlot] = useState("Flexible");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [jeeps, setJeeps] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [pickup, setPickup] = useState("");
  const [notes, setNotes] = useState("");
  const [payOption, setPayOption] = useState<PayOption>("advance");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  const pkg = packages.find((p) => p.slug === packageSlug);
  // Guests choose a language, not a person. We assign a guide who speaks it.
  const guide = needGuide
    ? guides.find((g) => g.languages.toLowerCase().includes(guideLanguage.toLowerCase())) ||
      guides[0]
    : undefined;

  const total = useMemo(() => {
    if (!pkg) return 0;
    return computeAmount(pkg, {
      adults,
      children,
      jeeps,
      guideRate: guide?.ratePerDay ?? null,
    });
  }, [pkg, adults, children, jeeps, guide]);

  const due = amountDueFor(total, payOption, advancePercent);
  const balance = Math.max(0, total - due);

  function choosePackage(slug: string) {
    setPackageSlug(slug);
    const next = packages.find((p) => p.slug === slug);
    if (next?.pricePerJeep) {
      setJeeps(Math.max(1, Math.ceil((adults + children) / Math.max(1, next.maxGuests))));
    }
  }

  function updateGuests(nextAdults: number, nextChildren: number) {
    setAdults(nextAdults);
    setChildren(nextChildren);
    if (pkg?.pricePerJeep && pkg.maxGuests > 0) {
      setJeeps(Math.max(1, Math.ceil((nextAdults + nextChildren) / pkg.maxGuests)));
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!pkg) {
      setError("Please choose an experience.");
      return;
    }
    if (name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone(phone))) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!travelDate) {
      setError("Please choose a travel date.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageSlug,
          guideId: guide?.id || "",
          name,
          phone,
          email,
          travelDate,
          slot,
          adults,
          children,
          jeeps,
          pickup,
          notes: needGuide
            ? `${notes ? `${notes} · ` : ""}Guide language: ${guideLanguage}`
            : notes,
          payOption,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create the booking. Please try again.");
        return;
      }

      if (
        data.gateway === "payu" &&
        data.paymentConfigured &&
        data.amountDue > 0
      ) {
        const started = await startPayuCheckout(data.ref);
        if (started.ok) return;
        setResult({
          ref: data.ref,
          amount: data.amount,
          amountDue: data.amountDue,
          paid: false,
          paymentConfigured: true,
          pending: true,
        });
        setError(started.error);
        return;
      }

      if (data.order && data.razorpayKey) {
        const loaded = await loadRazorpay();
        if (!loaded) {
          setResult({
            ref: data.ref,
            amount: data.amount,
            amountDue: data.amountDue,
            paid: false,
            paymentConfigured: true,
            pending: true,
          });
          return;
        }
        let handled = false;
        const rzp = new window.Razorpay!({
          key: data.razorpayKey,
          amount: data.order.amount,
          currency: data.order.currency || "INR",
          name: site.fullName,
          description: `${pkg.title} · ${travelDate}`,
          order_id: data.order.id,
          prefill: {
            name,
            email: email || undefined,
            contact: phone,
          },
          notes: { booking: data.ref, package: pkg.title },
          theme: { color: "#10291f" },
          handler: async (response: RazorpayCheckoutResponse) => {
            handled = true;
            try {
              const verify = await fetch("/api/payments/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  orderId: response.razorpay_order_id,
                  paymentId: response.razorpay_payment_id,
                  signature: response.razorpay_signature,
                  ref: data.ref,
                }),
              });
              const verified = await verify.json();
              setResult({
                ref: data.ref,
                amount: data.amount,
                amountDue: data.amountDue,
                paid: Boolean(verified.ok),
                paymentConfigured: true,
                pending: !verified.ok,
              });
              if (!verify.ok) setError("Payment could not be verified. Please contact us with your booking reference.");
            } catch {
              setResult({
                ref: data.ref,
                amount: data.amount,
                amountDue: data.amountDue,
                paid: false,
                paymentConfigured: true,
                pending: true,
              });
              setError("Payment verification failed. Please contact us with your booking reference.");
            }
          },
        });
        rzp.on("payment.failed", () => {
          setError("The payment did not go through. Your booking is saved — you can try again from the payment page.");
        });
        rzp.on("close", () => {
          if (!handled) {
            setResult({
              ref: data.ref,
              amount: data.amount,
              amountDue: data.amountDue,
              paid: false,
              paymentConfigured: true,
              pending: true,
            });
          }
        });
        rzp.open();
      } else {
        setResult({
          ref: data.ref,
          amount: data.amount,
          amountDue: data.amountDue,
          paid: false,
          paymentConfigured: Boolean(data.paymentConfigured),
          pending: Boolean(data.paymentConfigured) && data.amountDue > 0,
        });
      }
    } catch {
      setError("Something went wrong. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (result) {
    return (
      <div className="rounded-[1.6rem] border border-forest/10 bg-[#fffdf8] p-6 shadow-[0_20px_50px_-40px_rgba(16,41,31,0.6)] sm:p-7">
        <span
          className={`grid h-12 w-12 place-items-center rounded-full ${
            result.paid ? "bg-forest text-cream" : "bg-gold/20 text-forest"
          }`}
        >
          <CheckCircle2 className="h-6 w-6" />
        </span>
        <h3 className="mt-5 font-display text-3xl text-forest">
          {result.paid ? "You're booked." : "Request received."}
        </h3>
        <p className="mt-2 text-sm leading-6 text-moss">
          {result.paid
            ? "Payment confirmed. We've noted your pickup details and will message you on WhatsApp shortly."
            : result.pending
              ? "Your booking is saved. Complete the advance to confirm it, or our team will send a payment link."
              : "Your request is saved. Our team will confirm the details on WhatsApp shortly."}
        </p>

        <div className="mt-5 rounded-xl bg-cream-deep/60 p-4 text-sm">
          <div className="flex items-center justify-between gap-4">
            <span className="text-moss">Booking reference</span>
            <span className="font-mono text-sm font-bold text-forest">{result.ref}</span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-4">
            <span className="text-moss">Trip total</span>
            <span className="font-semibold text-forest">{formatINR(result.amount)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-4">
            <span className="text-moss">{result.paid ? "Paid online" : "Due online"}</span>
            <span className="font-semibold text-forest">
              {result.paid ? formatINR(result.amountDue) : formatINR(result.amountDue)}
            </span>
          </div>
        </div>

        {error && (
          <p className="mt-4 rounded-xl bg-clay/10 px-3 py-2.5 text-[11px] font-medium leading-5 text-clay">
            {error}
          </p>
        )}

        <div className="mt-5 grid gap-2.5">
          {!result.paid && result.amountDue > 0 && (
            <Link href={`/pay/${result.ref}`} className="btn btn-primary w-full">
              Pay {formatINR(result.amountDue)} securely <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          <a
            href={waLink(`Hi Mankulam! I've booked ${result.ref}. Can you help with the next steps?`)}
            target="_blank"
            rel="noreferrer"
            className="btn btn-outline w-full"
          >
            <MessageCircle className="h-4 w-4" /> Message us about {result.ref}
          </a>
        </div>
        {!result.paymentConfigured && result.amountDue > 0 && (
          <p className="mt-3 text-[11px] leading-5 text-moss">
            Online payment is being set up. Our team will share UPI details on WhatsApp.
          </p>
        )}
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-[1.6rem] border border-forest/10 bg-[#fffdf8] p-5 shadow-[0_20px_50px_-40px_rgba(16,41,31,0.6)] sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-2xl text-forest">Plan this trip</h3>
        <span className="chip bg-sage/20 text-forest">
          <ShieldCheck className="h-3 w-3" /> Local team
        </span>
      </div>
      <p className="mt-1.5 text-[11px] leading-5 text-moss">
        No payment needed to enquire. Secure online payment when you&apos;re ready.
      </p>

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="bf-package" className="field-label">
            Experience
          </label>
          <select
            id="bf-package"
            value={packageSlug}
            onChange={(e) => choosePackage(e.target.value)}
            className="field"
            required
          >
            {packages.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.title} — {p.pricePerJeep ? `${formatINR(p.pricePerJeep)}/jeep` : `${formatINR(p.pricePerPerson)}/person`}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="bf-date" className="field-label">
              Travel date
            </label>
            <input
              id="bf-date"
              type="date"
              value={travelDate}
              min={todayISO()}
              onChange={(e) => setTravelDate(e.target.value)}
              className="field"
              required
            />
          </div>
          <div>
            <label htmlFor="bf-slot" className="field-label">
              Preferred start
            </label>
            <select
              id="bf-slot"
              value={slot}
              onChange={(e) => setSlot(e.target.value)}
              className="field"
            >
              <option>Flexible</option>
              <option>Sunrise (4–5 am)</option>
              <option>Morning (8 am)</option>
              <option>Afternoon (1 pm)</option>
            </select>
          </div>
        </div>

        <div className={`grid gap-3 ${pkg?.pricePerJeep ? "grid-cols-3" : "grid-cols-2"}`}>
          <div>
            <label htmlFor="bf-adults" className="field-label">
              Adults
            </label>
            <input
              id="bf-adults"
              type="number"
              min={1}
              max={30}
              value={adults}
              onChange={(e) => updateGuests(Math.max(1, Number(e.target.value)), children)}
              className="field"
              required
            />
          </div>
          <div>
            <label htmlFor="bf-children" className="field-label">
              Children
            </label>
            <input
              id="bf-children"
              type="number"
              min={0}
              max={20}
              value={children}
              onChange={(e) => updateGuests(adults, Math.max(0, Number(e.target.value)))}
              className="field"
            />
          </div>
          {pkg?.pricePerJeep && (
            <div>
              <label htmlFor="bf-jeeps" className="field-label">
                Jeeps
              </label>
              <input
                id="bf-jeeps"
                type="number"
                min={1}
                max={6}
                value={jeeps}
                onChange={(e) => setJeeps(Math.max(1, Number(e.target.value)))}
                className="field"
              />
            </div>
          )}
        </div>

        {guides.length > 0 && (
          <div className="rounded-2xl border border-forest/10 bg-cream-deep/40 p-4">
            <label className="flex items-center gap-3 text-sm font-semibold text-forest">
              <input
                type="checkbox"
                checked={needGuide}
                onChange={(e) => setNeedGuide(e.target.checked)}
                className="h-4 w-4 accent-forest"
              />
              I need a local guide
            </label>
            {needGuide && (
              <div className="mt-3">
                <label htmlFor="bf-guide-language" className="field-label">
                  Guide language
                </label>
                <select
                  id="bf-guide-language"
                  value={guideLanguage}
                  onChange={(e) => setGuideLanguage(e.target.value)}
                  className="field mt-1.5"
                >
                  {["English", "Malayalam", "Tamil", "Hindi"].map((language) => (
                    <option key={language} value={language}>
                      {language}
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-[11px] leading-5 text-moss">
                  We&apos;ll match you with a guide who speaks your language. The day rate is
                  added to your total below.
                </p>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="bf-name" className="field-label">
              Full name
            </label>
            <input
              id="bf-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="field"
              autoComplete="name"
              required
            />
          </div>
          <div>
            <label htmlFor="bf-phone" className="field-label">
              WhatsApp number
            </label>
            <input
              id="bf-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile"
              className="field"
              inputMode="tel"
              autoComplete="tel"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="bf-email" className="field-label">
            Email (optional)
          </label>
          <input
            id="bf-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="field"
            autoComplete="email"
          />
        </div>

        <div>
          <label htmlFor="bf-pickup" className="field-label">
            Pickup / stay
          </label>
          <input
            id="bf-pickup"
            value={pickup}
            onChange={(e) => setPickup(e.target.value)}
            placeholder="Hotel or homestay in Munnar"
            className="field"
          />
        </div>

        <div>
          <label htmlFor="bf-notes" className="field-label">
            Anything we should know?
          </label>
          <textarea
            id="bf-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="Kids' ages, mobility needs, celebrations…"
            className="field resize-none"
          />
        </div>

        <fieldset>
          <legend className="field-label">Payment</legend>
          <div className="space-y-2">
            {(
              [
                {
                  value: "advance" as const,
                  title: `${advancePercent}% advance`,
                  note: `${formatINR(amountDueFor(total, "advance", advancePercent))} now · balance at pickup`,
                  badge: "Recommended",
                },
                {
                  value: "full" as const,
                  title: "Pay in full",
                  note: `${formatINR(total)} now · nothing at pickup`,
                  badge: "",
                },
                {
                  value: "onsite" as const,
                  title: "Pay at pickup",
                  note: "We'll confirm your booking and collect on the day",
                  badge: "",
                },
              ] as const
            ).map((option) => {
              const active = payOption === option.value;
              return (
                <label
                  key={option.value}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                    active
                      ? "border-forest bg-forest/[0.04]"
                      : "border-forest/10 bg-white/50 hover:border-forest/25"
                  }`}
                >
                  <input
                    type="radio"
                    name="payOption"
                    value={option.value}
                    checked={active}
                    onChange={() => setPayOption(option.value)}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#10291f]"
                  />
                  <span className="flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-[0.82rem] font-semibold text-forest">{option.title}</span>
                      {option.badge && (
                        <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-forest">
                          {option.badge}
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block text-[10px] leading-4 text-moss">{option.note}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="rounded-xl bg-cream-deep/60 p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-moss">Trip total</span>
            <span className="font-display text-2xl text-forest">{formatINR(total)}</span>
          </div>
          {payOption !== "onsite" && (
            <div className="mt-1 flex items-center justify-between text-[11px] text-moss">
              <span>{payOption === "advance" ? `Pay ${advancePercent}% today` : "Pay today"}</span>
              <span className="font-semibold text-forest">{formatINR(due)}</span>
            </div>
          )}
          {payOption === "advance" && balance > 0 && (
            <div className="mt-1 flex items-center justify-between text-[11px] text-moss">
              <span>Balance at pickup</span>
              <span className="font-semibold text-forest">{formatINR(balance)}</span>
            </div>
          )}
          {guide && (
            <p className="mt-2 border-t border-forest/10 pt-2 text-[10px] text-moss">
              Includes {guide.name} · {formatINR(guide.ratePerDay)} guide fee
            </p>
          )}
        </div>

        {error && (
          <p className="rounded-xl bg-clay/10 px-3 py-2.5 text-[11px] font-medium leading-5 text-clay">
            {error}
          </p>
        )}

        <button type="submit" disabled={busy} className="btn btn-primary w-full py-4">
          {busy ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Creating booking…
            </>
          ) : payOption === "onsite" ? (
            <>
              Request booking <ArrowRight className="h-4 w-4" />
            </>
          ) : (
            <>
              <Lock className="h-3.5 w-3.5" /> Reserve &amp; pay {formatINR(due)}
            </>
          )}
        </button>

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[9px] uppercase tracking-[0.1em] text-moss">
          <span className="inline-flex items-center gap-1">
            <CreditCard className="h-3 w-3" /> UPI · Card · Netbanking
          </span>
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="h-3 w-3" /> Free cancellation 48h
          </span>
        </div>
        <p className="text-center text-[9px] leading-4 text-moss/70">
          Payments are processed securely by our payment partner. We never see your card details.
        </p>
      </div>
    </form>
  );
}
