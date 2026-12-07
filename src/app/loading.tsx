/**
 * src/app/loading.tsx
 *
 * Instant loading UI for route changes and first load.
 *
 * WHY IT IS BUILT THIS WAY
 * ─────────────────────────
 * 1. Server Component, zero JavaScript.
 *    It paints with the first HTML bytes. No hydration, no client effects,
 *    no matchMedia: reduced motion is handled in CSS.
 *
 * 2. Delayed reveal (anti-flash).
 *    Nothing is visible for the first REVEAL_DELAY. Fast navigations finish
 *    before that, so the user never sees a flicker. Slow ones get feedback
 *    right after. (Pure CSS: animation-delay.)
 *
 * 3. Top progress bar + page skeleton.
 *    The bar says "something is happening". The skeleton shows the shape of
 *    the page, which feels faster than a spinner. The header and footer from
 *    RootChrome stay on screen, so moving between pages feels instant.
 *
 * 4. Compositor-only animation.
 *    Only `transform` and `opacity` are animated (GPU, no layout, no paint
 *    storms). No blur filters, no gradients on large areas, no images beyond
 *    one tiny SVG. Smooth even on low-end Android.
 *
 * 5. Slow-network helper.
 *    After SLOW_HINT_AFTER a short message appears. Nobody is left staring at
 *    a skeleton wondering if the app is stuck. (Pure CSS timer.)
 *
 * 6. Accessible and future proof.
 *    role="status" + sr-only text, reduced-motion respected, forced-colors
 *    (high contrast) supported, safe-area aware, all colours are CSS
 *    variables (add a dark block later without touching the markup), and the
 *    brand name comes from one env var.
 *
 * TUNING: change the two values below (REVEAL_DELAY, SLOW_HINT_AFTER).
 */

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME?.trim() || 'AuroTap';

const REVEAL_DELAY = '220ms'; // nothing shows before this (prevents flicker)
const SLOW_HINT_AFTER = '4s'; // "taking longer than usual" message

const loadingCss = `
.al-root{
  --al-base:#E2E8F0;
  --al-shine:rgba(255,255,255,.65);
  --al-accent-a:#0284C7;
  --al-accent-b:#2563EB;
  animation:al-reveal .2s ease-out ${REVEAL_DELAY} both;
}

/* Keep loading content compact so route changes never resemble a second splash. */
.al-root { contain:layout style; }
@media (prefers-reduced-motion:reduce){.al-root{animation-duration:.01ms}}

/* ── Progress bar (top of screen) ── */
.al-bar{
  position:fixed;left:0;right:0;top:env(safe-area-inset-top,0px);
  height:3px;overflow:hidden;pointer-events:none;z-index:99990;
}
.al-bar::before{
  content:"";position:absolute;top:0;bottom:0;left:0;width:40%;
  background:linear-gradient(90deg,transparent,var(--al-accent-a),var(--al-accent-b),transparent);
  transform:translateX(-100%);will-change:transform;
  animation:al-slide 1.3s cubic-bezier(.4,0,.2,1) infinite;
}

/* ── Skeleton blocks with a light sweep ── */
.al-skel{position:relative;overflow:hidden;background:var(--al-base)}
.al-skel::after{
  content:"";position:absolute;inset:0;
  background:linear-gradient(90deg,transparent,var(--al-shine),transparent);
  transform:translateX(-100%);will-change:transform;
  animation:al-shimmer 1.4s ease-in-out infinite;
}

/* ── Slow-network message ── */
.al-slow{animation:al-reveal .3s ease-out ${SLOW_HINT_AFTER} both}

@keyframes al-reveal{from{opacity:0;visibility:hidden}to{opacity:1;visibility:visible}}
@keyframes al-slide{from{transform:translateX(-100%)}to{transform:translateX(250%)}}
@keyframes al-shimmer{to{transform:translateX(100%)}}

@media (prefers-reduced-motion:reduce){
  .al-bar::before{animation:none;width:100%;transform:none;opacity:.35}
  .al-skel::after{animation:none;display:none}
}

@media (forced-colors:active){
  .al-skel{background:Canvas;outline:1px solid GrayText}
  .al-bar::before{background:Highlight}
}
`;

function Skel({ className }: { className: string }) {
  return <div aria-hidden="true" className={`al-skel ${className}`} />;
}

export default function Loading() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: loadingCss }} />

      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className="al-root mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-5 sm:gap-6 sm:px-6 sm:py-8"
      >
        <span className="sr-only">Opening {APP_NAME} — water delivery and home services…</span>

        <div className="al-bar" aria-hidden="true" />

        {/* Route skeleton only — no repeat of the native launch logo. */}
        <div className="space-y-2.5" aria-hidden="true">
          <Skel className="h-6 w-44 rounded-lg sm:h-7 sm:w-60" />
          <Skel className="h-4 w-full max-w-sm rounded-md" />
        </div>

        {/* Main feature block */}
        <Skel className="h-44 rounded-3xl sm:h-56" />

        {/* Service tiles */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <Skel className="h-28 rounded-2xl sm:h-32" />
          <Skel className="h-28 rounded-2xl sm:h-32" />
          <Skel className="h-28 rounded-2xl sm:h-32" />
          <Skel className="h-28 rounded-2xl sm:h-32" />
        </div>

        {/* Primary action */}
        <Skel className="h-12 w-full rounded-2xl sm:max-w-xs" />

        {/* Appears only if loading is slow */}
        <p className="al-slow mt-auto pt-2 text-center text-sm text-slate-500">
          Still opening your page. You can retry if your connection is interrupted.
        </p>
      </div>
    </>
  );
}









// 'use client';
