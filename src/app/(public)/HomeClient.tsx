'use client';
import { pricingFaqs } from '@/lib/pricing/presentation';

import Link from 'next/link';
import BookingIntentLink from '@/components/navigation/BookingIntentLink';
import ServiceGlyph from '@/components/navigation/ServiceGlyph';
import Image from 'next/image';
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { TRUST_REVIEWS } from '@/lib/trust-reviews';
import { useSettings } from '@/hooks/useSettings';
import { PRICING, ORDER_FEES, FAQS, MAX_LOCK_MONTHS, planForQty } from '@/lib/marketing-pricing';
import type { City } from '@/lib/cities';

/* ───────── DATA ───────── */
const W = PRICING.water;
const MAX_LOCK = MAX_LOCK_MONTHS;

const SERVICES = [
  { icon: '💧', title: 'RO Water Delivery', badge: `From ₹${W.normal} / 20L`,
    body: `Normal RO ₹${W.normal} or Chilled RO ₹${W.chilled} per 20L can, delivered to your door. Subscribe monthly and lock your price for up to ${MAX_LOCK} months.`,
    cta: 'Order Water', href: '/book?service=water_can',
    features: ['Normal & chilled', 'Plans lock your price up to ' + MAX_LOCK + ' months', 'Price shown before confirming'], accent: '#0ea5e9' },
  { icon: '🔧', title: 'Plumber Service', badge: `Visit ₹${PRICING.plumber.visitFee}`,
    body: `Leaking taps, fittings, pipe repairs and water-system jobs. The ₹${PRICING.plumber.visitFee} visit charge is adjusted against your bill if you go ahead.`,
    cta: 'Book a Plumber', href: '/book?service=plumbing',
    features: ['Visit fee adjusted in bill', 'Describe your problem', 'Area availability checked'], accent: '#6366f1' },
  { icon: '🧽', title: 'Tank Cleaning', badge: `From ₹${PRICING.tank[0].from}`,
    body: 'Scheduled overhead and underground water tank cleaning for homes, societies and offices. Price by tank size, confirmed before work begins.',
    cta: 'Book Tank Cleaning', href: '/book?service=tank_cleaning',
    features: ['Priced by tank size', 'Homes, offices & societies', 'Repeat-clean reminders'], accent: '#f59e0b' },
  { icon: '🚚', title: 'Event & Office Water', badge: 'Bulk Enquiries',
    body: 'Weddings, parties, offices, sites: share quantity, schedule and location and we confirm what is available.',
    cta: 'Request a Quote', href: '/contact',
    features: ['Normal or chilled', 'Quantity-based pricing', 'Availability confirmed first'], accent: '#10b981' },
] as const;

const WHY = [
  { icon: '💰', t: 'Price before you pay', d: 'Review the checkout total, including applicable charges, before confirming.', c: '#10b981' },
  { icon: '📉', t: 'Plan options', d: 'Review recurrence and any applicable price-lock terms when choosing a plan.', c: '#0ea5e9' },
  { icon: '✅', t: 'Verified partners', d: 'Suppliers and technicians go through verification before they receive jobs.', c: '#8b5cf6' },
  { icon: '📱', t: 'Order updates', d: 'Follow your booking status from request to completion.', c: '#f59e0b' },
] as const;

const ROLES = [
  { icon: '💧', title: 'I need water, plumber or tank cleaning', href: '/auth/register', cta: 'Sign Up Free →',
    perks: ['Simple signup', 'No business verification for customer registration', 'Check availability before booking'], g: 'from-sky-500 to-cyan-400' },
  { icon: '🚛', title: 'I supply water', href: '/register/pro?type=supplier', cta: 'Apply as Supplier →',
    perks: ['KYC verification', 'Admin approval', 'Receive orders once approved'], g: 'from-emerald-500 to-teal-400' },
  { icon: '🔧', title: "I'm a plumber / tank cleaner", href: '/register/pro?type=technician', cta: 'Apply as Technician →',
    perks: ['Skill verification', 'Background check', 'Work on your schedule'], g: 'from-violet-500 to-purple-400' },
] as const;

const SERVE = ['👨‍🎓 Students & PG', '🏠 Homeowners', '🏢 Offices', '🎪 Weddings & Events', '🍽️ Restaurants', '🏗️ Construction', '🏫 Schools', '🏘️ Societies'] as const;

const STEPS = [
  { icon: '📱', t: 'Order in 30 seconds', b: 'Pick water, plumber or tank cleaning, add your address and choose a slot.' },
  { icon: '🚚', t: 'We assign a partner', b: 'An eligible supplier or technician is assigned by area, approval and availability.' },
  { icon: '✅', t: 'Done. Pay easily', b: 'Follow status updates, pay by the methods shown for your booking, then rate the service.' },
] as const;

const fmt = (n: number) => n.toLocaleString('en-IN', { maximumFractionDigits: 2 });

/* ───────── SMALL COMPONENTS ───────── */
const Wave = React.memo(function Wave({ flip = false, color = '#f8fafc' }: { flip?: boolean; color?: string }) {
  return (
    <div className="w-full overflow-hidden leading-none pointer-events-none" style={{ transform: flip ? 'rotate(180deg)' : undefined, marginBottom: -2 }} aria-hidden="true">
      <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-full h-10 sm:h-14" style={{ display: 'block' }}>
        <path d="M0,40 C200,80 400,0 600,40 C800,80 1000,0 1200,40 C1300,64 1380,20 1440,40 L1440,80 L0,80 Z" fill={color} />
      </svg>
    </div>
  );
});

const ReviewCard = React.memo(function ReviewCard({ r }: { r: (typeof TRUST_REVIEWS)[number] }) {
  return (
    <div className="aw-review flex-shrink-0 min-w-[292px] max-w-[316px] rounded-2xl bg-white border border-slate-100 shadow-sm p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${r.color} text-white flex items-center justify-center font-bold text-xs`}>{r.initials}</div>
        <div className="flex-1 min-w-0">
          <div className="font-bold text-slate-900 text-sm truncate">{r.name}</div>
          <div className="text-xs text-slate-400">{r.city} · {r.date}</div>
        </div>
        <div className="flex gap-px">{Array.from({ length: 5 }).map((_, i) => <span key={i} className={i < r.rating ? 'text-amber-400' : 'text-slate-200'} style={{ fontSize: 11 }}>★</span>)}</div>
      </div>
      <span className="inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-100 mb-2">{r.service}</span>
      <p className="text-sm text-slate-600 leading-relaxed italic">“{r.text}”</p>
    </div>
  );
});

