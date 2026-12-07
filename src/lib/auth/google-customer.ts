import type { User } from '@supabase/supabase-js';
import type { ProfileRow } from '@/lib/db/types';

export const GOOGLE_TERMS_VERSION = '2026-12-07';
export const CUSTOMER_CITIES = ['Kanpur','Gorakhpur','Lucknow','Delhi','Noida','Ghaziabad','Varanasi','Prayagraj','Agra','Meerut','Bareilly','Mathura'] as const;
export const googleUiEnabled = process.env.NEXT_PUBLIC_AUROTAP_GOOGLE_AUTH_ENABLED === 'true';
export function googleServerEnabled() { return process.env.AUROTAP_GOOGLE_AUTH_ENABLED === 'true'; }
export function googleReturnPath(raw: string | null): string {
  if (!raw || raw.length > 500 || !raw.startsWith('/') || raw.startsWith('//') || /[\\\x00-\x1f\x7f]/.test(raw)) return '/';
  try {
    const url = new URL(raw, 'https://aurotap.in');
    if (url.origin !== 'https://aurotap.in') return '/';
    // Routine sign-in from Account or the dashboard returns to the public hero.
    // Explicit booking, referral, order and other customer deep links stay resumable.
    const path = url.pathname.replace(/\/+$/, '') || '/';
    if (path === '/customer/home' || path === '/customer/account') return '/';
    return url.pathname === '/book' || url.pathname === '/' || url.pathname.startsWith('/customer/') ? url.pathname + url.search + url.hash : '/';
  } catch { return '/'; }
}
export function googleOriginAllowed(url: URL): boolean {
  if (url.protocol === 'https:' && ['aurotap.in','www.aurotap.in'].includes(url.host)) return true;
  return process.env.NODE_ENV !== 'production' && ['localhost','127.0.0.1'].includes(url.hostname);
}
// Only examine these claims AFTER Supabase getUser or a successful code exchange.
export function googleClaims(token: string): { hook: boolean; oauth: boolean } {
  try {
    const part = token.split('.')[1] ?? '';
    const value = JSON.parse(atob(part.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(part.length/4)*4,'='))) as {aurotap_google_customer?: boolean; amr?: {method?:string}[]};
    return {hook: value.aurotap_google_customer === true, oauth: value.amr?.some(x => x.method === 'oauth') === true};
  } catch { return {hook:false,oauth:false}; }
}
export function googleIdentityAllowed(user: User): boolean {
  const email = user.email?.trim().toLowerCase();
  const identities = user.identities ?? [];
  if (!email || !user.email_confirmed_at || !identities.some(i => i.provider === 'google' && i.identity_data?.email_verified === true && String(i.identity_data?.email ?? '').trim().toLowerCase() === email)) return false;
  // Legacy email/password signups may have been server-confirmed without proving email ownership.
  return !identities.some(i => i.provider !== 'google') || (user.app_metadata?.aurotap_google_link_approved_email === email && user.app_metadata?.aurotap_email_ownership_verified === email);
}
export function activeGoogleCustomer(profile: ProfileRow): boolean {
  return profile.role === 'customer' && profile.status === 'active' && profile.is_active !== false && !profile.deleted_at;
}
export function googleProfileComplete(user: User, profile: ProfileRow): boolean {
  const name = profile.full_name?.trim() ?? '';
  return activeGoogleCustomer(profile) && name.length >= 2 && name !== 'User' &&
    !!user.email && user.email.toLowerCase() === profile.email?.toLowerCase() &&
    /^[6-9]\d{9}$/.test(profile.phone ?? '') && !!profile.city && profile.city.trim().length >= 2 &&
    user.app_metadata?.aurotap_google_terms_version === GOOGLE_TERMS_VERSION;
}
export function googleRequiresProfile(user: User, token: string): boolean {
  const claims = googleClaims(token);
  return claims.hook || (googleServerEnabled() && (claims.oauth || user.app_metadata?.provider === 'google'));
}
