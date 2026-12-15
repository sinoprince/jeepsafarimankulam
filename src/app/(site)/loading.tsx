export default function SiteLoading() {
  return (
    <div className="shell py-16 sm:py-24">
      <div className="h-3 w-28 animate-pulse rounded-full bg-forest/10" />
      <div className="mt-5 h-12 w-full max-w-xl animate-pulse rounded-2xl bg-forest/10" />
      <div className="mt-3 h-12 w-full max-w-md animate-pulse rounded-2xl bg-forest/10" />
      <div className="mt-6 h-4 w-full max-w-lg animate-pulse rounded-full bg-forest/5" />
      <div className="mt-2 h-4 w-full max-w-sm animate-pulse rounded-full bg-forest/5" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-forest/10 bg-white/40"
          >
            <div className="h-44 animate-pulse bg-forest/10" />
            <div className="space-y-3 p-5">
              <div className="h-5 w-2/3 animate-pulse rounded-full bg-forest/10" />
              <div className="h-3 w-full animate-pulse rounded-full bg-forest/5" />
              <div className="h-3 w-4/5 animate-pulse rounded-full bg-forest/5" />
            </div>
          </div>
        ))}
      </div>
      <span className="sr-only">Loading page</span>
    </div>
  );
}
