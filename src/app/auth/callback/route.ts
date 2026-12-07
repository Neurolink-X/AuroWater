
import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { CookieOptions } from '@supabase/ssr';
import type { EmailOtpType } from '@supabase/supabase-js';
import { ensureProfileForUser } from '@/lib/auth/ensure-profile';
import { referralReturnPath } from '@/lib/referrals/invite-paths';
import { activeGoogleCustomer, googleClaims, googleIdentityAllowed, googleOriginAllowed, googleReturnPath, googleServerEnabled } from '@/lib/auth/google-customer';
import { createServiceClient } from '@/utils/supabase/server';
import type { ProfileRow } from '@/lib/db/types';

type CookieToSet = {
  name: string;
  value: string;
  options?: CookieOptions;
};

function getSafeNextPath(
  value: string | null,
  type: string | null
): string {
  const defaultPath =
    type === 'recovery'
      ? '/auth/update-password'
      : '/';

  if (!value) return defaultPath;

  // Allow only same-site relative paths.
  if (!value.startsWith('/') || value.startsWith('//') || /[\\\x00-\x1f\x7f]/.test(value) || value.length > 500) {
    return defaultPath;
  }

  // Preserve the existing recovery-route restriction.
  if (value.startsWith('/auth/') && value !== '/auth/update-password') {
    return defaultPath;
  }

  return value;
}

