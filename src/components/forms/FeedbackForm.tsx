"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send, Star } from "lucide-react";

type Option = { slug: string; title: string };

export function FeedbackForm({
  packages,
  initialPackage,
}: {
  packages: Option[];
  initialPackage?: string;
}) {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [rating, setRating] = useState(5);
  const [packageSlug, setPackageSlug] = useState(initialPackage || "");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, location, rating, packageSlug, message, company }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not save your feedback. Please try again.");
        return;
      }
      setSent(true);
      setMessage("");
    } catch {
      setError("Could not reach us right now. Please try again or message us on WhatsApp.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-[1.6rem] border border-forest/10 bg-[#fffdf8] p-7 text-center">
        <CheckCircle2 className="mx-auto h-9 w-9 text-forest" />
        <h3 className="mt-4 font-display text-2xl text-forest">Thank you for sharing.</h3>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-moss">
          We&apos;ve saved your feedback with our team. Once we&apos;ve checked it, it will appear
          here for other travellers.
        </p>
        <button type="button" onClick={() => setSent(false)} className="btn btn-outline mt-5">
          Write another
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-[1.6rem] border border-forest/10 bg-[#fffdf8] p-6 sm:p-7"
    >
      <h3 className="font-display text-2xl text-forest">Share your experience</h3>
      <p className="mt-1.5 text-[11px] leading-5 text-moss">
        Tell us about your trip. We review every note before publishing it.
      </p>

      <div className="mt-5 space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="fb-name" className="field-label">
              Your name *
            </label>
            <input
              id="fb-name"
              className="field mt-1.5"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aparna"
              required
              minLength={2}
              maxLength={80}
            />
          </div>
          <div>
            <label htmlFor="fb-location" className="field-label">
              Where are you from?
            </label>
            <input
              id="fb-location"
              className="field mt-1.5"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Bengaluru"
              maxLength={80}
            />
          </div>
        </div>

        <fieldset>
          <legend className="field-label">Your rating *</legend>
          <div className="mt-1.5 flex gap-1">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                aria-label={`${value} star${value === 1 ? "" : "s"}`}
                aria-pressed={rating === value}
                className={`grid h-9 w-9 place-items-center rounded-lg transition ${
                  value <= rating ? "text-gold" : "text-forest/20"
                }`}
              >
                <Star className={`h-5 w-5 ${value <= rating ? "fill-current" : ""}`} />
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="fb-package" className="field-label">
            Which trip was it?
          </label>
          <select
            id="fb-package"
            className="field mt-1.5"
            value={packageSlug}
            onChange={(e) => setPackageSlug(e.target.value)}
          >
            <option value="">A custom / general trip</option>
            {packages.map((pkg) => (
              <option key={pkg.slug} value={pkg.slug}>
                {pkg.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="fb-message" className="field-label">
            Your feedback *
          </label>
          <textarea
            id="fb-message"
            className="field mt-1.5 min-h-32 resize-none"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="What did you enjoy? Anything we can improve?"
            required
            minLength={20}
            maxLength={1000}
          />
        </div>

        <div className="absolute -left-[9999px]" aria-hidden="true">
          <label htmlFor="fb-company">Company</label>
          <input
            id="fb-company"
            tabIndex={-1}
            autoComplete="off"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </div>

        {error && <p className="rounded-xl bg-clay/10 px-3 py-2.5 text-[11px] text-clay">{error}</p>}

        <button type="submit" disabled={busy} className="btn btn-primary w-full">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          {busy ? "Sending…" : "Send feedback"}
        </button>
        <p className="text-[10px] leading-5 text-moss">
          We only publish approved feedback. Your name and town are shown; no phone number or
          email is needed.
        </p>
      </div>
    </form>
  );
}
