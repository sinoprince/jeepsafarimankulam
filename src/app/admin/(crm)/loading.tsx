export default function CrmLoading() {
  return (
    <div className="animate-pulse">
      <div className="h-2.5 w-24 rounded-full bg-forest/10" />
      <div className="mt-4 h-9 w-80 max-w-full rounded-xl bg-forest/10" />
      <div className="mt-2 h-3.5 w-full max-w-md rounded-full bg-forest/5" />
      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-28 rounded-2xl border border-forest/10 bg-[#fffdf8]/70"
          />
        ))}
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="h-64 rounded-2xl border border-forest/10 bg-[#fffdf8]/70" />
        <div className="h-64 rounded-2xl border border-forest/10 bg-[#fffdf8]/70" />
      </div>
      <span className="sr-only">Loading dashboard</span>
    </div>
  );
}
