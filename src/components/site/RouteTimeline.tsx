import { Coffee, Flag, MapPin, Navigation } from "lucide-react";
import type { RouteStop, StopType } from "@/data/routes";

const iconByType: Record<StopType, typeof MapPin> = {
  pickup: Navigation,
  sightseeing: MapPin,
  meal: Coffee,
  dropoff: Flag,
};

const toneByType: Record<StopType, string> = {
  pickup: "bg-forest text-cream",
  sightseeing: "bg-gold/25 text-forest ring-1 ring-gold/40",
  meal: "bg-sage/25 text-forest ring-1 ring-sage/40",
  dropoff: "bg-clay/10 text-clay ring-1 ring-clay/25",
};

export function RouteTimeline({ stops }: { stops: RouteStop[] }) {
  return (
    <ol className="relative space-y-5 pl-1 sm:pl-2">
      {/* vertical route line */}
      <span
        aria-hidden="true"
        className="absolute bottom-6 left-[1.49rem] top-6 w-px bg-forest/15 sm:left-[1.74rem]"
      />
      {stops.map((stop) => {
        const Icon = iconByType[stop.type];
        return (
          <li key={stop.order} className="relative flex gap-4 sm:gap-5">
            <span
              className={`relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full text-xs font-bold ${toneByType[stop.type]}`}
            >
              {stop.order}
            </span>
            <div className="min-w-0 flex-1 rounded-2xl border border-forest/10 bg-[#fffdf8]/80 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 shrink-0 text-clay" />
                  <h3 className="font-sans text-sm font-semibold text-forest sm:text-[0.95rem]">
                    {stop.name}
                  </h3>
                </div>
                <span className="chip bg-cream-deep/70 text-forest normal-case tracking-normal">
                  {stop.time}
                </span>
              </div>
              <p className="mt-2 text-[0.82rem] leading-6 text-moss">{stop.note}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
