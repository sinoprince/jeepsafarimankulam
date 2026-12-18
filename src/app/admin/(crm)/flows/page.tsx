import { CheckCircle2 } from "lucide-react";
import { getBotFlow, type BotFlow } from "@/lib/flows";
import { PageHeader, SectionCard } from "@/components/admin/ui";
import { saveFlow } from "./actions";

export const dynamic = "force-dynamic";

const fields: Array<{ key: keyof BotFlow; label: string; hint: string; rows?: number }> = [
  { key: "greeting", label: "Welcome / menu", hint: "Shown when a guest says hi, sends MENU, or types something unknown.", rows: 10 },
  { key: "bookingIntro", label: "Booking intro", hint: "Shown when a guest starts a booking." },
  { key: "datePrompt", label: "Ask for travel date", hint: "Used after a trip is chosen." },
  { key: "paxPrompt", label: "Ask for guest count", hint: "Used after the travel date." },
  { key: "namePrompt", label: "Ask for name", hint: "Used after the guest count." },
  { key: "phonePrompt", label: "Ask for phone", hint: "Used when the number is not available from WhatsApp." },
  { key: "humanReply", label: "Human handoff reply", hint: "Sent when a guest asks to speak to a person." },
  { key: "fallback", label: "Fallback line", hint: "First line of the reply when nothing matches." },
];

export default async function AdminFlowsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;
  const flow = await getBotFlow();

  return (
    <>
      <PageHeader
        eyebrow="CRM · Automation"
        title="Conversation flows"
        description="Edit the questions and replies the WhatsApp bot uses. Changes apply to new conversations immediately."
      />

      {saved && (
        <div className="mt-5 flex items-center gap-2 rounded-xl bg-sage/20 px-4 py-3 text-xs font-semibold text-forest">
          <CheckCircle2 className="h-4 w-4" /> Flow saved.
        </div>
      )}

      <form action={saveFlow} className="mt-6 space-y-4">
        <SectionCard title="WhatsApp bot messages">
          <div className="space-y-5 p-5">
            {fields.map((field) => (
              <div key={field.key}>
                <label htmlFor={`flow-${field.key}`} className="field-label">
                  {field.label}
                </label>
                <p className="mt-1 text-[11px] leading-5 text-moss">{field.hint}</p>
                <textarea
                  id={`flow-${field.key}`}
                  name={field.key}
                  rows={field.rows || 3}
                  defaultValue={flow[field.key]}
                  className="field mt-2 resize-y"
                />
              </div>
            ))}
          </div>
        </SectionCard>
        <button type="submit" className="btn btn-primary px-5 py-3 text-xs">
          Save flow
        </button>
      </form>
    </>
  );
}
