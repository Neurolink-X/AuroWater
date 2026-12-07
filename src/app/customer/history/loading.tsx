export default function OrdersLoading() {
  return <section role="status" aria-label="Loading orders" aria-busy="true" className="mx-auto min-h-[60vh] max-w-4xl space-y-4 bg-slate-50 px-4 py-6">
    <span className="sr-only">Loading your orders…</span>
    <div aria-hidden="true" className="space-y-4"><div className="h-8 w-40 rounded-lg bg-slate-200"/><div className="h-10 rounded-xl bg-slate-200"/>{[0,1,2].map(i=><div key={i} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4"><div className="h-5 w-36 rounded bg-slate-200"/><div className="h-4 w-3/4 rounded bg-slate-100"/><div className="h-9 w-24 rounded-lg bg-slate-100"/></div>)}</div>
  </section>;
}
