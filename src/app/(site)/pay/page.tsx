import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, MessageCircle, ReceiptText } from "lucide-react";
import { site, waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Pay for a Booking",
  description: "View and pay for your Mankulam booking securely.",
  robots: { index: false, follow: false },
};

export default async function PayIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const { ref } = await searchParams;
  if (ref && ref.trim()) {
    redirect(`/pay/${encodeURIComponent(ref.trim().toUpperCase())}`);
  }

  return (
    <section className="shell flex min-h-[60vh] max-w-lg flex-col justify-center py-16">
      <span className="eyebrow">Payments</span>
      <h1 className="mt-3 font-display text-[2.8rem] leading-none text-forest">
        Find your booking.
      </h1>
      <p className="mt-3 text-sm leading-7 text-moss">
        Enter the reference from your booking confirmation — it looks like{" "}
        <span className="font-mono font-semibold text-forest">MKL-8F2A1C</span>.
      </p>

      <form action="/pay" className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <ReceiptText className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-moss" />
          <input
            name="ref"
            required
            placeholder="MKL-XXXXXX"
            className="field pl-10 uppercase"
            autoComplete="off"
          />
        </div>
        <button type="submit" className="btn btn-primary px-6">
          Find booking <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <div className="mt-8 rounded-2xl border border-forest/10 bg-[#fffdf8] p-5 text-sm leading-7 text-moss">
        <p>
          Can&apos;t find your reference? Message us on WhatsApp with your name and
          travel date and we&apos;ll send it over.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href={waLink()} target="_blank" rel="noreferrer" className="btn btn-primary px-5 py-2.5 text-xs">
            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp us
          </a>
          <Link href="/experiences" className="btn btn-outline px-5 py-2.5 text-xs">
            Browse experiences
          </Link>
        </div>
      </div>
      <p className="mt-4 text-center text-[10px] text-moss">
        Need help? Call {site.phoneDisplay}, daily 6am–8pm.
      </p>
    </section>
  );
}
