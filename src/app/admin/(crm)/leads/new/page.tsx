import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader, SectionCard } from "@/components/admin/ui";
import { LeadForm } from "@/components/admin/LeadForm";

export const metadata: Metadata = { title: "Add a lead" };
export const dynamic = "force-dynamic";

export default function NewLeadPage() {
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
          eyebrow="Manual entry"
          title="Add a lead."
          description="For phone calls, walk-ins or someone who messaged your personal number. Capture just enough to follow up."
        />
      </div>

      <div className="mt-4 max-w-4xl">
        <SectionCard title="Enquiry details">
          <LeadForm mode="create" />
        </SectionCard>
      </div>
    </>
  );
}
