import { Plus } from "lucide-react";

export type FaqItem = { question: string; answer: string };

export function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="border-y border-forest/10">
      {items.map((item) => (
        <details key={item.question} className="group border-b border-forest/10 last:border-0">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left">
            <span className="text-[0.95rem] font-semibold text-forest">{item.question}</span>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-forest/15 text-forest transition group-open:rotate-45 group-open:border-forest group-open:bg-forest group-open:text-cream">
              <Plus className="h-4 w-4" />
            </span>
          </summary>
          <p className="max-w-2xl pb-5 pr-10 text-sm leading-7 text-moss">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
