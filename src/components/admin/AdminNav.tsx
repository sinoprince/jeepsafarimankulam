"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Compass,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessagesSquare,
  Mountain,
  Settings,
  Star,
  Smartphone,
  Users,
  Workflow,
  X,
} from "lucide-react";
import { logoutAction } from "@/app/admin/actions";

export type AdminCounts = {
  newLeads: number;
  pendingBookings: number;
  humanInbox: number;
  pendingFeedback: number;
};

const links = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, badge: null },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarDays, badge: "pendingBookings" },
  { href: "/admin/leads", label: "Leads", icon: Users, badge: "newLeads" },
  { href: "/admin/inbox", label: "Inbox", icon: MessagesSquare, badge: "humanInbox" },
  { href: "/admin/channels", label: "Channels", icon: Smartphone, badge: null },
  { href: "/admin/flows", label: "Flows", icon: Workflow, badge: null },
  { href: "/admin/feedback", label: "Feedback", icon: Star, badge: "pendingFeedback" },
  { href: "/admin/experiences", label: "Experiences", icon: Mountain, badge: null },
  { href: "/admin/guides", label: "Guides", icon: Compass, badge: null },
  { href: "/admin/settings", label: "Settings", icon: Settings, badge: null },
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({
  counts,
  onNavigate,
}: {
  counts: AdminCounts;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1" aria-label="CRM navigation">
      {links.map((link) => {
        const active = isActive(pathname, link.href);
        const count = link.badge ? counts[link.badge] : 0;
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[0.8rem] font-medium transition ${
              active
                ? "bg-cream text-forest"
                : "text-cream/65 hover:bg-cream/10 hover:text-cream"
            }`}
          >
            <link.icon className="h-4 w-4 shrink-0" strokeWidth={1.9} />
            <span className="flex-1">{link.label}</span>
            {count > 0 && (
              <span
                className={`grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[9px] font-bold ${
                  active ? "bg-forest text-cream" : "bg-gold text-forest"
                }`}
              >
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminNav({ counts }: { counts: AdminCounts }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-forest px-4 py-6 text-cream lg:flex">
        <div className="px-2">
          <Link href="/admin" className="block">
            <span className="font-display text-2xl leading-none">Mankulam</span>
            <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.24em] text-gold">
              Owner&apos;s desk
            </span>
          </Link>
        </div>
        <div className="mt-8 flex-1">
          <NavLinks counts={counts} />
        </div>
        <div className="space-y-2 border-t border-cream/10 pt-4">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[0.8rem] text-cream/60 transition hover:bg-cream/10 hover:text-cream"
          >
            <ExternalLink className="h-4 w-4" /> View website
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-[0.8rem] text-cream/60 transition hover:bg-cream/10 hover:text-cream"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-cream/10 bg-forest px-4 text-cream lg:hidden">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="font-display text-xl leading-none">Mankulam</span>
          <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-gold">CRM</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="grid h-11 w-11 place-items-center rounded-full border border-cream/20"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open && (
        <div className="fixed inset-x-0 top-14 z-40 h-[calc(100dvh-3.5rem)] overflow-y-auto bg-forest px-4 py-5 text-cream lg:hidden">
          <NavLinks counts={counts} onNavigate={() => setOpen(false)} />
          <div className="mt-6 space-y-2 border-t border-cream/10 pt-4">
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[0.8rem] text-cream/60"
            >
              <ExternalLink className="h-4 w-4" /> View website
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-[0.8rem] text-cream/60"
              >
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
