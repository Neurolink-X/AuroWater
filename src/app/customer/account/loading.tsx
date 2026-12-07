export default function AccountLoading() {
  return <section role="status" aria-label="Loading account" aria-busy="true" className="mx-auto min-h-[60vh] max-w-4xl space-y-4 bg-slate-50 px-4 py-6">
    <span className="sr-only">Loading your account…</span>
    <div aria-hidden="true" className="space-y-4"><div className="h-8 w-40 rounded-lg bg-slate-200"/><div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5"><div className="h-14 w-14 rounded-full bg-slate-200"/><div className="flex-1 space-y-3"><div className="h-5 w-36 rounded bg-slate-200"/><div className="h-4 w-3/4 rounded bg-slate-100"/></div></div><div className="grid grid-cols-2 gap-3">{[0,1,2,3].map(i=><div key={i} className="h-20 rounded-2xl border border-slate-200 bg-white"/>)}</div><div className="h-32 rounded-2xl border border-slate-200 bg-white"/></div>
  </section>;
}
