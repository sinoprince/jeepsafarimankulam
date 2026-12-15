import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/admin/ui";
import { GuideForm } from "@/components/admin/GuideForm";

export const metadata: Metadata = { title: "Add a guide" };
export const dynamic = "force-dynamic";

export default function NewGuidePage() {
  return (
    <>
      <Link
        href="/admin/guides"
        className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-moss transition hover:text-forest"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All guides
      </Link>

      <div className="mt-4">
        <PageHeader
          eyebrow="New guide"
          title="Introduce a guide."
          description="A short, honest bio works better than a list of certifications. You can add both."
        />
      </div>

      <div className="mt-4 max-w-4xl">
        <GuideForm />
      </div>
    </>
  );
}
