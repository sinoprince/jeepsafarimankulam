"use client";

import { useState } from "react";
import { Loader2, MessageCircle, Send } from "lucide-react";
import { waLink } from "@/lib/site";

export function ContactForm({
  packages = [],
}: {
  packages?: { slug: string; title: string }[];
}) {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = new FormData(event.currentTarget);
    const payload = {
      name: String(form.get("name") || ""),
      phone: String(form.get("phone") || ""),
      email: String(form.get("email") || ""),
      interest: String(form.get("interest") || ""),
      pax: Number(form.get("pax") || 0) || undefined,
      travelDate: String(form.get("travelDate") || ""),
      notes: String(form.get("notes") || ""),
    };
    setBusy(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send your message. Please try WhatsApp.");
        return;
      }
      setSent(true);
    } catch {
      setError("Something went wrong. Please try WhatsApp or call us.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-[1.5rem] border border-forest/10 bg-[#fffdf8] p-7">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-forest text-cream">
          <Send className="h-5 w-5" />
        </span>
        <h3 className="mt-4 font-display text-3xl text-forest">Message received.</h3>
        <p className="mt-2 text-sm leading-7 text-moss">
          Thank you — a real person from our Munnar team will reply on WhatsApp or email
          shortly, usually within a couple of hours.
        </p>
        <a
          href={waLink("Hi Mankulam! I just sent an enquiry through your website.")}
          target="_blank"
          rel="noreferrer"
          className="btn btn-primary mt-5"
        >
          <MessageCircle className="h-4 w-4" /> Chat now instead
        </a>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-[1.5rem] border border-forest/10 bg-[#fffdf8] p-5 sm:p-7"
    >
      <h2 className="font-display text-3xl text-forest">Tell us about your trip.</h2>
      <p className="mt-1.5 text-xs leading-6 text-moss">
        Dates, group size, or just a rough idea — we&apos;ll reply with honest suggestions.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className="field-label">
            Name
          </label>
          <input id="cf-name" name="name" required className="field" placeholder="Your name" />
        </div>
        <div>
          <label htmlFor="cf-phone" className="field-label">
            WhatsApp
          </label>
          <input
            id="cf-phone"
            name="phone"
            required
            className="field"
            placeholder="10-digit mobile"
            inputMode="tel"
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="cf-email" className="field-label">
            Email (optional)
          </label>
          <input
            id="cf-email"
            name="email"
            type="email"
            className="field"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label htmlFor="cf-interest" className="field-label">
            Interested in
          </label>
          <select id="cf-interest" name="interest" className="field" defaultValue="">
            <option value="">A custom trip</option>
            {packages.map((p) => (
              <option key={p.slug} value={p.title}>
                {p.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="cf-date" className="field-label">
            Travel date
          </label>
          <input id="cf-date" name="travelDate" type="date" className="field" />
        </div>
        <div>
          <label htmlFor="cf-pax" className="field-label">
            Guests
          </label>
          <input
            id="cf-pax"
            name="pax"
            type="number"
            min={1}
            max={50}
            className="field"
            placeholder="2"
          />
        </div>
        <div>
          <label htmlFor="cf-notes" className="field-label">
            Anything else?
          </label>
          <input
            id="cf-notes"
            name="notes"
            className="field"
            placeholder="Kids, celebrations, questions…"
          />
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-xl bg-clay/10 px-3 py-2.5 text-[11px] text-clay">{error}</p>
      )}

      <button type="submit" disabled={busy} className="btn btn-primary mt-5 w-full py-3.5">
        {busy ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Sending…
          </>
        ) : (
          <>
            Send enquiry <Send className="h-4 w-4" />
          </>
        )}
      </button>
      <p className="mt-3 text-center text-[10px] leading-4 text-moss">
        By sending this you agree to be contacted about your trip. No spam, ever.
      </p>
    </form>
  );
}
