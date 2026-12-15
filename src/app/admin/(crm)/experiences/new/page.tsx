import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/admin/ui";
import { ExperienceForm } from "@/components/admin/ExperienceForm";

export const metadata: Metadata = { title: "New experience" };
export const dynamic = "force-dynamic";

export default function NewExperiencePage() {
  return (
    <>
      <Link
        href="/admin/experiences"
        className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-moss transition hover:text-forest"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All experiences
      </Link>

      <div className="mt-4">
        <PageHeader
          eyebrow="New experience"
          title="Add a route to the collection."
          description="Write it the way you'd describe it to a guest. You can always refine prices and photos later."
        />
      </div>

      <div className="mt-4 max-w-5xl">
        <ExperienceForm />
      </div>
    </>
  );
}
