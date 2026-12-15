import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Mail,
  MessageCircle,
  Phone,
  ReceiptText,
  Trash2,
  User,
  Users,
  Wallet,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { formatDateLong, formatDateTime } from "@/lib/dates";
import { formatINR } from "@/lib/money";
import { customerWhatsApp } from "@/lib/contact";
import { PageHeader, SectionCard, StatusPill } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { LeadForm } from "@/components/admin/LeadForm";
import { deleteLead, setLeadStage } from "../actions";

export const metadata: Metadata = { title: "Lead detail" };
export const dynamic = "force-dynamic";

const stageOptions = ["new", "contacted", "quoted", "won", "lost"] as const;

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lead = await prisma.lead.findUnique({ where: { id } });
  if (!lead) notFound();

  const customerWa = lead.phone
    ? customerWhatsApp(
        lead.phone,
        `Namaskaram ${lead.name || "there"}! This is Mankulam Jeep Safari & Tours. You enquired about ${
          lead.interest || "a Munnar trip"
        } — may I help with dates and availability?`
      )
    : null;

  return (
    <>
      <Link
        href="/admin/leads"
        className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-moss transition hover:text-forest"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All leads
      </Link>

      <div className="mt-4">
        <PageHeader
          eyebrow={`${lead.channel} enquiry · ${formatDateLong(lead.travelDate)}`}
          title={lead.name || "Unknown guest"}
          description={lead.interest || "A custom Munnar trip enquiry"}
          actions={
            <>
              {lead.phone && (
                <a
                  href={`tel:${lead.phone}`}
                  className="btn btn-outline px-4 py-2.5 text-xs"
                >
                  <Phone className="h-3.5 w-3.5" /> Call
                </a>
              )}
              {customerWa && (
                <a
                  href={customerWa}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary px-4 py-2.5 text-xs"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> WhatsApp guest
                </a>
              )}
            </>
          }
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { icon: ReceiptText, label: "Stage", value: lead.stage },
          {
            icon: Wallet,
            label: "Estimated value",
            value: lead.value ? formatINR(lead.value) : "Not set",
          },
          {
            icon: CalendarDays,
            label: "Travel date",
            value: lead.travelDate ? formatDateLong(lead.travelDate) : "Flexible",
          },
          {
            icon: Users,
            label: "Guests",
            value: lead.pax ? `${lead.pax} guests` : "Not set",
          },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-forest/10 bg-[#fffdf8]/80 p-4">
            <item.icon className="h-4 w-4 text-clay" />
            <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.14em] text-moss">
              {item.label}
            </p>
            <p className="mt-1 text-[0.82rem] font-semibold capitalize leading-5 text-forest">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
        <SectionCard title="Lead record">
          <LeadForm
            mode="edit"
            lead={{
              id: lead.id,
              name: lead.name,
              phone: lead.phone,
              email: lead.email,
              channel: lead.channel,
              interest: lead.interest,
              stage: lead.stage,
              pax: lead.pax,
              travelDate: lead.travelDate,
              budget: lead.budget,
              value: lead.value,
              notes: lead.notes,
            }}
          />
        </SectionCard>

        <aside className="space-y-4">
          <SectionCard title="Quick stage">
            <div className="grid grid-cols-2 gap-2 p-4">
              {stageOptions
                .filter((stage) => stage !== lead.stage)
                .map((stage) => (
                  <form key={stage} action={setLeadStage}>
                    <input type="hidden" name="id" value={lead.id} />
                    <input type="hidden" name="stage" value={stage} />
                    <SubmitButton
                      className="btn btn-outline w-full py-2 text-[10px] capitalize"
                      pendingLabel="Updating…"
                    >
                      Mark {stage}
                    </SubmitButton>
                  </form>
                ))}
              <div className="col-span-2 mt-1 flex items-center justify-between rounded-xl bg-cream-deep/50 px-3 py-2">
                <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-moss">
                  Current stage
                </span>
                <StatusPill value={lead.stage} kind="lead" />
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Contact">
            <div className="space-y-3 p-5 text-[0.8rem]">
              {lead.phone ? (
                <a
                  href={`tel:${lead.phone}`}
                  className="flex items-center gap-2.5 text-forest transition hover:text-clay"
                >
                  <Phone className="h-3.5 w-3.5 text-clay" /> {lead.phone}
                </a>
              ) : (
                <p className="flex items-center gap-2.5 text-moss">
                  <Phone className="h-3.5 w-3.5 text-clay" /> No phone number
                </p>
              )}
              {lead.email && (
                <a
                  href={`mailto:${lead.email}`}
                  className="flex items-center gap-2.5 break-all text-forest transition hover:text-clay"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-clay" /> {lead.email}
                </a>
              )}
              <p className="flex items-center gap-2.5 capitalize text-moss">
                <MessageCircle className="h-3.5 w-3.5 text-clay" /> via {lead.channel}
              </p>
              {customerWa && (
                <a
                  href={customerWa}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary mt-2 w-full py-2.5 text-[11px]"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> Reply on WhatsApp
                </a>
              )}
            </div>
          </SectionCard>

          <SectionCard title="Record">
            <div className="space-y-3 p-5 text-[11px] leading-5 text-moss">
              <p className="flex items-start gap-2">
                <User className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay" />
                Added {formatDateTime(lead.createdAt)}
              </p>
              <p className="flex items-start gap-2">
                <CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay" />
                Last updated {formatDateTime(lead.updatedAt)}
              </p>
              {lead.budget ? (
                <p className="flex items-start gap-2">
                  <Wallet className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay" />
                  Budget {formatINR(lead.budget)}
                </p>
              ) : null}
            </div>
          </SectionCard>

          <SectionCard title="Remove">
            <form action={deleteLead} className="p-4">
              <input type="hidden" name="id" value={lead.id} />
              <SubmitButton
                className="btn btn-outline w-full py-2.5 text-[11px] text-clay"
                pendingLabel="Removing…"
                confirm="Delete this lead permanently? This cannot be undone."
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete lead
              </SubmitButton>
              <p className="mt-2 text-[9px] leading-4 text-moss/70">
                Only use this for spam or duplicates. Bookings keep their own record.
              </p>
            </form>
          </SectionCard>
        </aside>
      </div>
    </>
  );
}
