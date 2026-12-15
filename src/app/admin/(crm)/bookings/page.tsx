import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { ArrowRight, CalendarDays, Plus, Search, SlidersHorizontal } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatDateLong, timeAgo } from "@/lib/dates";
import { formatINR } from "@/lib/money";
import {
  EmptyState,
  PageHeader,
  Pager,
  StatusPill,
} from "@/components/admin/ui";

export const metadata: Metadata = { title: "Bookings" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; payment?: string; page?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q || "").trim();
  const status = ["pending", "confirmed", "completed", "cancelled"].includes(params.status || "")
    ? params.status!
    : "";
  const payment = ["unpaid", "advance_paid", "paid", "refunded"].includes(params.payment || "")
    ? params.payment!
    : "";
  const page = Math.max(1, Number(params.page) || 1);

  const where: Prisma.BookingWhereInput = {
    ...(status ? { status } : {}),
    ...(payment ? { paymentStatus: payment } : {}),
    ...(q
      ? {
          OR: [
            { ref: { contains: q } },
            { name: { contains: q } },
            { phone: { contains: q } },
            { email: { contains: q } },
          ],
        }
      : {}),
  };

  const [total, bookings] = await Promise.all([
    prisma.booking.count({ where }),
    prisma.booking.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { package: true },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hasFilters = Boolean(q || status || payment);

  return (
    <>
      <PageHeader
        eyebrow="Bookings"
        title="Every trip, in one place."
        description="Website, WhatsApp and Instagram requests all land here. Confirm, edit or record a payment."
        actions={
          <Link href="/book" target="_blank" className="btn btn-primary px-4 py-2.5 text-xs">
            <Plus className="h-3.5 w-3.5" /> New booking
          </Link>
        }
      />

      <form
        action="/admin/bookings"
        className="mt-5 flex flex-col gap-2 rounded-2xl border border-forest/10 bg-[#fffdf8]/80 p-3 sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-moss" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search reference, name, phone or email"
            className="field pl-9 text-xs"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <select name="status" defaultValue={status} className="field text-xs sm:w-36">
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select name="payment" defaultValue={payment} className="field text-xs sm:w-36">
            <option value="">All payments</option>
            <option value="unpaid">Unpaid</option>
            <option value="advance_paid">Advance paid</option>
            <option value="paid">Paid</option>
            <option value="refunded">Refunded</option>
          </select>
          <button type="submit" className="btn btn-primary px-4 py-2.5 text-xs">
            <SlidersHorizontal className="h-3.5 w-3.5" /> Filter
          </button>
          {hasFilters && (
            <Link
              href="/admin/bookings"
              className="btn btn-outline px-4 py-2.5 text-xs"
            >
              Clear
            </Link>
          )}
        </div>
      </form>

      <p className="mt-4 text-[11px] text-moss">
        {total} {total === 1 ? "booking" : "bookings"}
        {hasFilters ? " matching your filters" : ""}
      </p>

      {bookings.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={CalendarDays}
            title={hasFilters ? "No bookings match" : "No bookings yet"}
            body={
              hasFilters
                ? "Try a different search or clear the filters."
                : "Online bookings, bot reservations and manual entries will appear here."
            }
            action={
              hasFilters ? (
                <Link href="/admin/bookings" className="btn btn-outline px-4 py-2 text-xs">
                  Clear filters
                </Link>
              ) : (
                <Link href="/book" target="_blank" className="btn btn-primary px-4 py-2 text-xs">
                  Open booking page
                </Link>
              )
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-4 hidden overflow-hidden rounded-2xl border border-forest/10 bg-[#fffdf8]/80 md:block">
            <table className="w-full text-left text-[0.78rem]">
              <thead className="border-b border-forest/10 bg-cream-deep/40 text-[9px] uppercase tracking-[0.12em] text-moss">
                <tr>
                  <th className="px-4 py-3 font-bold">Reference</th>
                  <th className="px-4 py-3 font-bold">Guest</th>
                  <th className="px-4 py-3 font-bold">Trip</th>
                  <th className="px-4 py-3 font-bold">Guests</th>
                  <th className="px-4 py-3 font-bold">Total</th>
                  <th className="px-4 py-3 font-bold">Payment</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/10">
                {bookings.map((booking) => (
                  <tr key={booking.id} className="transition hover:bg-cream/50">
                    <td className="px-4 py-3.5 align-top">
                      <Link
                        href={`/admin/bookings/${booking.id}`}
                        className="font-mono text-[10px] font-semibold text-clay hover:text-forest"
                      >
                        {booking.ref}
                      </Link>
                      <p className="mt-1 text-[9px] uppercase tracking-[0.08em] text-moss/60">
                        {booking.source} · {timeAgo(booking.createdAt)}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <p className="font-semibold text-forest">{booking.name}</p>
                      <p className="text-[10px] text-moss">{booking.phone}</p>
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <p className="max-w-[13rem] truncate text-forest">
                        {booking.package?.title || "Custom trip"}
                      </p>
                      <p className="text-[10px] text-moss">{formatDateLong(booking.travelDate)}</p>
                    </td>
                    <td className="px-4 py-3.5 align-top text-forest">
                      {booking.adults + booking.children}
                      {booking.jeeps > 1 ? (
                        <span className="block text-[9px] text-moss">{booking.jeeps} jeeps</span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3.5 align-top font-semibold text-forest">
                      {formatINR(booking.amount)}
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <StatusPill value={booking.paymentStatus} kind="payment" />
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <StatusPill value={booking.status} />
                    </td>
                    <td className="px-4 py-3.5 align-top text-right">
                      <Link
                        href={`/admin/bookings/${booking.id}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-forest/15 text-forest transition hover:bg-forest hover:text-cream"
                        aria-label={`Open ${booking.ref}`}
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 grid gap-3 md:hidden">
            {bookings.map((booking) => (
              <Link
                key={booking.id}
                href={`/admin/bookings/${booking.id}`}
                className="rounded-2xl border border-forest/10 bg-[#fffdf8]/80 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-[10px] font-semibold text-clay">
                      {booking.ref}
                    </span>
                    <p className="mt-1 text-[0.85rem] font-semibold text-forest">{booking.name}</p>
                    <p className="text-[10px] text-moss">{booking.phone}</p>
                  </div>
                  <StatusPill value={booking.status} />
                </div>
                <p className="mt-3 truncate text-[0.78rem] text-forest">
                  {booking.package?.title || "Custom trip"}
                </p>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[10px] text-moss">
                  <span>{formatDateLong(booking.travelDate)}</span>
                  <span className="font-semibold text-forest">{formatINR(booking.amount)}</span>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-forest/10 pt-2.5">
                  <StatusPill value={booking.paymentStatus} kind="payment" />
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-forest">
                    Open <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <Pager
            page={page}
            totalPages={totalPages}
            basePath="/admin/bookings"
            searchParams={{ q, status, payment }}
          />
        </>
      )}
    </>
  );
}