/* ───────── PRICING + SAVINGS CALCULATOR ───────── */
function PricingSection({ normal, chilled, deliveryFee, plumberFee, tankFee }: { normal: number; chilled: number; deliveryFee: number; plumberFee: number; tankFee: number }) {
  const [type, setType] = useState<'normal' | 'chilled'>('normal');
  const [current, setCurrent] = useState('');
  const [qtyStr, setQtyStr] = useState('30');

  const qty = Number(qtyStr);
  const cur = Number(current);
  const qtyOk = Number.isFinite(qty) && qty >= 1 && qty <= 1000;
  const curOk = current.trim() !== '' && Number.isFinite(cur) && cur > 0;
  const plan = planForQty(qtyOk ? qty : 1);
  // Quotes are indicative, not a separate discounts engine: use admin-published
  // active prices and disclose the four-delivery estimate explicitly.
  const canPrice = type === 'normal' ? normal : chilled;
  const feeMonthly = Math.max(0, deliveryFee) * ORDER_FEES.assumedDeliveriesPerMonth;
  const monthly = canPrice * (qtyOk ? qty : 0) + (qtyOk ? feeMonthly : 0);
  const eff = qtyOk ? monthly / qty : canPrice; // per-can price INCLUDING order fees, so savings are never overstated
  const diff = curOk && qtyOk ? (cur - eff) * qty : 0;
  const pct = curOk ? ((cur - eff) / cur) * 100 : 0;

  return (
    <section id="pricing" className="bg-slate-50 py-16 sm:py-20">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="text-center mb-10">
          <span className="aw-badge aw-badge-dk">Simple, honest pricing</span>
          <h2 className="mx-auto max-w-3xl font-display text-3xl leading-tight sm:text-4xl font-extrabold text-slate-900">Water from ₹{normal} per 20L can. Check recurring delivery options.</h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">Order RO water at a clear per-can price, book a plumber or schedule water tank cleaning. Monthly plans can lock your water price while the plan is active.</p>
        </div>

        {/* Plans */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
          {PRICING.plans.map(p => {
            const best = p.id === 'family';
            return (
              <div key={p.id} className={`min-w-0 rounded-3xl bg-white p-4 sm:p-6 border ${best ? 'border-sky-400 shadow-lg ring-2 ring-sky-100' : 'border-slate-100 shadow-sm'}`}>
                <h3 className="font-display text-base sm:text-lg leading-snug font-extrabold text-slate-900">{p.name}</h3>
                <p className="mt-1 text-xs sm:text-sm leading-snug text-slate-500">{p.note}</p>
                <p className="mt-4 text-2xl sm:text-3xl leading-tight font-extrabold text-slate-900">₹{fmt(normal)}<span className="text-sm font-medium text-slate-600"> / can</span></p>
                <p className="mt-1 text-sm text-slate-500">Chilled ₹{fmt(chilled)} / can</p>
                <p className={`mt-3 text-sm leading-snug font-bold ${p.lockMonths ? 'text-emerald-700' : 'text-slate-600'}`}>{p.lockMonths ? `Possible ${p.lockMonths}-month price-lock option` : 'Standard option'}</p>
                
              </div>
            );
          })}
        </div>

        <p className="mt-4 text-center text-xs leading-relaxed text-slate-500">Plan availability and any price-lock terms are shown before you confirm your booking.</p>

        {/* Calculator */}
        <div className="rounded-3xl bg-[#0B3064] text-white p-6 sm:p-8 grid lg:grid-cols-2 gap-8">
          <div>
            <h3 className="font-display text-xl font-extrabold">Savings calculator</h3>
            <p className="text-sm text-blue-100 mt-1">Enter what you pay today. We compare it with your AuroTap plan price. Nothing is assumed about other suppliers.</p>
            <div className="mt-5 flex gap-2" role="group" aria-label="Water type">
              {(['normal', 'chilled'] as const).map(t => (
                <button key={t} type="button" onClick={() => setType(t)} aria-pressed={type === t}
                  className={`aw-tab ${type === t ? 'active' : ''}`}>{t === 'normal' ? 'Normal RO' : 'Chilled RO'}</button>
              ))}
            </div>
            <div className="mt-4 grid sm:grid-cols-2 gap-3">
              <label className="text-xs font-medium text-slate-300">Your current price per 20L can (₹)
                <input type="number" min="0" step="0.5" inputMode="decimal" value={current} onChange={e => setCurrent(e.target.value)} placeholder="e.g. 40"
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-slate-800 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-300/20" />
              </label>
              <label className="text-xs font-medium text-slate-300">Cans per month
                <input type="number" min="1" max="1000" inputMode="numeric" value={qtyStr} onChange={e => setQtyStr(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-slate-800 px-3 py-2.5 text-sm text-white focus:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-300/20" />
              </label>
            </div>
            {!qtyOk && <p className="mt-3 text-xs text-amber-300">Enter between 1 and 1,000 cans.</p>}
          </div>

          <div aria-live="polite" className="rounded-2xl bg-white/[0.05] border border-white/10 p-5 flex flex-col justify-center">
            <p className="text-xs text-blue-100">Illustrative quantity: <strong className="text-white">{plan.name}</strong></p>
            <p className="mt-1 text-3xl font-extrabold">₹{fmt(eff)} <span className="text-sm font-medium text-blue-100">per can</span></p>
            <p className="text-sm text-slate-300">≈ ₹{fmt(monthly)} / month for {qtyOk ? qty : 0} cans</p>
            {feeMonthly > 0 && <p className="text-xs text-blue-100">Includes about ₹{fmt(feeMonthly)} / month in delivery fees ({ORDER_FEES.assumedDeliveriesPerMonth} deliveries).</p>}
            {curOk && qtyOk && (
              <div className="mt-4 border-t border-white/10 pt-4">
                {diff > 0 ? (
                  <>
                    <p className="text-4xl font-extrabold text-emerald-300">{pct.toFixed(0)}% cheaper</p>
                    <p className="text-sm text-emerald-200 mt-1">Save ₹{fmt(diff)} / month · ₹{fmt(diff * 12)} / year</p>
                  </>
                ) : diff < 0 ? (
                  <p className="text-sm text-amber-200">At this price you pay ₹{fmt(-diff)} less per month today. Compare water quality, reliability and delivery before deciding.</p>
                ) : (
                  <p className="text-sm text-slate-200">Same price. Compare quality, reliability and delivery.</p>
                )}
              </div>
            )}
            <BookingIntentLink href={`/book?service=water_can&type=${type}`} className="aw-btn mt-5 px-6 py-3 text-sm justify-center">Start this plan →</BookingIntentLink>
          </div>
        </div>

        {/* Tank + plumber */}
        <div className="grid md:grid-cols-2 gap-5 mt-8">
          <div className="rounded-3xl bg-white border border-slate-100 p-6 shadow-sm">
            <h3 className="font-display font-extrabold text-slate-900">🧽 Tank cleaning</h3>
            <ul className="mt-3 divide-y divide-slate-100">
              <li className="flex justify-between py-2.5 text-sm"><span className="text-slate-600">Base service estimate</span><span className="font-bold text-slate-900">from ₹{fmt(tankFee)}</span></li>
            </ul>
            <p className="mt-2 text-xs text-slate-500">Larger or heavily soiled tanks are quoted before work starts.</p>
            <BookingIntentLink href="/book?service=tank_cleaning" className="mt-4 inline-block text-sm font-bold text-sky-700 hover:underline">Book tank cleaning →</BookingIntentLink>
          </div>
          <div className="rounded-3xl bg-white border border-slate-100 p-6 shadow-sm">
            <h3 className="font-display font-extrabold text-slate-900">🔧 Plumber</h3>
            <p className="mt-3 text-3xl font-extrabold text-slate-900">₹{plumberFee}<span className="text-sm font-medium text-slate-600"> visit charge</span></p>
            <p className="mt-2 text-sm text-slate-600">See actual service and visit charges before confirming your booking.</p>
            <BookingIntentLink href="/book?service=plumbing" className="mt-4 inline-block text-sm font-bold text-sky-700 hover:underline">Book a plumber →</BookingIntentLink>
          </div>
        </div>
        <p className="mt-6 text-center text-xs text-slate-500">Plan prices are per can. Any delivery or convenience fee and GST are shown at checkout before you confirm. Delivery is confirmed for your address at booking. Savings shown are against the price you enter, not an assumed competitor price.</p>
      </div>
    </section>
  );
}

// Four product photo-style crops share one small local WebP sprite.
function PriceCardArt({ index }: { index: number }) {
  return <span aria-hidden="true" className="aw-price-art" style={{backgroundPosition:`${index * 100 / 3}% center`}} />;
}

/* ───────── PAGE ───────── */
export default function HomeClient({ initialCities }: { initialCities: City[] }) {
  const [directoryCities, setDirectoryCities] = useState<City[]>(initialCities);
  const [directoryState, setDirectoryState] = useState<'loading' | 'ready' | 'error'>(initialCities.length ? 'ready' : 'loading');
  const LIVE_CITIES = directoryCities.filter(city => city.status === 'active');
  const PILOT_CITIES = directoryCities.filter(city => city.status === 'coming_soon');
  const PIN_CITIES = directoryCities.filter(city => city.status === 'waitlist');
  const LIVE_CITY_NAMES = LIVE_CITIES.map(city => city.name).join(', ') || 'supported areas';
  const PIN_CITY_NAMES = PILOT_CITIES.map(city => city.name).join(', ');
  let coverageMessage = `Active cities: ${LIVE_CITY_NAMES}. Check your exact PIN and service before placing an order.`;
  if (directoryState === 'ready' && LIVE_CITIES.length === 0) coverageMessage = 'No active cities are currently listed. Check your address or request coverage.';
  if (directoryState === 'loading') coverageMessage = 'Checking current city coverage…';
  if (directoryState === 'error') coverageMessage = 'City coverage is temporarily unavailable. Check your exact address during booking.';

  useEffect(() => {
    let active = true;
    let pending: AbortController | null = null;
    const refresh = () => {
      if (pending) return;
      const controller = new AbortController();
      pending = controller;
      const timeout = window.setTimeout(() => controller.abort(), 8_000);
      void fetch('/api/cities', { cache: 'no-store', signal: controller.signal })
        .then(async response => { if (!response.ok) throw new Error('City directory unavailable'); return response.json() as Promise<City[]>; })
        .then(rows => {
          if (!Array.isArray(rows)) throw new Error('Invalid city directory');
          if (active) { setDirectoryCities(rows); setDirectoryState('ready'); }
        })
        .catch(() => { if (active) { setDirectoryCities([]); setDirectoryState('error'); } })
        .finally(() => { window.clearTimeout(timeout); pending = null; });
    };
    // Do not wait for a focus event after removing the server-side startup wait.
    refresh();
    const onFocus = () => { if (document.visibilityState === 'visible') refresh(); };
    window.addEventListener('focus', onFocus);
    window.addEventListener('online', onFocus);
    return () => { active = false; pending?.abort(); window.removeEventListener('focus', onFocus); window.removeEventListener('online', onFocus); };
  }, []);
  // BookingIntentLink preserves Next.js viewport/intent prefetch. Avoid an extra
  // homepage-wide speculative /book request during slow-4G first paint.
  // Published versioned prices are authoritative; hide fallback prices until verification.
  // Display city is a visitor preference only; checkout re-resolves the saved address city.
  const [pricingCity] = useState(() => {
    if (typeof window === 'undefined') return '';
    try {
      const urlCity = new URLSearchParams(window.location.search).get('city');
      const savedCity = window.localStorage.getItem('auro_city');
      const city = (urlCity || savedCity || '').trim();
      return /^[a-z][a-z .-]{1,59}$/i.test(city) ? city : '';
    } catch { return ''; }
  });
  const { settings, pricingReady, error: pricingError, refresh: refreshSettings } = useSettings(undefined, pricingCity);
  const currentNormal = Math.max(20, Number(settings.default_can_price) || W.normal);
  const currentChilled = Math.max(25, Number(settings.chilled_can_price) || W.chilled);
  const currentPlumbing = Number(settings.service_base_prices?.plumbing) || PRICING.plumber.visitFee;
  const currentTank = Number(settings.service_base_prices?.tank_cleaning) || PRICING.tank[0].from;
  const currentDeliveryFee = Number(settings.delivery_fee) || 0;
  const currentHandlingFee = Number(settings.convenience_fee) || 0;
  const currentSurgeFee = Number(settings.surge_charge) || 0;
  const currentEmergencyFee = Number(settings.emergency_surcharge) || 0;
  const liveServices = useMemo(() => SERVICES.map((service) => {
    if (service.href.includes('water_can')) return { ...service,
      badge: pricingReady ? `From ₹${currentNormal} / 20L` : 'See live price',
      body: pricingReady ? `Normal RO ₹${currentNormal} or Chilled RO ₹${currentChilled} per 20L can. Final serviceability and total are confirmed at checkout.` : 'Confirm live prices and serviceability before booking.' };
    if (service.href.includes('plumbing')) return { ...service,
      badge: pricingReady ? `From ₹${currentPlumbing}` : 'See live price',
      body: 'Tell us your plumbing issue. The applicable visit or repair charges are confirmed in checkout before you book.' };
    if (service.href.includes('tank_cleaning')) return { ...service,
      badge: pricingReady ? `From ₹${currentTank}` : 'See live price' };
    return service;
  }), [pricingReady, currentNormal, currentChilled, currentPlumbing, currentTank]);
  const [founding, setFounding] = useState<{ count: number } | null>(null);
  const [foundingRefresh, setFoundingRefresh] = useState(0);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [svc, setSvc] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [season, setSeason] = useState<'festive' | 'winter' | 'summer' | 'everyday'>('everyday');
  useEffect(() => {
    // Refresh season when the tab becomes visible and at most once per hour.
    // No animation loops, polling requests, or scroll listeners.
    const refreshSeason = () => {
      if (document.visibilityState !== 'visible') return;
      const month = new Date().getMonth();
      const next = month === 9 || month === 10 ? 'festive' : month === 11 || month <= 1 ? 'winter' : month >= 3 && month <= 6 ? 'summer' : 'everyday';
      setSeason(next);
    };
    refreshSeason();
    document.addEventListener('visibilitychange', refreshSeason, { passive: true });
    const interval = window.setInterval(refreshSeason, 60 * 60 * 1000);
    return () => {
      document.removeEventListener('visibilitychange', refreshSeason);
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty('--footer-prev-bg', '#08111F');
    return () => document.documentElement.style.setProperty('--footer-prev-bg', '#ffffff');
  }, []);

  useEffect(() => {
    let off = false;
    const controller = new AbortController();
    const load = async () => {
      try {
        const res = await fetch('/api/founding-members', { cache: 'no-store', signal:controller.signal });
        const json = (await res.json()) as { success: boolean; data: { count: number } };
        if (!off && res.ok && json?.success && Number.isSafeInteger(json.data?.count) && json.data.count >= 0) setFounding(json.data);
      } catch { /* noncritical section */ }
    };
    const timer = window.setTimeout(() => void load(), foundingRefresh === 0 ? 1200 : 0);
    return () => { off = true; window.clearTimeout(timer); controller.abort(); };
  }, [foundingRefresh]);

  const claimed = Math.min(founding?.count ?? 0, 100);
  const left = useMemo(() => [...TRUST_REVIEWS, ...TRUST_REVIEWS], []);
  const right = useMemo(() => [...TRUST_REVIEWS].reverse().concat([...TRUST_REVIEWS].reverse()), []);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    setMsg(null);
    if (!name.trim() || !phone.trim()) { setMsg('Please enter your name and phone.'); return; }
    setBusy(true);
    try {
      const res = await fetch('/api/founding-members', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: name.trim(), phone: phone.trim() }) });
      const json = (await res.json()) as { success: boolean; error?: string; message?: string };
      if (!res.ok || !json?.success) setMsg(json?.error ?? 'Could not save. Please try again.');
      else { setMsg(json?.message ?? "Welcome! 🎉 We'll confirm your spot by WhatsApp."); setName(''); setPhone(''); setFoundingRefresh(version => version + 1); }
    } catch { setMsg('Network error. Please try again.'); }
    finally { setBusy(false); }
  };

  // Never present launch-default or stale amounts as current published prices.
  // The content remains navigable while authoritative city pricing loads.
  const displayPrice = (amount: number) => pricingReady ? `₹${amount}` : 'See live price';

  const s = liveServices[svc];


  return (
    <>
      <style>{`
        .aw-home{--navy:#0B3064;--font-display:'Bricolage Grotesque','Syne',system-ui,sans-serif;--font-body:'DM Sans',system-ui,sans-serif;--fd:var(--font-display);--glass:rgba(255,255,255,.10);--glass-b:rgba(255,255,255,.24)}
        .aw-home,.aw-home *,.aw-home *::before,.aw-home *::after{box-sizing:border-box}
        .aw-home{font-family:var(--font-body);background:#F8FAFC}
        .aw-home .font-display{font-family:var(--font-display)}
        .aw-hero-copy,.aw-hero-visual{min-width:0}
        .aw-hero-copy h1,.hero-sub{overflow-wrap:break-word}
        .hero-eyebrow{max-width:100%;white-space:normal;overflow-wrap:anywhere}
        .hero-eyebrow .aw-live{flex-shrink:0}
        .aw-hero-actions{min-width:0}
        .aw-hero-actions>a{min-width:0;max-width:100%;min-height:48px;flex-wrap:wrap;justify-content:center}
        .aw-price-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
        .aw-price-card{overflow:hidden;min-width:0;--aw-art-size:40px}
        @media (min-width:320px){.aw-price-card.has-art .aw-price-value{padding-inline-end:calc(var(--aw-art-size) + 4px);max-width:100%}}
        .aw-price-art-slot{right:0;top:50%;transform:translateY(-50%)}
        .aw-price-card .aw-price-value{overflow-wrap:anywhere;white-space:normal}
        .aw-price-card .aw-price-label{overflow-wrap:break-word}
        @media (min-width:768px) and (max-width:1023px){.aw-price-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
        @media (min-width:1024px){.aw-hero-bg .hero-h{font-size:clamp(2.1rem,4vw,4.4rem)}.aw-hero-bg .hero-hi{font-size:clamp(1.8rem,3.4vw,3.4rem)}}
        @media (max-width:359px){
          .aw-hero-bg .aw-hero-actions>a{padding-inline:1rem}
          .aw-price-card{padding-inline:.75rem}
          
          .aw-home #services .aw-glass{padding:1.25rem}
          .aw-home .aw-tab{white-space:normal;padding-inline:.65rem}
        }
        @media (max-width:280px){.aw-price-grid{grid-template-columns:minmax(0,1fr)}}
        .hero-h{font-family:var(--font-display);font-weight:800;font-size:clamp(2.1rem,5.2vw,4.4rem);line-height:1.07;letter-spacing:-.5px;color:#fff;padding-block:.04em}
        .hero-hi{font-family:'Noto Sans Devanagari',system-ui,sans-serif;font-weight:700;font-size:clamp(1.8rem,5vw,3.4rem);line-height:1.35;color:#fff}
        .hero-acc{color:#B1E8FF}
        .aw-hero-copy h1{text-shadow:0 2px 6px rgba(0,22,40,.30);max-width:36rem}
        .aw-hero-copy .hero-hi .hero-acc{color:#FFFFFF}
        .aw-hero-bg .hero-h.hero-acc{font-size:clamp(1.4rem,3vw,2.5rem);line-height:1.2;font-weight:700}
        .hero-price-line>span{color:#D5F6FF}
        .aw-hero-actions>a>svg{flex-shrink:0}
        .aw-hero-actions>a>span{min-width:0}
        .aw-price-art{display:block;width:var(--aw-art-size);height:var(--aw-art-size);pointer-events:none;background-image:url('/images/price-card-products-v2.webp');background-size:400% 100%;background-repeat:no-repeat;transition:transform .18s ease-out}
        @media (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference){.aw-price-card:hover .aw-price-art{transform:translateY(-2px)}}
        @media (min-width:1024px) and (max-width:1279px){.aw-price-card{--aw-art-size:26px}}
        @media (max-width:359px){.aw-price-card{--aw-art-size:30px}}
        @media (prefers-reduced-motion:reduce){.aw-price-art{transition:none}}
        .hero-sub{font-size:clamp(.95rem,1.8vw,1.15rem);line-height:1.65;color:#FFFFFF;max-width:34rem;text-shadow:0 1px 4px rgba(0,22,63,.28)}
        .hero-eyebrow{display:inline-flex;align-items:center;gap:7px;padding:5px 14px;border-radius:99px;background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.32);font-size:11px;font-weight:700;color:#FFFFFF;margin-bottom:18px}
        @keyframes aw-mql{from{transform:translateX(0)}to{transform:translateX(-50%)}}
        @keyframes aw-mqr{from{transform:translateX(-50%)}to{transform:translateX(0)}}
        @keyframes aw-dot{0%,100%{opacity:1}50%{opacity:.45}}
        .aw-btn{background:#0754B8;color:#fff;font-family:var(--fd);font-weight:700;border-radius:999px;border:0;cursor:pointer;display:inline-flex;align-items:center;gap:8px;text-decoration:none;box-shadow:0 4px 12px rgba(7,84,184,.16);transition:transform .18s,box-shadow .18s}
        .aw-btn:hover{background:#06458F;transform:translateY(-1px);box-shadow:0 6px 14px rgba(7,84,184,.22)}
        .aw-btn:disabled{opacity:.58;cursor:not-allowed;animation:none}
        .aw-btn-ol{display:inline-flex;align-items:center;gap:8px;text-decoration:none;border:1.5px solid rgba(255,255,255,.58);color:#FFFFFF;font-family:var(--fd);font-weight:600;border-radius:999px;background:rgba(255,255,255,.08);transition:background .18s}
        .aw-btn-ol:hover{background:rgba(255,255,255,.18)}
        .aw-btn:focus-visible,.aw-btn-ol:focus-visible,.aw-tab:focus-visible{outline:2px solid #0754B8;outline-offset:3px}
        .aw-hero-bg .aw-btn:focus-visible,.aw-home #pricing .aw-tab:focus-visible,.aw-home #pricing .aw-btn:focus-visible,.aw-home .aw-btn-ol:focus-visible{outline-color:#FFFFFF}
        .aw-glass{background:var(--glass);border:1px solid var(--glass-b);border-radius:20px}
        /* Cut continuous paint work on touch devices; keep desktop motion. */
        /* Native vertical scrolling must remain on the document, not a nested
           overflow-x:hidden element. Slow phones should not paint continuous
           decorative animations while handling touch or momentum scroll. */
        @media (hover:none) and (pointer:coarse) {
          .aw-hero-accent { animation:none!important }
          .aw-campaign-rail { scroll-snap-type:x proximity }
          .aw-campaign-card { contain:layout paint }
          .aw-hero-bg { background-attachment:scroll }

          .aw-btn,.aw-mql,.aw-mqr,.aw-live {animation:none!important}
          .aw-mql,.aw-mqr {transform:none!important}
        }
        @media (prefers-reduced-motion:reduce) {
          .aw-btn,.aw-mql,.aw-mqr,.aw-live {animation:none!important}
        }
        .aw-glass-light{background:rgba(255,255,255,.93);border:1px solid rgba(14,165,233,.18)}
        .aw-badge{display:inline-block;font-family:var(--fd);font-size:.7rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#38bdf8;background:rgba(14,165,233,.1);border:1px solid rgba(14,165,233,.28);border-radius:999px;padding:4px 14px;margin-bottom:14px}
        .aw-badge-dk{color:#0369a1;background:rgba(14,165,233,.08);border-color:rgba(14,165,233,.22)}
        .aw-tab{border:1.5px solid rgba(14,165,233,.3);color:#93c5fd;border-radius:999px;font-family:var(--fd);font-weight:600;font-size:.8rem;padding:8px 18px;cursor:pointer;background:transparent;white-space:nowrap;transition:all .2s}
        .aw-tab:hover{background:rgba(14,165,233,.1)}
        .aw-tab.active{background:linear-gradient(135deg,#0284c7,#0ea5e9);border-color:transparent;color:#fff}
        .aw-input{background:#fff;border:1.5px solid #e2e8f0;border-radius:14px;padding:12px 16px;font-size:.875rem;color:#0f172a;width:100%;outline:none}
        .aw-input:focus{border-color:#0ea5e9;box-shadow:0 0 0 3px rgba(14,165,233,.15)}
        .aw-hero-bg{background:linear-gradient(135deg,#075A99 0%,#07558B 48%,#096379 100%)}
        .aw-hero-bg::before{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(12,30,49,.08) 0,rgba(12,30,49,.04) 260px,transparent 480px)}
        .aw-hero-bg .aw-btn{background:#65D9FF;color:#083451;font-weight:800;box-shadow:0 3px 0 rgba(0,25,49,.22),0 5px 12px rgba(0,25,49,.16)}
        .aw-hero-bg .aw-btn:hover{background:#8EE7FF}
        .aw-hero-bg .aw-btn-ol{background:#E4F7FF;border-color:#E4F7FF;color:#083451;font-weight:800;box-shadow:0 2px 0 rgba(0,25,49,.2),0 4px 9px rgba(0,25,49,.12)}
        .aw-hero-bg .aw-btn-ol:hover{background:#FFFFFF}
        .aw-hero-bg .aw-btn:active,.aw-hero-bg .aw-btn-ol:active{box-shadow:0 2px 5px rgba(0,25,65,.24);transform:translateY(1px)}
        @media (prefers-reduced-motion:reduce){.aw-hero-bg .aw-btn,.aw-hero-bg .aw-btn-ol{transition:none;transform:none}}
        .aw-home #services .aw-glass,.aw-home #how-it-works .aw-glass{background:#FFFFFF;border-color:#D8E6F5;box-shadow:0 4px 14px rgba(11,48,100,.05)}
        .aw-home #services .aw-tab{background:#FFFFFF;border-color:#CADCF0;color:#124B85;min-height:44px}
        .aw-home #services .aw-tab.active{background:#0754B8;color:#FFFFFF;border-color:#0754B8}
        .aw-home #services .aw-tab:focus-visible{outline-color:#0754B8}
        .aw-dots{background-image:radial-gradient(circle,#38bdf8 1px,transparent 1px);background-size:48px 48px}
        .aw-live{width:8px;height:8px;border-radius:50%;background:#4ade80;animation:aw-dot 2s ease-in-out infinite}
        .aw-mql{animation:aw-mql 42s linear infinite}.aw-mqr{animation:aw-mqr 48s linear infinite}
        .aw-mql:hover,.aw-mqr:hover{animation-play-state:paused}
        .aw-prog{background:linear-gradient(90deg,#0284c7,#22d3ee,#10b981)}
         .aw-hero-accent{height:4px;max-width:190px;border-radius:999px;background:#65D9FF;margin-bottom:18px}
        @media (prefers-reduced-motion:reduce){.aw-hero-accent{animation:none}}
        .aw-season-label{display:inline-flex;align-items:center;gap:8px;margin-bottom:12px;font-size:12px;font-weight:700;color:#bae6fd}
        @media (max-width:639px){
                  .aw-hero-bg .hero-h{font-size:clamp(1.9rem,8vw,2.7rem)}
                  /* Keep the actual short water price attached to its label at narrow screen widths. */
                  .aw-hero-bg .hero-price-line{font-size:clamp(1.25rem,6.85vw,2.6rem);letter-spacing:-.035em;white-space:nowrap}
                  .aw-hero-bg .hero-hi{font-size:clamp(1.75rem,7vw,2.6rem)}
                  /* Mobile LCP must paint from SSR HTML, not await Framer Motion hydration. */
                  .aw-hero-copy,.aw-hero-visual{opacity:1!important;transform:none!important}
                }
        @media (max-width:639px){
          .aw-hero-bg .hero-h.hero-acc{font-size:clamp(1.25rem,5.6vw,1.8rem)}
          .aw-hero-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.625rem}
          .aw-hero-actions>a{padding-inline:.625rem;flex-wrap:nowrap;text-align:center;line-height:1.2}
          .aw-hero-actions>a:first-child{grid-column:1/-1}
        }
        @media (max-width:339px){.aw-hero-actions{grid-template-columns:minmax(0,1fr)}}
        @media (max-width:359px){.aw-hero-bg .hero-price-line{white-space:normal}}
        .aw-campaign-rail{display:flex;gap:12px;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch;scrollbar-width:thin;padding:5px 2px 14px}
        .aw-campaign-card{flex:0 0 min(84vw,340px);scroll-snap-align:start;position:relative;isolation:isolate;overflow:hidden}
        .aw-campaign-spark{position:absolute;right:18px;top:10px;font-size:27px;pointer-events:none;opacity:.7}
        @keyframes aw-campaign-float{0%,100%{transform:translateY(0);opacity:.65}50%{transform:translateY(-7px);opacity:1}}
        @media (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference){.aw-campaign-spark{animation:aw-campaign-float 5s ease-in-out infinite}}
        @media (prefers-reduced-motion:reduce){.aw-campaign-spark{animation:none!important}}
        @media (hover:none) and (pointer:coarse){.aw-campaign-spark{animation:none!important}}
        @media(prefers-reduced-motion:reduce){.aw-mql,.aw-mqr,.aw-btn,.aw-live{animation:none}}
      `}</style>

      <div className="aw-home min-h-screen overflow-x-clip">

        {/* ═══ HERO ═══ */}
        <section className="aw-hero-bg relative min-h-screen flex flex-col overflow-x-clip">
          <div className="absolute inset-0 pointer-events-none aw-dots" style={{ opacity: 0.028 }} aria-hidden="true" />
          <div className="relative z-10 flex-1 flex items-center">
            <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-7 sm:py-16 lg:py-20 w-full">
              <div className="grid grid-cols-1 lg:grid-cols-[1.1fr,1fr] gap-7 lg:gap-12 items-center">

                <div className="aw-hero-copy">
                  <div className="hero-eyebrow" role="status"><span className="aw-live" aria-hidden="true" />{directoryState === 'ready' && LIVE_CITIES.length > 0 ? `Check live coverage in ${LIVE_CITY_NAMES}` : directoryState === 'loading' ? 'Checking current city coverage…' : 'Check availability for your address'}</div>
                  <h1 className="mb-4 sm:mb-6">
                    <span className="hero-hi block">शुद्ध पानी। <span className="hero-acc">सीधे आपके दरवाज़े तक।</span></span>
                    {/* Keep mobile heading line-height stable during initial pricing verification. */}
                    <span className="hero-h hero-price-line block mt-2">{pricingReady ? 'RO Water from ' : 'RO Water '}<span className="inline whitespace-nowrap" aria-live="polite">{pricingReady ? displayPrice(currentNormal) : 'Delivery'}</span></span>
                    <span className="hero-h block mt-1 hero-acc">Plumber &amp; Tank Cleaning too.</span>
                  </h1>
                  <p className="hero-sub mb-5 sm:mb-8">
                    Order 20L RO cans, book a plumber or schedule water tank cleaning. See the price before you confirm, and lock your price with a monthly plan.
                  </p>
                  <div className="aw-hero-actions flex flex-wrap gap-3 mb-6 sm:mb-8">
                    <BookingIntentLink href="/book?service=water_can" className="aw-btn px-7 py-3.5 text-sm sm:text-base"><ServiceGlyph service="water_can" /><span>Order Water</span></BookingIntentLink>
                    <BookingIntentLink href="/book?service=plumbing" className="aw-btn-ol px-6 py-3.5 text-sm sm:text-base"><ServiceGlyph service="plumbing" /><span>Book Plumber</span></BookingIntentLink>
                    <BookingIntentLink href="/book?service=tank_cleaning" className="aw-btn-ol px-6 py-3.5 text-sm sm:text-base"><ServiceGlyph service="tank_cleaning" /><span>Clean My Tank</span></BookingIntentLink>
                  </div>
                  <div className="aw-price-grid gap-3">
                    {[
                      [displayPrice(currentNormal), 'Normal RO · 20L'],
                      [displayPrice(currentChilled), 'Chilled RO · 20L'],
                      [`${MAX_LOCK}mo`, 'Price lock on plans'],
                      [displayPrice(currentTank), 'Tank cleaning from'],
                    ].map(([v, l], index) => (
                      <div key={l} className={`aw-price-card min-w-0 rounded-xl border border-white/25 bg-white/[0.12] px-4 py-3 ${(pricingReady || index === 2) && v.length <= 5 ? 'has-art' : ''}`}>
                        <div className={`flex min-h-7 items-center whitespace-nowrap font-black text-white ${!pricingReady && l !== 'Price lock on plans' ? 'text-sm' : 'text-xl'} relative`}><span className="aw-price-value relative z-10 min-w-0">{v}</span>{(pricingReady || index === 2) && v.length <= 5 && <span className="aw-price-art-slot pointer-events-none absolute hidden min-[320px]:block"><PriceCardArt index={index}/></span>}</div>
                        <div className="aw-price-label mt-1 text-xs text-blue-50">{l}</div>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 text-xs text-blue-100">Cash + UPI where available · Hindi &amp; English support</p>
                </div>

                <div className="aw-hero-visual flex flex-col gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { src: '/Can image.png', alt: '20 litre RO drinking water delivery', tag: '20L RO cans', priority: false, quality: 85, position: 'object-top' },
                      { src: '/Friendly Kitchen Water Service Team.png', alt: 'Illustrative scene of a water can being delivered at a doorstep', tag: 'How delivery works', priority: false, quality: 85, position: 'object-top' },
                      { src: '/mentinence image.png', alt: 'Illustrative plumbing and tank-care scene', tag: 'Plumbing & tanks', priority: false, quality: 75, position: 'object-center' },
                    ].map(im => (
                      <figure key={im.tag} className="relative overflow-hidden rounded-2xl border border-white/25 bg-white/[0.12]">
                        <div className="relative aspect-[4/3] w-full">
                          <Image src={im.src} alt={im.alt} fill priority={im.priority} quality={im.quality} sizes="(max-width:639px) calc(100vw - 40px), (max-width:1023px) 31vw, 16vw" className={`object-cover ${im.position}`} />
                        </div>
                        <figcaption className="px-3 py-2 text-xs font-semibold text-white">{im.tag}</figcaption>
                      </figure>
                    ))}
                  </div>

                  <div className="aw-glass p-5">
                    <p className="font-display text-sm font-bold text-white mb-3">Reasons to consider AuroTap</p>
                    <ul className="space-y-2.5">
                      {[pricingReady ? `Pay ₹${currentNormal} per 20L can, ₹${currentChilled} for chilled` : 'Live water prices are loading', `Recurring delivery options; eligibility and price locks are confirmed at booking`, pricingReady ? `Plumbing service estimates start from ₹${currentPlumbing}; verify any visit fee at checkout` : 'Plumbing charges are confirmed at checkout', pricingReady ? `Tank cleaning priced by size from ₹${currentTank}` : 'Tank cleaning prices depend on size and location'].map(i => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-blue-50"><span className="text-cyan-200 text-xs mt-1">◆</span>{i}</li>
                      ))}
                    </ul>
                    <Link href="#pricing" className="mt-4 inline-block text-sm font-bold text-white underline-offset-4 hover:underline">Calculate your savings →</Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="relative z-10"><Wave color="#f8fafc" /></div>
        </section>

        {/* Lightweight, swipeable seasonal merchandising: no timers, flashing lights, or layout-shifting carousels. */}
        <section aria-label="Explore AuroTap services" className="bg-slate-50 px-5 pt-7 pb-5 sm:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-extrabold text-slate-900 sm:text-xl">{season === 'festive' ? '✨ Festive season essentials' : season === 'summer' ? '☀️ Summer essentials' : season === 'winter' ? '❄️ Home care this season' : 'Discover AuroTap services'}</h2>
              <span className="text-xs text-slate-500">Swipe to explore →</span>
            </div>
            <div className="aw-campaign-rail" role="region" aria-label="Swipeable service highlights" tabIndex={0}>
              <BookingIntentLink href="/book?service=water_can" className="aw-campaign-card rounded-2xl bg-gradient-to-br from-blue-700 to-sky-700 p-5 text-white shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600">
                <span className="aw-campaign-spark" aria-hidden="true">💧</span>
                <p className="text-xs font-bold uppercase tracking-widest text-cyan-200">Everyday essential</p>
                <h3 className="mt-2 text-xl font-extrabold">RO water to your doorstep</h3>
                <p className="mt-2 max-w-[240px] text-sm text-sky-100">20L normal from {displayPrice(currentNormal)}. Confirm availability and final price at checkout.</p>
                <span className="mt-4 inline-block rounded-full bg-white px-4 py-2 text-xs font-bold text-sky-900">Order water →</span>
              </BookingIntentLink>
              <BookingIntentLink href="/book?service=plumbing" className="aw-campaign-card rounded-2xl bg-gradient-to-br from-indigo-700 to-violet-700 p-5 text-white shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
                <span className="aw-campaign-spark" aria-hidden="true">🔧</span>
                <p className="text-xs font-bold uppercase tracking-widest text-violet-200">Home maintenance</p>
                <h3 className="mt-2 text-xl font-extrabold">A plumber when you need one</h3>
                <p className="mt-2 max-w-[240px] text-sm text-indigo-100">Tell us the problem. Check serviceability and charges before confirming.</p>
                <span className="mt-4 inline-block rounded-full bg-white px-4 py-2 text-xs font-bold text-indigo-900">Find a plumber →</span>
              </BookingIntentLink>
              <BookingIntentLink href="/book?service=tank_cleaning" className="aw-campaign-card rounded-2xl bg-gradient-to-br from-emerald-700 to-teal-700 p-5 text-white shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600">
                <span className="aw-campaign-spark" aria-hidden="true">✨</span>
                <p className="text-xs font-bold uppercase tracking-widest text-teal-200">Seasonal home care</p>
                <h3 className="mt-2 text-xl font-extrabold">Refresh your water tank</h3>
                <p className="mt-2 max-w-[240px] text-sm text-emerald-100">Book a cleaning visit with transparent pricing and area checks.</p>
                <span className="mt-4 inline-block rounded-full bg-white px-4 py-2 text-xs font-bold text-emerald-900">Explore cleaning →</span>
              </BookingIntentLink>
            </div>
          </div>
        </section>

        {/* ═══ TRUST STRIP ═══ */}
        <section className="bg-slate-50 py-4 border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-5">
            <div className="flex flex-wrap justify-center gap-x-7 gap-y-2 text-xs font-semibold text-slate-600 sm:text-sm">
              {['💧 Water + plumbing + tank cleaning', '💳 Cash + UPI', '🧾 Clear order totals', '🗓️ Recurring delivery'].map(b => <span key={b}>{b}</span>)}
            </div>
            <p className="mx-auto mt-3 max-w-4xl text-center text-xs leading-relaxed text-slate-500 sm:text-sm">
              <span className="font-semibold text-slate-700">Service areas:</span> {LIVE_CITIES.map(c => c.name).join(' · ') || 'Check availability'} — exact PIN, service and partner availability are verified before booking.
            </p>
          </div>
        </section>

        {pricingReady ? <PricingSection normal={currentNormal} chilled={currentChilled} deliveryFee={currentDeliveryFee} plumberFee={currentPlumbing} tankFee={currentTank} /> : <section id="pricing" role="status" aria-live="polite" className="mx-auto max-w-5xl px-5 py-10"><div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200 motion-reduce:animate-none"/><div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">{[0,1,2,3].map(n=><div key={n} className="h-24 animate-pulse rounded-2xl bg-slate-200 motion-reduce:animate-none"/>)}</div>{pricingError && <button type="button" onClick={() => void refreshSettings()} className="mt-4 rounded-lg border border-slate-400 px-4 py-2 text-sm font-semibold">Retry live prices</button>}</section> }

        {/* ═══ SERVICES ═══ */}
        <section id="services" className="py-12 sm:py-16 relative bg-[#EAF4FF] overflow-hidden">
          <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
            <div className="text-center mb-10">
              <span className="aw-badge aw-badge-dk">What we offer</span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">Water first. Plumbing and tank care when you need them.</h2>
            </div>
            <div className="flex justify-center gap-2 flex-wrap mb-8" role="tablist">
              {liveServices.map((x, i) => (
                <button key={x.title} type="button" role="tab" aria-selected={svc === i} onClick={() => setSvc(i)} className={`aw-tab ${svc === i ? 'active' : ''}`}>{x.icon} {x.title}</button>
              ))}
            </div>
              <div key={svc} className="aw-glass max-w-3xl mx-auto p-8 sm:p-10" role="tabpanel">
                <div className="flex flex-col sm:flex-row items-start gap-6">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0" style={{ background: `${s.accent}22`, border: `1.5px solid ${s.accent}55` }}>{s.icon}</div>
                  <div className="flex-1">
                    <div className="flex items-center flex-wrap gap-2 mb-2">
                      <h3 className="font-display text-xl font-extrabold text-slate-900">{s.title}</h3>
                      <span className="rounded-full text-xs font-bold px-3 py-0.5 border" style={{ background: `${s.accent}22`, borderColor: `${s.accent}55`, color: '#124B85' }}>{s.badge}</span>
                    </div>
                    <p className="text-slate-700 mb-5">{s.body}</p>
                    <div className="flex flex-wrap gap-2 mb-6">
                      {s.features.map(f => <span key={f} className="text-xs font-semibold rounded-full border border-emerald-200 bg-emerald-50 text-emerald-800 px-3 py-1">✓ {f}</span>)}
                    </div>
                    <BookingIntentLink href={s.href} className="aw-btn px-7 py-3 text-sm">{s.cta} →</BookingIntentLink>
                  </div>
                </div>
              </div>
          </div>
        </section>

        {/* ═══ WHY ═══ */}
        <section className="bg-slate-50 py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
            <div className="text-center mb-10"><span className="aw-badge aw-badge-dk">Our promise</span><h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">Why AuroTap</h2></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {WHY.map(f => (
                <div key={f.t} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl mb-4" style={{ background: `${f.c}14` }}>{f.icon}</div>
                  <h3 className="font-display font-extrabold text-slate-900 mb-2">{f.t}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{f.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ CITIES (local SEO) ═══ */}
        <section id="areas" className="bg-white py-16">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="text-center mb-10">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">Water delivery, plumber &amp; tank cleaning near you</h2>
              <p className="mt-2 text-slate-600 text-sm max-w-2xl mx-auto" role="status">{coverageMessage}</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {LIVE_CITIES.map(c => (
                <div key={c.slug} className="rounded-3xl border border-slate-100 bg-slate-50 p-6">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-extrabold text-slate-900">📍 {c.name}</h3>
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">Live</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">Check coverage for your exact address in {c.name}. Availability depends on approved zones, service type and eligible partners.</p>
                  <BookingIntentLink href={`/book?service=water_can&city=${c.slug}`} className="mt-4 inline-block text-sm font-bold text-sky-700 hover:underline">Order in {c.name} →</BookingIntentLink>
                </div>
              ))}
            </div>
            {PILOT_CITIES.length > 0 && <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {PILOT_CITIES.map(city => <div key={city.slug} className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-extrabold text-slate-900">📍 {city.name}</h3>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">Coming soon</span>
                </div>
                <p className="mt-2 text-sm text-slate-700">{city.name} is being prepared. Join the waitlist and check back for verified service coverage.</p>
                <Link href="/service-areas" className="mt-3 inline-flex min-h-11 items-center text-sm font-bold text-amber-900 hover:underline">View service area updates →</Link>
              </div>)}
            </div>}
            <div className="grid sm:grid-cols-3 gap-4 mt-5">
              {PIN_CITIES.map(c => (
                <div key={c.slug} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-extrabold text-slate-900">📍 {c.name}</h3>
                    <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">Waitlist</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-600">This city is on our waitlist. Availability has not been enabled.</p>
                  <Link href="/service-areas" className="mt-3 inline-block text-sm font-bold text-sky-700 hover:underline">Join the waitlist →</Link>
                </div>
              ))}
            </div>
            <p className="mt-6 text-center text-xs text-slate-500">{directoryState === 'ready' ? `Not listed? Request your area: ${directoryCities.length} cities in the directory.` : <Link href="/service-areas" className="underline">Check coverage or request your area →</Link>}</p>
          </div>
        </section>

        {/* ═══ ROLES ═══ */}
        <section className="bg-slate-50 py-16">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
            <div className="text-center mb-10"><span className="aw-badge aw-badge-dk">Choose your role</span><h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">Customer or partner, start here</h2></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {ROLES.map(r => (
                <div key={r.title} className="bg-white rounded-3xl p-7 border border-slate-100 shadow-sm flex flex-col">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${r.g} flex items-center justify-center text-2xl mb-5`}>{r.icon}</div>
                  <h3 className="font-display text-lg font-extrabold text-slate-900 mb-4 flex-1">{r.title}</h3>
                  <ul className="space-y-2 mb-6">{r.perks.map(p => <li key={p} className="text-sm text-slate-700"><span className="text-emerald-500 font-bold">✓</span> {p}</li>)}</ul>
                  <Link href={r.href} className={`inline-flex justify-center w-full rounded-2xl bg-gradient-to-r ${r.g} text-white px-6 py-3.5 text-sm font-bold font-display hover:opacity-90`}>{r.cta}</Link>
                </div>
              ))}
            </div>
            <p className="mt-6 text-center text-sm text-slate-500">Supplier and technician access may require approval and verification.</p>
          </div>
        </section>

        {/* ═══ WHO WE SERVE ═══ */}
        <section className="bg-white py-14">
          <div className="max-w-5xl mx-auto px-5 text-center">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mb-8">Who we serve</h2>
            <div className="flex flex-wrap justify-center gap-3">
              {SERVE.map(i => <span key={i} className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700">{i}</span>)}
            </div>
          </div>
        </section>

        {/* Show real, consented order-backed testimonials only. Until then, show
            the actual customer journey rather than empty review marquees. */}
        {TRUST_REVIEWS.length > 0 ? (
          <section aria-labelledby="verified-feedback-heading" className="bg-slate-50 py-14 overflow-hidden">
            <div className="text-center mb-8 px-5">
              <h2 id="verified-feedback-heading" className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">Customer feedback</h2>
              <p className="text-slate-500 mt-2 text-sm">Reviews supplied by customers after service.</p>
            </div>
            <div className="space-y-4">
              <div className="overflow-hidden"><div className="flex gap-4 aw-mql">{left.map((r, i) => <ReviewCard key={`L${i}`} r={r} />)}</div></div>
              <div className="overflow-hidden"><div className="flex gap-4 aw-mqr">{right.map((r, i) => <ReviewCard key={`R${i}`} r={r} />)}</div></div>
            </div>
          </section>
        ) : (
          <section aria-labelledby="customer-confidence-heading" className="bg-slate-50 py-12">
            <div className="mx-auto max-w-6xl px-5 sm:px-8">
              <h2 id="customer-confidence-heading" className="text-center font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">Know what happens before you order</h2>
              <p className="mx-auto mt-2 max-w-2xl text-center text-sm leading-6 text-slate-600">We show you available services, checkout totals and order progress. Availability depends on your address and active service providers.</p>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {[
                  { title: 'Address check first', body: 'Confirm the exact PIN, landmark and available service area before booking.' },
                  { title: 'Review the final total', body: 'See applicable fees and taxes at checkout before you confirm payment.' },
                  { title: 'Follow the order', body: 'Check assignment and progress in your account; reach support if anything looks incorrect.' },
                ].map(step => (
                  <div key={step.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h3 className="font-bold text-slate-900">{step.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{step.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ═══ HOW IT WORKS ═══ */}
        <section id="how-it-works" className="py-12 sm:py-16 relative bg-[#EAF4FF]">
          <div className="max-w-5xl mx-auto px-5 sm:px-8">
            <div className="text-center mb-10"><span className="aw-badge aw-badge-dk">Simple process</span><h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">How it works</h2></div>
            <ol className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {STEPS.map((x, i) => (
                <li key={x.t} className="aw-glass flex flex-col items-center text-center p-7">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-400 flex items-center justify-center text-2xl mb-4">{x.icon}</div>
                  <h3 className="font-display text-base font-extrabold text-slate-900 mb-2">{i + 1}. {x.t}</h3>
                  <p className="text-sm text-slate-700 leading-relaxed">{x.b}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Discoverable editorial guidance. Keep articles independent of promotions. */}
        <section aria-labelledby="home-guides-heading" className="bg-white py-12 sm:py-16">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-cyan-700">AuroTap guides</p>
                <h2 id="home-guides-heading" className="mt-2 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">Water delivery & home care tips</h2>
                <p className="mt-2 max-w-2xl text-sm text-slate-600">Practical information, no exaggerated claims or fake offers.</p>
              </div>
              <Link href="/blog" className="inline-flex min-h-11 items-center rounded-xl border border-cyan-700 px-4 text-sm font-bold text-cyan-800 hover:bg-cyan-50">Read all guides →</Link>
            </div>
            <article className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-cyan-700">Water delivery</p>
              <h3 className="mt-2 text-xl font-bold text-slate-900"><Link href="/blog/how-to-check-20-litre-water-can-delivery" className="hover:underline">How to check 20-litre drinking water delivery near you</Link></h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">Check PIN code coverage, delivery availability and the final order total before confirming.</p>
              <Link href="/blog/how-to-check-20-litre-water-can-delivery" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-cyan-800 hover:underline">Read the guide →</Link>
            </article>
          </div>
        </section>

        <section aria-labelledby="live-pricing-notice" className="bg-cyan-50 px-5 py-6 text-slate-900">
          <div className="mx-auto max-w-6xl rounded-2xl border border-cyan-200 bg-white p-5 sm:p-6">
            <h2 id="live-pricing-notice" className="text-lg font-extrabold">Current prices & extra fees</h2>
            <p className="mt-2 text-sm leading-6">Normal RO from {displayPrice(currentNormal)} · Chilled RO from {displayPrice(currentChilled)}. {pricingReady ? <>Handling: ₹{currentHandlingFee}; delivery: ₹{currentDeliveryFee}; emergency delivery: ₹{currentEmergencyFee + currentSurgeFee}.</> : 'Published fees are loading.'} Some fees apply only to eligible services or emergency bookings.</p>
            <p className="mt-2 text-xs leading-5 text-slate-600">Prices reflect published platform settings and may differ by city, service, quantity or scheduled change. The final server-calculated total before confirmation is authoritative.</p>
            <Link href="/pricing" className="mt-3 inline-flex min-h-11 items-center font-bold text-cyan-800 hover:underline">See full pricing & availability →</Link>
          </div>
        </section>

        {/* ═══ FAQ (matches FAQPage JSON-LD) ═══ */}
        <section id="faq" className="bg-slate-50 py-16">
          <div className="max-w-3xl mx-auto px-5 sm:px-8">
            <h2 className="font-display text-3xl font-extrabold text-slate-900 text-center mb-8">Frequently asked questions</h2>
            <div className="space-y-3">
              {[...(pricingReady ? pricingFaqs(settings) : []), ...FAQS.slice(4)].map((f, i) => (
                <div key={f.q} className="rounded-2xl bg-white border border-slate-100 shadow-sm">
                  <h3>
                    <button type="button" onClick={() => setOpenFaq(openFaq === i ? null : i)} aria-expanded={openFaq === i}
                      className="w-full flex justify-between items-center gap-4 text-left px-5 py-4 font-display font-bold text-slate-900">
                      {f.q}<span aria-hidden="true" className="text-sky-600">{openFaq === i ? '−' : '+'}</span>
                    </button>
                  </h3>
                  {openFaq === i && <p className="px-5 pb-4 text-sm text-slate-600 leading-relaxed">{f.a}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ FOUNDING MEMBERS ═══ */}
        <section className="bg-white py-16">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 grid lg:grid-cols-[1.3fr,1fr] gap-10 items-center">
            <div>
              <span className="inline-block rounded-full bg-amber-50 border border-amber-200 px-4 py-1.5 mb-5 text-xs font-bold text-amber-700">🔥 Limited spots</span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3 leading-tight">Join our first 100 founding members</h2>
              <p className="text-slate-600 mb-5">पहले 100 customers में शामिल हों और प्रायोरिटी सर्विस पाएं।</p>
              <ul className="space-y-2.5 mb-6 text-sm text-slate-700">
                {['Eligible offers shown before checkout', 'Welcome offers when eligible', 'Direct WhatsApp support with the core team'].map(t => <li key={t}>✓ {t}</li>)}
              </ul>
              {founding ? (
                <>
                  <div className="mb-2 flex justify-between text-sm font-semibold"><span className="text-slate-700">{claimed} of 100 claimed</span><span className="text-sky-600">{100 - claimed} remaining</span></div>
                  <div className="h-3 w-full rounded-full bg-slate-200 overflow-hidden mb-2"><div className="h-full rounded-full aw-prog transition-[width] duration-700" style={{ width: `${claimed}%` }} /></div>
                </>
              ) : <p className="text-sm text-slate-500 mb-3">Availability is confirmed when you submit your request.</p>}
              <p className="text-xs text-slate-600">We&apos;ll confirm your spot by SMS/WhatsApp within 24 hours.</p>
            </div>
            <div className="aw-glass-light rounded-3xl p-7 shadow-xl">
              <h3 className="font-display text-xl font-extrabold text-slate-900 mb-5">Reserve your spot</h3>
              <form onSubmit={submit} className="space-y-4" noValidate>
                <div>
                  <label htmlFor="f-name" className="block text-xs font-bold text-slate-600 mb-1.5">Full name</label>
                  <input id="f-name" type="text" value={name} onChange={e => setName(e.target.value)} className="aw-input" placeholder="e.g. Arjun Singh" autoComplete="name" required />
                </div>
                <div>
                  <label htmlFor="f-phone" className="block text-xs font-bold text-slate-600 mb-1.5">Phone (WhatsApp)</label>
                  <input id="f-phone" type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="aw-input" placeholder="10-digit Indian mobile" autoComplete="tel" inputMode="tel" required />
                </div>
                <button type="submit" disabled={busy} className="aw-btn w-full justify-center py-3.5 text-sm" style={{ borderRadius: 14 }}>{busy ? '⏳ Saving…' : 'Join the first 100 →'}</button>
                  {msg && <p key="m" role="status" className={`text-sm text-center font-medium ${msg.includes('Welcome') ? 'text-emerald-700' : 'text-red-700'}`}>{msg}</p>}
              </form>
            </div>
          </div>
        </section>

        {/* ═══ EARN ═══ */}
        <div className="bg-white"><Wave flip color="var(--navy)" /></div>
        <section className="py-16 relative" style={{ background: 'var(--navy)' }}>
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="text-center mb-10"><span className="aw-badge">Partner with us</span><h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">Earn with AuroTap</h2></div>
            <div className="grid md:grid-cols-2 gap-5">
              {[
                { i: '🚚', t: 'Supply water', d: 'Use your vehicle and local routes to deliver cans. We bring the customers; you focus on timely delivery. Earnings depend on your area and order volume.', h: '/register/pro?type=supplier', c: 'from-emerald-500 to-teal-400', b: 'rgba(16,185,129,.3)' },
                { i: '🔧', t: 'Plumbing & tank cleaning', d: 'Get regular jobs for repairs, fittings and tank cleaning with transparent pricing and UPI payments. Earnings depend on jobs completed.', h: '/register/pro?type=technician', c: 'from-sky-500 to-cyan-400', b: 'rgba(14,165,233,.3)' },
              ].map(x => (
                <div key={x.t} className="rounded-3xl p-7" style={{ border: `1.5px solid ${x.b}`, background: 'rgba(255,255,255,.04)' }}>
                  <div className="text-3xl mb-3">{x.i}</div>
                  <h3 className="font-display text-lg font-extrabold text-white mb-2">{x.t}</h3>
                  <p className="text-sm text-blue-100 mb-5 leading-relaxed">{x.d}</p>
                  <Link href={x.h} className={`inline-flex rounded-full bg-gradient-to-r ${x.c} text-white px-6 py-3 text-sm font-bold font-display hover:opacity-90`}>Apply now →</Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ FINAL CTA ═══ */}
        <section className="relative overflow-hidden pt-16 pb-8 sm:pt-20" style={{ background: 'linear-gradient(180deg,var(--navy) 0%,var(--navy) 45%,#08111F 100%)' }}>
          <div className="relative max-w-4xl mx-auto px-5 sm:px-8 text-center">
            <span className="aw-badge">Get started today</span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight mb-5">Water shouldn&apos;t be a daily headache.</h2>
            <p className="text-base sm:text-lg text-blue-100 mb-8 max-w-2xl mx-auto leading-relaxed">Cans filled, taps fixed, tanks cleaned. One platform, clear prices, price-locked monthly plans.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <BookingIntentLink href="/book" className="aw-btn px-8 py-4 text-base">💧 Start in 30 seconds →</BookingIntentLink>
              <Link href="#pricing" className="aw-btn-ol px-8 py-4 text-base">See pricing &amp; savings</Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

