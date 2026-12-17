import { Star } from "lucide-react";

export type FeedbackItem = {
  id: string;
  name: string;
  location: string | null;
  rating: number;
  message: string;
  createdAt: Date;
  package: { title: string; slug: string } | null;
};

export function FeedbackCard({ item }: { item: FeedbackItem }) {
  return (
    <figure className="flex flex-col rounded-[1.5rem] border border-forest/10 bg-[#fffdf8]/80 p-6 sm:p-7">
      <div className="flex gap-1 text-gold" aria-label={`${item.rating} out of 5 stars`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} className={`h-3.5 w-3.5 ${i < item.rating ? "fill-current" : "text-forest/15"}`} />
        ))}
      </div>
      <blockquote className="mt-5 flex-1 text-[0.9rem] leading-7 text-forest/80">
        &ldquo;{item.message}&rdquo;
      </blockquote>
      <figcaption className="mt-6 border-t border-forest/10 pt-4">
        <p className="text-sm font-semibold text-forest">{item.name}</p>
        <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-moss">
          {item.location || "Guest"}
          {item.package ? ` · ${item.package.title}` : ""}
        </p>
      </figcaption>
    </figure>
  );
}
