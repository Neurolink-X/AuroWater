'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Link, { useLinkStatus } from 'next/link';
import { Home, LayoutGrid, CalendarPlus, ClipboardList, UserRound } from 'lucide-react';

// Public chrome must not eagerly ship to customer/supplier/technician/admin routes.
// Keep SSR enabled so public navigation and footer are rendered on first paint.
const Header = dynamic(() => import('@/components/layout/Header'));
const Footer = dynamic(() => import('@/components/layout/Footer'));
const WhatsAppFAB = dynamic(() => import('@/components/ui/WhatsAppFAB'));

const CHROME_EXCLUDE_PREFIXES = [
  '/admin',
  '/technician',
  '/supplier',
  '/auth',
  '/customer',
  '/dashboard',
  '/plumber',
  '/seller',
  '/agent',
  '/settings',
  '/login',
  '/register',
];

// Next's pending state gives immediate tap feedback without extra timers or a global loader.
function QuickNavLabel({ label }: { label: string }) {
  const { pending } = useLinkStatus();
  return <span aria-live="polite" className={pending ? 'max-w-full break-words text-blue-700' : 'max-w-full break-words'}>{pending ? 'Opening…' : label}</span>;
}

// Invoked only by navigation intent events, not during React rendering.
const warmedPublicRoutes = new Map<string, number>();
function warmPublicRoute(href: string, pathname: string | null, prefetch: (href: string) => void) {
  if (href === pathname || !['/', '/services', '/book'].includes(href)) return;
  const now = Date.now();
  if (now - (warmedPublicRoutes.get(href) ?? 0) < 30_000) return;
  warmedPublicRoutes.set(href, now);
  try { prefetch(href); } catch { /* native Link navigation still works */ }
}

export default function RootChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const suppressChrome = CHROME_EXCLUDE_PREFIXES.some((prefix) => pathname?.startsWith(prefix));

  if (suppressChrome) {
    return <main style={{ minHeight: '100vh' }}>{children}</main>;
  }

  // The footer transition should inherit the actual background at the end
  // of each public route. Avoid a large decorative divider or a hard cut.
  const showBottomNav = pathname === '/' || pathname === '/services' || pathname?.startsWith('/services/');
  const previousBackground =
    pathname === '/' ? '#08111F' :
    pathname?.startsWith('/service-areas') ? '#f1f5f9' :
    pathname?.startsWith('/water-delivery') ? '#ffffff' :
    '#f8fafc';

  return (
    <div className={`flex min-h-screen flex-col bg-slate-50 ${showBottomNav ? 'pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0' : ''}`}
      style={{ '--footer-prev-bg': previousBackground } as React.CSSProperties}>
      <Header />
      <main className="flex-1 pt-16">{children}</main>
      <Footer />
      <WhatsAppFAB />
      {showBottomNav && <nav aria-label="Quick navigation" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-slate-200 bg-white pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] md:hidden">
        {[
          {href:'/',label:'Home',Icon:Home,active:pathname==='/'},
          {href:'/services',label:'Services',Icon:LayoutGrid,active:pathname?.startsWith('/services')},
          {href:'/book',label:'Book',Icon:CalendarPlus,active:false},
          {href:'/customer/history',label:'Orders',Icon:ClipboardList,active:false},
          {href:'/customer/account',label:'Account',Icon:UserRound,active:false},
        ].map(({href,label,Icon,active})=><Link key={href} href={href} prefetch={false} onPointerEnter={()=>warmPublicRoute(href,pathname,href=>router.prefetch(href))} onFocus={()=>warmPublicRoute(href,pathname,href=>router.prefetch(href))} onTouchStart={()=>warmPublicRoute(href,pathname,href=>router.prefetch(href))} aria-current={active?'page':undefined} className={`flex min-w-0 min-h-16 flex-col items-center justify-center gap-1 px-0.5 text-center text-[11px] leading-tight font-semibold focus-visible:outline-2 focus-visible:outline-blue-700 active:bg-blue-50 ${active?'text-[#0754B8]':'text-slate-600'}`}><Icon size={21} aria-hidden="true"/><QuickNavLabel label={label}/></Link>)}
      </nav>}
    </div>
  );
}
