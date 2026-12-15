"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import type { Package } from "@prisma/client";
import { CheckCircle2, ImageIcon, Sparkles } from "lucide-react";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { parseStringArray } from "@/lib/content";
import { saveExperience } from "@/app/admin/(crm)/experiences/actions";

type State = { error?: string; ok?: boolean };
const initial: State = {};

const imageOptions = [
  "/images/kolukkumalai.jpg",
  "/images/offroad.jpg",
  "/images/jeep.jpg",
  "/images/top-station.jpg",
  "/images/waterfall.jpg",
  "/images/tea.jpg",
  "/images/tea-garden.jpg",
  "/images/sunrise.jpg",
  "/images/hills.jpg",
  "/images/hero.jpg",
];

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function ExperienceForm({ pkg }: { pkg?: Package }) {
  const [state, formAction] = useActionState(saveExperience, initial);
  const [title, setTitle] = useState(pkg?.title || "");
  const [slug, setSlug] = useState(pkg?.slug || "");
  const [slugTouched, setSlugTouched] = useState(Boolean(pkg));
  const [image, setImage] = useState(pkg?.image || "/images/hero.jpg");

  return (
    <form action={formAction} className="space-y-4">
      {pkg && <input type="hidden" name="id" value={pkg.id} />}

      <section className="rounded-2xl border border-forest/10 bg-[#fffdf8]/80 p-5">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.15em] text-moss">
          The basics
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="ef-title" className="field-label">
              Title
            </label>
            <input
              id="ef-title"
              name="title"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (!slugTouched) setSlug(slugify(event.target.value));
              }}
              className="field"
              required
            />
          </div>
          <div>
            <label htmlFor="ef-slug" className="field-label">
              URL slug
            </label>
            <input
              id="ef-slug"
              name="slug"
              value={slug}
              onChange={(event) => {
                setSlug(event.target.value);
                setSlugTouched(true);
              }}
              className="field font-mono text-xs"
              required
              pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            />
            <p className="mt-1 text-[9px] leading-4 text-moss">
              /experiences/{slug || "your-experience"}
            </p>
          </div>
          <div>
            <label htmlFor="ef-category" className="field-label">
              Category
            </label>
            <select
              id="ef-category"
              name="category"
              defaultValue={pkg?.category || "jeep"}
              className="field"
            >
              <option value="jeep">Jeep safari</option>
              <option value="tour">Guided tour</option>
              <option value="trek">Trek</option>
              <option value="guide">Guide service</option>
            </select>
          </div>
          <div>
            <label htmlFor="ef-location" className="field-label">
              Location
            </label>
            <input
              id="ef-location"
              name="location"
              defaultValue={pkg?.location || "Mankulam · Munnar"}
              className="field"
              required
            />
          </div>
          <div>
            <label htmlFor="ef-duration" className="field-label">
              Duration
            </label>
            <input
              id="ef-duration"
              name="duration"
              defaultValue={pkg?.duration || "4 hours"}
              placeholder="4–5 hours"
              className="field"
              required
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ef-summary" className="field-label">
              Short summary
            </label>
            <textarea
              id="ef-summary"
              name="summary"
              rows={2}
              defaultValue={pkg?.summary || ""}
              className="field resize-y"
              maxLength={300}
              required
            />
            <p className="mt-1 text-[9px] text-moss">Shown on cards and search results (max 300).</p>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ef-description" className="field-label">
              Full description
            </label>
            <textarea
              id="ef-description"
              name="description"
              rows={8}
              defaultValue={pkg?.description || ""}
              className="field resize-y"
              required
            />
            <p className="mt-1 text-[9px] text-moss">
              Separate paragraphs with a blank line. Plain text only.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-forest/10 bg-[#fffdf8]/80 p-5">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.15em] text-moss">Pricing</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="ef-pp" className="field-label">
              Per person (₹)
            </label>
            <input
              id="ef-pp"
              name="pricePerPerson"
              type="number"
              min={0}
              max={1000000}
              defaultValue={pkg?.pricePerPerson ?? ""}
              placeholder="Leave blank if per jeep"
              className="field"
            />
          </div>
          <div>
            <label htmlFor="ef-pj" className="field-label">
              Per jeep (₹)
            </label>
            <input
              id="ef-pj"
              name="pricePerJeep"
              type="number"
              min={0}
              max={1000000}
              defaultValue={pkg?.pricePerJeep ?? ""}
              placeholder="Leave blank if per person"
              className="field"
            />
          </div>
          <div>
            <label htmlFor="ef-max" className="field-label">
              Max guests
            </label>
            <input
              id="ef-max"
              name="maxGuests"
              type="number"
              min={1}
              max={30}
              defaultValue={pkg?.maxGuests ?? 6}
              className="field"
              required
            />
          </div>
          <div>
            <label htmlFor="ef-sort" className="field-label">
              Sort order
            </label>
            <input
              id="ef-sort"
              name="sortOrder"
              type="number"
              min={0}
              max={999}
              defaultValue={pkg?.sortOrder ?? 10}
              className="field"
            />
          </div>
        </div>
        <p className="mt-2 text-[9px] leading-4 text-moss">
          Use per jeep for safaris (priced for the vehicle) and per person for tours and treks.
          Children are charged at half the per-person rate.
        </p>
      </section>

      <section className="rounded-2xl border border-forest/10 bg-[#fffdf8]/80 p-5">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.15em] text-moss">
          What&apos;s included
        </h2>
        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          {[
            {
              name: "highlights",
              label: "Highlights",
              rows: 5,
              placeholder: "Sunrise above the clouds\nLocal driver-guide\nHotel pickup",
              value: parseStringArray(pkg?.highlights).join("\n"),
            },
            {
              name: "includes",
              label: "Included",
              rows: 5,
              placeholder: "Private 4×4 jeep\nPickup and drop\nBottled water",
              value: parseStringArray(pkg?.includes).join("\n"),
            },
            {
              name: "excludes",
              label: "Not included",
              rows: 5,
              placeholder: "Breakfast\nEntry fees\nTips",
              value: parseStringArray(pkg?.excludes).join("\n"),
            },
          ].map((field) => (
            <div key={field.name}>
              <label htmlFor={`ef-${field.name}`} className="field-label">
                {field.label}
              </label>
              <textarea
                id={`ef-${field.name}`}
                name={field.name}
                rows={field.rows}
                defaultValue={field.value}
                placeholder={field.placeholder}
                className="field resize-y text-xs"
              />
              <p className="mt-1 text-[9px] text-moss">One item per line.</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-forest/10 bg-[#fffdf8]/80 p-5">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.15em] text-moss">Media & display</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
          <div>
            <label htmlFor="ef-image" className="field-label">
              Image path or URL
            </label>
            <div className="relative">
              <ImageIcon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-moss" />
              <input
                id="ef-image"
                name="image"
                value={image}
                onChange={(event) => setImage(event.target.value)}
                list="experience-images"
                className="field pl-9 text-xs"
                required
              />
            </div>
            <datalist id="experience-images">
              {imageOptions.map((option) => (
                <option key={option} value={option} />
              ))}
            </datalist>
            <p className="mt-1 text-[9px] leading-4 text-moss">
              Use one of the bundled photos or an HTTPS image URL.
            </p>
          </div>
          <div className="relative h-24 w-32 overflow-hidden rounded-xl border border-forest/10 bg-cream-deep">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image.startsWith("/") || image.startsWith("http") ? image : "/images/hero.jpg"}
                alt="Experience preview"
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : null}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-5 border-t border-forest/10 pt-4">
          <label className="flex items-center gap-2 text-[0.78rem] font-medium text-forest">
            <input
              type="checkbox"
              name="featured"
              defaultChecked={pkg?.featured ?? false}
              className="h-4 w-4 accent-[#10291f]"
            />
            <Sparkles className="h-3.5 w-3.5 text-clay" /> Featured on the homepage
          </label>
          <label className="flex items-center gap-2 text-[0.78rem] font-medium text-forest">
            <input
              type="checkbox"
              name="active"
              defaultChecked={pkg?.active ?? true}
              className="h-4 w-4 accent-[#10291f]"
            />
            Visible on the public site
          </label>
        </div>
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
        <SubmitButton className="btn btn-primary px-6 py-3 text-xs" pendingLabel="Saving experience…">
          {pkg ? "Save changes" : "Create experience"}
        </SubmitButton>
        <Link href="/admin/experiences" className="btn btn-outline px-6 py-3 text-xs">
          Cancel
        </Link>
        {pkg?.active && (
          <Link
            href={`/experiences/${pkg.slug}`}
            target="_blank"
            className="btn btn-outline px-6 py-3 text-xs"
          >
            View on site
          </Link>
        )}
      </div>
    </form>
  );
}
