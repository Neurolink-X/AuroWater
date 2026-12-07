export default function OrdersLoading() {
  return (
    <section role="status" aria-label="Loading orders" aria-busy="true" className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-white pb-32">
      <span className="sr-only">Loading your orders…</span>
      <div aria-hidden="true" className="mx-auto w-full max-w-3xl space-y-4 px-4 pt-5 sm:px-6 sm:pt-6">
        <div className="h-5 w-16 rounded bg-slate-200"/>
        <div className="h-8 w-40 rounded-lg bg-slate-200"/>
        <div className="h-4 w-64 max-w-full rounded bg-slate-100"/>
        <div className="grid grid-cols-2 gap-2"><div className="h-11 rounded-xl bg-slate-200"/><div className="h-11 rounded-xl bg-slate-200"/></div>
        <div className="flex gap-2 overflow-hidden">{[52,72,96,86].map(w=><div key={w} style={{width:w}} className="h-10 shrink-0 rounded-full bg-slate-200"/>)}</div>
        {[0,1,2].map(i=><div key={i} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center gap-3"><div className="size-11 shrink-0 rounded-xl bg-slate-100"/><div className="flex-1 space-y-2"><div className="h-4 w-32 max-w-full rounded bg-slate-200"/><div className="h-3 w-24 max-w-full rounded bg-slate-100"/></div><div className="h-5 w-16 rounded bg-slate-100"/></div><div className="h-3 w-3/4 rounded bg-slate-100"/><div className="h-3 w-1/2 rounded bg-slate-100"/></div>)}
      </div>
    </section>
  );
}
