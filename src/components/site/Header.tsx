"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Phone, X } from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { navLinks, site, waLink } from "@/lib/site";

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (open) document.body.setAttribute("data-menu-open", "true");
    else document.body.removeAttribute("data-menu-open");
    return () => {
      document.body.style.overflow = "";
      document.body.removeAttribute("data-menu-open");
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-forest/10 bg-cream/90 backdrop-blur-md">
      <div className="shell flex h-[4.5rem] items-center justify-between gap-6">
        <Logo />

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
          {navLinks.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative text-[0.82rem] font-semibold transition-colors hover:text-clay ${
                  active ? "text-clay" : "text-forest/75"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <a
            href={`tel:${site.phone}`}
            className="inline-flex items-center gap-2 text-[0.8rem] font-semibold text-forest/75 transition-colors hover:text-clay"
          >
            <Phone className="h-3.5 w-3.5" />
            {site.phoneDisplay}
          </a>
          <Link href="/book" className="btn btn-primary px-5 py-2.5 text-[0.8rem]">
            Plan your trip
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-forest/15 text-forest lg:hidden"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="mobile-menu fixed inset-x-0 top-[4.5rem] z-40 overflow-y-auto border-t border-forest/10 bg-cream pt-6 lg:hidden">
          <nav className="flex flex-col" aria-label="Mobile navigation">
            {navLinks.map((link, i) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center justify-between border-b border-forest/10 py-4 font-display text-2xl text-forest"
              >
                {link.label}
                <span className="text-[10px] font-sans font-bold tracking-widest text-moss">
                  0{i + 1}
                </span>
              </Link>
            ))}
          </nav>
          <div className="mt-8 grid gap-3">
            <Link href="/book" className="btn btn-primary w-full py-3.5">
              Plan your trip
            </Link>
            <a href={waLink()} className="btn btn-outline w-full py-3.5">
              WhatsApp {site.phoneDisplay}
            </a>
          </div>
          <p className="mt-6 text-xs leading-6 text-moss">
            {site.address}
            <br />
            Open daily · 6:00 am – 8:00 pm
          </p>
        </div>
      )}
    </header>
  );
}
