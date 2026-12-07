export default function TrackingLoading() {
  return (
    <main role="status" aria-label="Loading order tracking" aria-busy="true" className="min-h-screen bg-[#f6f9fb] pb-28">
      <span className="sr-only">Loading your live order details…</span>
      <div aria-hidden="true" className="mx-auto max-w-4xl space-y-4 px-4 pt-5 sm:px-6 sm:pt-8">
        <div className="flex justify-between gap-3"><div className="h-10 w-24 rounded-full bg-slate-200"/><div className="h-10 w-32 rounded-full bg-slate-200"/></div>
        <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white">
          <div className="flex items-start gap-4 bg-[#0a2740] p-5 sm:p-8"><div className="size-14 shrink-0 rounded-2xl bg-white/10"/><div className="min-w-0 flex-1 space-y-3"><div className="h-3 w-28 max-w-full rounded bg-white/10"/><div className="h-7 w-56 max-w-full rounded bg-white/10"/><div className="h-4 w-72 max-w-full rounded bg-white/10"/></div></div>
          <div className="p-5 sm:p-8"><div className="mb-7 h-4 w-32 rounded bg-slate-200"/><div className="grid gap-5 sm:grid-cols-4">{[0,1,2,3].map(i=><div key={i} className="space-y-3"><div className="size-10 rounded-full bg-slate-200"/><div className="h-3 w-20 rounded bg-slate-200"/><div className="h-2 w-24 rounded bg-slate-100"/></div>)}</div></div>
        </section>
        <div className="grid gap-4 lg:grid-cols-[1fr_0.72fr]"><div className="h-44 rounded-[2rem] border border-slate-200 bg-white"/><div className="h-44 rounded-[2rem] border border-slate-200 bg-white"/></div>
      </div>
    </main>
  );
}
