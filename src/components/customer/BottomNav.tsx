'use client';

import type React from 'react';
import { useRef, useState, useEffect } from 'react';
import Link, { useLinkStatus } from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getSessionFromStorage } from '@/hooks/useAuth';
import { Home, LayoutGrid, CalendarPlus, ClipboardList, UserRound } from 'lucide-react';

type NavKey = 'home' | 'services' | 'order' | 'track' | 'account';
const warmedPublicRoutes = new Map<string, number>();
function warmPublicRoute(href: string, pathname: string | null, prefetch: (href: string) => void) {
  if (href === pathname) return;
  const publicRoute = ['/', '/services', '/book'].includes(href);
  const customerRoute = ['/customer/history', '/customer/account'].includes(href);
  if (!publicRoute) {
    if (!customerRoute) return;
    // Intent-only warming of authenticated route shells, never account API data.
    const session = getSessionFromStorage();
    if (!session?.loggedIn || session.role !== 'customer' || !session.userId) return;
  }
  const now = Date.now();
  if (now - (warmedPublicRoutes.get(href) ?? 0) < 30_000) return;
  if (typeof navigator !== 'undefined' && (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection?.saveData) return;
  warmedPublicRoutes.set(href, now);
  try { prefetch(href); } catch { /* native Link still works */ }
}
function QuickNavLabel({ label }: { label: string }) {
  const { pending } = useLinkStatus();
  return <span aria-live="polite" className={pending ? 'max-w-full break-words text-blue-700' : 'max-w-full break-words'}>{pending ? 'Opening…' : label}</span>;
}

/** Public and private customers share the same Home/Services/Book/Orders/Account map.
 * Public desktop keeps its full header; private desktop keeps its existing floating bar.
 * Booking has its own controls; role dashboards never mount the public bar.
 */
export default function BottomNav({ activeOrderId, publicMode = false, ordersListMode = false }: { activeOrderId?: string | null; publicMode?: boolean; ordersListMode?: boolean } = {}) {
  const pathname = usePathname() ?? '';
  const router = useRouter();
  const [pending, setPending] = useState<{ key: NavKey; origin: string } | null>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
  }, []);
  const onNavigate = (event: React.MouseEvent<HTMLAnchorElement>, key: NavKey, active: boolean) => {
    if (active || event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    setPending({ key, origin: pathname });
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setPending(null), 8000);
  };
  // Restore the direct tracking shortcut for a known active order, keeping the shared five-tab layout.
  const trackingHref = !publicMode && !ordersListMode && activeOrderId ? `/customer/track/${encodeURIComponent(activeOrderId)}` : null;
  const ordersActive = pathname.startsWith('/customer/track/') || pathname === '/customer/history';
  const items = [
    {key:'home' as const,href:'/',label:'Home',Icon:Home,active:pathname==='/'},
    {key:'services' as const,href:'/services',label:'Services',Icon:LayoutGrid,active:pathname==='/services'||pathname.startsWith('/services/')},
    {key:'order' as const,href:'/book',label:'Book',Icon:CalendarPlus,active:pathname==='/book'},
    {key:'track' as const,href:trackingHref ?? '/customer/history',label:trackingHref ? 'Track' : 'Orders',Icon:ClipboardList,active:ordersActive,badge:Boolean(activeOrderId)},
    {key:'account' as const,href:'/customer/account',label:'Account',Icon:UserRound,active:pathname.startsWith('/customer/')&&!ordersActive},
  ];
  return (
    <nav aria-label={publicMode ? 'Quick navigation' : 'Customer navigation'}
      className={`fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-slate-200 bg-white pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] ${publicMode ? 'md:hidden' : 'md:inset-x-auto md:bottom-4 md:left-1/2 md:w-[min(480px,calc(100%_-_2rem))] md:-translate-x-1/2 md:rounded-2xl md:border md:shadow-xl'}`}>
      {items.map(it => {
        const {href,Icon,active}=it;
        const opening = href !== pathname && pending?.key === it.key && pending.origin === pathname;
        return <Link key={href} href={href} prefetch={false}
          onPointerEnter={()=>warmPublicRoute(href,pathname,href=>router.prefetch(href))}
          onFocus={()=>warmPublicRoute(href,pathname,href=>router.prefetch(href))}
          onTouchStart={()=>warmPublicRoute(href,pathname,href=>router.prefetch(href))}
          onClick={event=>onNavigate(event,it.key,href === pathname)}
          aria-current={active?'page':undefined} aria-busy={opening}
          className={`relative flex min-w-0 min-h-16 flex-col items-center justify-center gap-1 px-0.5 text-center text-[11px] leading-tight font-semibold hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-700 active:bg-blue-50 ${active?'text-[#0754B8]':'text-slate-600'}`}>
          <span className="relative">{opening ? <span className="block h-5 w-5 animate-spin rounded-full border-2 border-sky-700 border-t-transparent motion-reduce:animate-none" aria-hidden="true"/> : <Icon size={21} aria-hidden="true"/>}{it.badge && <span className="absolute -right-1 -top-0.5 size-2.5 rounded-full border-2 border-white bg-emerald-500" aria-label="Active order"/>}</span>
          {opening ? <span aria-live="polite" className="max-w-full break-words text-blue-700">{opening ? 'Opening…' : it.label}</span> : <QuickNavLabel label={it.label}/>}
          {active && <span aria-hidden="true" className="absolute top-0 h-[3px] w-8 rounded-b-full bg-sky-600"/>}
        </Link>;
      })}
    </nav>
  );
}

