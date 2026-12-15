"use client";

import { useActionState } from "react";
import Link from "next/link";
import type { Guide } from "@prisma/client";
import { CheckCircle2, ImageIcon } from "lucide-react";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { saveGuide } from "@/app/admin/(crm)/guides/actions";

type State = { error?: string; ok?: boolean };
const initial: State = {};

export function GuideForm({ guide }: { guide?: Guide }) {
  const [state, formAction] = useActionState(saveGuide, initial);

  return (
    <form action={formAction} className="space-y-4">
      {guide && <input type="hidden" name="id" value={guide.id} />}

      <section className="rounded-2xl border border-forest/10 bg-[#fffdf8]/80 p-5">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.15em] text-moss">
          Guide details
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="gf-name" className="field-label">
              Name
            </label>
            <input
              id="gf-name"
              name="name"
              defaultValue={guide?.name || ""}
              className="field"
              required
            />
          </div>
          <div>
            <label htmlFor="gf-languages" className="field-label">
              Languages
            </label>
            <input
              id="gf-languages"
              name="languages"
              defaultValue={guide?.languages || ""}
              placeholder="English, Malayalam, Tamil"
              className="field"
              required
            />
          </div>
          <div>
            <label htmlFor="gf-experience" className="field-label">
              Years of experience
            </label>
            <input
              id="gf-experience"
              name="experience"
              type="number"
              min={0}
              max={60}
              defaultValue={guide?.experience ?? 3}
              className="field"
              required
            />
          </div>
          <div>
            <label htmlFor="gf-rate" className="field-label">
              Day rate (₹)
            </label>
            <input
              id="gf-rate"
              name="ratePerDay"
              type="number"
              min={0}
              max={100000}
              defaultValue={guide?.ratePerDay ?? 1500}
              className="field"
              required
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="gf-bio" className="field-label">
              Short bio
            </label>
            <textarea
              id="gf-bio"
              name="bio"
              rows={5}
              defaultValue={guide?.bio || ""}
              className="field resize-y"
              placeholder="Where they're from, what they love guiding, languages, specialties…"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="gf-photo" className="field-label">
              Photo path or URL (optional)
            </label>
            <div className="relative">
              <ImageIcon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-moss" />
              <input
                id="gf-photo"
                name="photo"
                defaultValue={guide?.photo || ""}
                placeholder="/images/guides/arjun.jpg or https://…"
                className="field pl-9 text-xs"
              />
            </div>
            <p className="mt-1 text-[9px] text-moss">
              The public site currently uses initials when no photo is provided.
            </p>
          </div>
        </div>

        <label className="mt-5 flex items-center gap-2 border-t border-forest/10 pt-4 text-[0.78rem] font-medium text-forest">
          <input
            type="checkbox"
            name="active"
            defaultChecked={guide?.active ?? true}
            className="h-4 w-4 accent-[#10291f]"
          />
          Available for bookings
        </label>
      </section>

      {state.error && (
        <p className="rounded-xl bg-clay/10 px-3 py-2.5 text-[11px] leading-5 text-clay">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p className="flex items-center gap-2 rounded-xl bg-sage/20 px-3 py-2.5 text-[11px] text-forest">
          <CheckCircle2 className="h-3.5 w-3.5" /> Saved.
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <SubmitButton className="btn btn-primary px-6 py-3 text-xs" pendingLabel="Saving guide…">
          {guide ? "Save changes" : "Add guide"}
        </SubmitButton>
        <Link href="/admin/guides" className="btn btn-outline px-6 py-3 text-xs">
          Cancel
        </Link>
      </div>
    </form>
  );
}
