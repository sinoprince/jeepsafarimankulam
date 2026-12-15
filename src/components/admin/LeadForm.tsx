"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { createLead, updateLead } from "@/app/admin/(crm)/leads/actions";

type State = { error?: string; ok?: boolean };
const initial: State = {};

export type LeadDefaults = {
  id?: string;
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  channel?: string;
  interest?: string | null;
  stage?: string;
  pax?: number | null;
  travelDate?: string | null;
  budget?: number | null;
  value?: number | null;
  notes?: string | null;
};

export function LeadForm({
  mode,
  lead,
}: {
  mode: "create" | "edit";
  lead?: LeadDefaults;
}) {
  const action = mode === "create" ? createLead : updateLead;
  const [state, formAction] = useActionState(action, initial);

  return (
    <form action={formAction} className="space-y-4 p-5">
      {mode === "edit" && lead?.id && <input type="hidden" name="id" value={lead.id} />}

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="lf-name" className="field-label">
            Name
          </label>
          <input
            id="lf-name"
            name="name"
            defaultValue={lead?.name || ""}
            className="field"
            required
          />
        </div>
        <div>
          <label htmlFor="lf-phone" className="field-label">
            Mobile
          </label>
          <input
            id="lf-phone"
            name="phone"
            defaultValue={lead?.phone || ""}
            className="field"
            inputMode="tel"
            placeholder="10-digit mobile"
          />
        </div>
        <div>
          <label htmlFor="lf-email" className="field-label">
            Email
          </label>
          <input
            id="lf-email"
            name="email"
            type="email"
            defaultValue={lead?.email || ""}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="lf-interest" className="field-label">
            Interested in
          </label>
          <input
            id="lf-interest"
            name="interest"
            defaultValue={lead?.interest || ""}
            className="field"
            placeholder="Kolukkumalai safari, honeymoon…"
          />
        </div>
        <div>
          <label htmlFor="lf-channel" className="field-label">
            Channel
          </label>
          <select
            id="lf-channel"
            name="channel"
            defaultValue={lead?.channel || "phone"}
            className="field"
          >
            <option value="phone">Phone call</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="instagram">Instagram</option>
            <option value="website">Website</option>
            <option value="walkin">Walk-in</option>
          </select>
        </div>
        <div>
          <label htmlFor="lf-stage" className="field-label">
            Stage
          </label>
          <select
            id="lf-stage"
            name="stage"
            defaultValue={lead?.stage || "new"}
            className="field"
          >
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="quoted">Quoted</option>
            <option value="won">Won</option>
            <option value="lost">Lost</option>
          </select>
        </div>
        <div>
          <label htmlFor="lf-date" className="field-label">
            Travel date
          </label>
          <input
            id="lf-date"
            name="travelDate"
            type="date"
            defaultValue={lead?.travelDate || ""}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="lf-pax" className="field-label">
            Guests
          </label>
          <input
            id="lf-pax"
            name="pax"
            type="number"
            min={1}
            max={50}
            defaultValue={lead?.pax ?? ""}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="lf-budget" className="field-label">
            Budget (₹)
          </label>
          <input
            id="lf-budget"
            name="budget"
            type="number"
            min={0}
            max={10000000}
            defaultValue={lead?.budget ?? ""}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="lf-value" className="field-label">
            Estimated value (₹)
          </label>
          <input
            id="lf-value"
            name="value"
            type="number"
            min={0}
            max={10000000}
            defaultValue={lead?.value ?? ""}
            className="field"
          />
        </div>
      </div>

      <div>
        <label htmlFor="lf-notes" className="field-label">
          Notes
        </label>
        <textarea
          id="lf-notes"
          name="notes"
          rows={5}
          defaultValue={lead?.notes || ""}
          className="field resize-y"
          placeholder="What did they ask for? What did you quote? Next follow-up…"
        />
      </div>

      {state.error && (
        <p className="rounded-xl bg-clay/10 px-3 py-2.5 text-[11px] leading-5 text-clay">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p className="flex items-center gap-2 rounded-xl bg-sage/20 px-3 py-2.5 text-[11px] text-forest">
          <CheckCircle2 className="h-3.5 w-3.5" /> Lead updated.
        </p>
      )}

      <SubmitButton className="btn btn-primary w-full py-3 text-xs" pendingLabel="Saving lead…">
        {mode === "create" ? "Create lead" : "Save changes"}
      </SubmitButton>
    </form>
  );
}