// 'use client';

// import type React from 'react';
// import Link from 'next/link';
// import { usePathname } from 'next/navigation';

// type NavItem = {
//   key: 'home' | 'order' | 'track' | 'account';
//   label: string;
//   href: string;
//   icon: (active: boolean) => React.ReactElement;
//   isActive: (pathname: string) => boolean;
// };

// function IconHome({ active }: { active: boolean }) {
//   return (
//     <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
//       <path
//         d="M3 10.5L12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1v-10.5z"
//         stroke={active ? '#2563EB' : '#9CA3AF'}
//         strokeWidth="2"
//         strokeLinejoin="round"
//       />
//     </svg>
//   );
// }

// function IconBag({ active }: { active: boolean }) {
//   return (
//     <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
//       <path
//         d="M7 7V6a5 5 0 0 1 10 0v1"
//         stroke={active ? '#2563EB' : '#9CA3AF'}
//         strokeWidth="2"
//         strokeLinecap="round"
//       />
//       <path
//         d="M6 7h12l1 14H5L6 7z"
//         stroke={active ? '#2563EB' : '#9CA3AF'}
//         strokeWidth="2"
//         strokeLinejoin="round"
//       />
//     </svg>
//   );
// }

// function IconPin({ active }: { active: boolean }) {
//   return (
//     <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
//       <path
//         d="M12 22s7-5.2 7-12a7 7 0 0 0-14 0c0 6.8 7 12 7 12z"
//         stroke={active ? '#2563EB' : '#9CA3AF'}
//         strokeWidth="2"
//         strokeLinejoin="round"
//       />
//       <circle cx="12" cy="10" r="2.5" stroke={active ? '#2563EB' : '#9CA3AF'} strokeWidth="2" />
//     </svg>
//   );
// }

// function IconUser({ active }: { active: boolean }) {
//   return (
//     <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
//       <path
//         d="M20 21a8 8 0 0 0-16 0"
//         stroke={active ? '#2563EB' : '#9CA3AF'}
//         strokeWidth="2"
//         strokeLinecap="round"
//       />
//       <circle cx="12" cy="8" r="4" stroke={active ? '#2563EB' : '#9CA3AF'} strokeWidth="2" />
//     </svg>
//   );
// }

// export default function BottomNav({ activeOrderId }: { activeOrderId?: string | null } = {}) {
//   const pathname = usePathname() ?? '';

//   const items: NavItem[] = [
//     {
//       key: 'home',
//       label: 'Home',
//       href: '/customer/home',
//       icon: (active) => <IconHome active={active} />,
//       isActive: (p) => p === '/customer/home',
//     },
//     {
//       key: 'order',
//       label: 'Order',
//       href: '/book',
//       icon: (active) => <IconBag active={active} />,
//       isActive: (p) => p.startsWith('/book'),
//     },
//     {
//       key: 'track',
//       label: 'Track',
//       href: activeOrderId ? `/customer/track/${activeOrderId}` : '/customer/history',
//       icon: (active) => <IconPin active={active} />,
//       isActive: (p) => p.startsWith('/customer/track') || p.startsWith('/customer/history'),
//     },
//     {
//       key: 'account',
//       label: 'Account',
//       href: '/customer/account',
//       icon: (active) => <IconUser active={active} />,
//       isActive: (p) => p.startsWith('/customer/account'),
//     },
//   ];

//   return (
//     <nav className="fixed left-0 right-0 bottom-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200">
//       <div
//         className="mx-auto max-w-3xl"
//         style={{
//           height: 64,
//           paddingBottom: 'env(safe-area-inset-bottom)',
//         }}
//       >
//         <div className="h-full grid grid-cols-4">
//           {items.map((it) => {
//             const active = it.isActive(pathname);
//             return (
//               <Link
//                 key={it.key}
//                 href={it.href}
//                 className="relative flex flex-col items-center justify-center gap-1"
//                 style={{ textDecoration: 'none' }}
//               >
//                 <span className="relative">
//                   {active ? (
//                     <span
//                       className="absolute -top-2 left-1/2 -translate-x-1/2 h-[3px] w-[3px] rounded-full"
//                       style={{ background: '#2563EB' }}
//                       aria-hidden="true"
//                     />
//                   ) : null}
//                   {it.icon(active)}
//                 </span>
//                 <span
//                   className="text-[11px] font-semibold"
//                   style={{ color: active ? '#2563EB' : '#9CA3AF' }}
//                 >
//                   {it.label}
//                 </span>
//               </Link>
//             );
//           })}
//         </div>
//       </div>
//     </nav>
//   );
// }