function getRedirectOrigin(requestUrl: URL): string {
  // Preview OAuth must finish on the same host that initiated the flow so the
  // session cookies set during code exchange remain available to the browser.
  // Vercel exposes VERCEL_ENV as "preview" for deployment previews.
  if (process.env.VERCEL_ENV === 'preview' || process.env.NODE_ENV !== 'production') {
    return requestUrl.origin;
  }

  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (!configuredUrl) {
    return requestUrl.origin;
  }

  try {
    const parsed = new URL(configuredUrl);

    if (
      process.env.NODE_ENV === 'production' &&
      parsed.protocol !== 'https:'
    ) {
      throw new Error('Production site URL must use HTTPS.');
    }

    return parsed.origin;
  } catch (error) {
    console.error(
      '[auth/callback] Invalid NEXT_PUBLIC_SITE_URL:',
      error instanceof Error ? error.message : 'Unknown error'
    );

    return requestUrl.origin;
  }
}

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const tokenHash = requestUrl.searchParams.get('token_hash');
  const type = requestUrl.searchParams.get('type');

  const nextPath = getSafeNextPath(
    requestUrl.searchParams.get('next'),
    type
  );

  const googleFlow = requestUrl.pathname === '/auth/google/callback' || requestUrl.searchParams.get('flow') === 'google';
  const brandedEmailFlow = requestUrl.searchParams.get('flow') === 'email';
  const redirectOrigin = (googleFlow || brandedEmailFlow) && googleOriginAllowed(requestUrl) ? requestUrl.origin : getRedirectOrigin(requestUrl);
  const loginUrl = new URL('/auth/login', redirectOrigin);

  if (googleFlow && (!googleServerEnabled() || !googleOriginAllowed(requestUrl))) {
    return NextResponse.redirect(new URL('/auth/login?error=google_unavailable', requestUrl.origin));
  }
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.error(
      '[auth/callback] Supabase URL or public key is missing.'
    );

    loginUrl.searchParams.set('error', 'auth_configuration_error');
    return NextResponse.redirect(loginUrl);
  }

  const cookieStore = await cookies();
  const cookiesToSet: CookieToSet[] = [];

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },

     
setAll(cookies: CookieToSet[]) {
  cookies.forEach(({ name, value, options }) => {
    // Make the new session available to getUser()
    // during this callback request.
    cookieStore.set(name, value, options);

    // Also preserve cookies for the redirect response.
    cookiesToSet.push({ name, value, options });
  });
},

    },
  });

  let authError: string | null = null;
  let exchangedToken = '';

  if (code) {
    const { data, error } =
      await supabase.auth.exchangeCodeForSession(code);
    exchangedToken = data.session?.access_token ?? '';
    authError = error?.message ?? null;
  } else if (tokenHash && type) {
    const { data, error } = await supabase.auth.verifyOtp({
      type: type as EmailOtpType,
      token_hash: tokenHash,
    });
    exchangedToken = data.session?.access_token ?? '';
    authError = error?.message ?? (!data.session && type !== 'email_change' ? 'No new session returned' : null);
    if (brandedEmailFlow && type === 'email_change' && !error && !data.session) {
      return NextResponse.redirect(new URL('/auth/email?status=email-change-pending',redirectOrigin));
    }
  } else {
    authError = 'Missing authentication code or token.';
  }

  function redirect(path: string): NextResponse {
    const response = NextResponse.redirect(
      new URL(path, `${redirectOrigin}/`)
    );

    // Persist all Supabase cookies generated during authentication.
    for (const cookie of cookiesToSet) {
      response.cookies.set(
        cookie.name,
        cookie.value,
        cookie.options
      );
    }

    return response;
  }

  if (authError) {
    // Do not expose internal authentication errors in the URL.
    console.error(
      '[auth/callback] Authentication exchange failed:',
      authError
    );

    if (googleFlow) {
      const denied = authError.includes('Use your existing sign-in method.');
      const cancelled = requestUrl.searchParams.get('error') === 'access_denied';
      const errorCode = denied ? 'google_existing_account' : cancelled ? 'google_cancelled' : 'google_signin_failed';
      const response = redirect('/auth/login?error='+errorCode);
      response.headers.set('Cache-Control','no-store');
      return response;
    }
    return redirect(brandedEmailFlow ? '/auth/email?status=expired' : '/auth/login?error=oauth_callback_failed');
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    console.error(
      '[auth/callback] Session validation failed:',
      userError?.message ?? 'No authenticated user returned'
    );

    return redirect('/auth/login?error=session_validation_failed');
  }

  // A real one-time signup token proves mailbox ownership; a password login
  // against legacy server-confirmed accounts does not prove it.
  if (brandedEmailFlow && !code && tokenHash && exchangedToken && type === 'signup' && user.email) {
    try {
      const email=user.email.trim().toLowerCase();
      const {error}=await createServiceClient().auth.admin.updateUserById(user.id,{app_metadata:{aurotap_email_ownership_verified:email}});
      if(error) console.warn('[auth/callback] Email ownership marker unavailable');
    } catch { console.warn('[auth/callback] Email ownership marker unavailable'); }
  }
  if (brandedEmailFlow && !code && tokenHash && exchangedToken && (type === 'signup' || type === 'email_change')) {
    if (type === 'email_change') await ensureProfileForUser(user);
    await supabase.auth.signOut({scope:'local'}).catch(()=>{});
    const response=redirect('/auth/email?status=confirmed');
    for(const name of ['aw_session','aw_role'])response.cookies.set(name,'',{path:'/',maxAge:0});
    response.headers.set('Cache-Control','no-store');
    return response;
  }

  // The launch hook must attest the actual OAuth session, not a cached cookie or URL flag.
  if (googleFlow || (googleServerEnabled() && googleClaims(exchangedToken).oauth)) {
    const reject = async () => {
      await supabase.auth.signOut({scope:'local'}).catch(()=>{});
      const response = redirect('/auth/login?error=google_signin_failed');
      for (const name of ['aw_session','aw_role']) response.cookies.set(name,'',{path:'/',maxAge:0});
      response.headers.set('Cache-Control','no-store');
      return response;
    };
    try {
      if (!googleServerEnabled() || !googleClaims(exchangedToken).hook || !googleIdentityAllowed(user)) return await reject();
      const {data:profile,error} = await createServiceClient().from('profiles').select('*').eq('id',user.id).maybeSingle();
      if (error || !profile || !activeGoogleCustomer(profile as ProfileRow)) return await reject();
      const destination = requestUrl.searchParams.has('next') ? '/auth/google/complete?returnTo='+encodeURIComponent(googleReturnPath(requestUrl.searchParams.get('next'))) : '/auth/google/complete';
      const response=redirect(destination);
      response.headers.set('Cache-Control','no-store');
      return response;
    } catch { return await reject(); }
  }

  let role: string;
  let profilePhone: string | null = null;

  try {
    const profile = await ensureProfileForUser(user);

    if (!profile?.role) {
      console.error(
        '[auth/callback] User profile or role is missing.'
      );

      return redirect('/auth/login?error=profile_setup_failed');
    }

    role = profile.role;
    profilePhone = profile.phone ?? null;
  } catch (error) {
    console.error(
      '[auth/callback] Profile setup failed:',
      error instanceof Error ? error.message : 'Unknown error'
    );

    return redirect('/auth/login?error=profile_setup_failed');
  }

  // Google does not reliably provide a phone number. Route customers with
  // missing contact details to the existing account page, where they can add it.
  const referralPath = role === 'customer' ? referralReturnPath(nextPath) : null;
  const destination =
    referralPath ?? (role === 'customer' && !profilePhone
      ? '/customer/account?complete=phone'
      : role === 'customer' && nextPath === '/customer/home'
        ? '/'
        : role === 'customer' ? nextPath : '/');
  const response = redirect(destination);

  // Compatibility cookies only; never use these to authorize requests.
  response.cookies.set('aw_session', '1', {
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
    sameSite: 'lax',
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
  });

  response.cookies.set('aw_role', role, {
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
    sameSite: 'lax',
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
  });

  return response;
}
