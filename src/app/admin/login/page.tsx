import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { isAdmin } from "@/lib/auth";
import { LoginForm } from "@/components/admin/LoginForm";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner sign in",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin");

  return (
    <main className="grid min-h-screen bg-cream lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-forest lg:block">
        <Image
          src="/images/kolukkumalai.jpg"
          alt="Sunrise at Kolukkumalai, Munnar"
          fill
          priority
          sizes="55vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07150f]/95 via-[#07150f]/55 to-[#07150f]/30" />
        <div className="relative flex h-full flex-col justify-between p-10 text-cream xl:p-14">
          <Link
            href="/"
            className="inline-flex w-fit items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-cream/60 transition hover:text-cream"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to the website
          </Link>
          <div className="max-w-md">
            <span className="eyebrow eyebrow-light">Owner&apos;s desk</span>
            <h1 className="mt-4 font-display text-[3.2rem] leading-[0.98]">
              The hills, at a glance.
            </h1>
            <p className="mt-5 text-sm leading-7 text-cream/60">
              Bookings, enquiries, payments and conversations — everything your team
              needs to run the day, in one quiet place.
            </p>
            <p className="mt-8 text-[10px] uppercase tracking-[0.18em] text-cream/30">
              {site.fullName} · Munnar
            </p>
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-moss transition hover:text-forest lg:hidden"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to website
          </Link>
          <p className="mt-6 font-display text-[1.6rem] leading-tight text-forest lg:mt-0">
            {site.fullName}
          </p>
          <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.24em] text-clay">
            Owner&apos;s desk
          </p>
          <h2 className="mt-7 font-display text-[2.2rem] leading-none text-forest">
            Welcome back.
          </h2>
          <p className="mt-2 text-[0.82rem] leading-6 text-moss">
            Sign in with your owner credentials to manage bookings and enquiries.
          </p>

          <LoginForm />
        </div>
      </section>
    </main>
  );
}
