'use client';
import { useRef, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { safeSessionSet, safeSessionRemove } from '@/lib/storage';
import { googleOriginAllowed, googleReturnPath, googleUiEnabled } from '@/lib/auth/google-customer';

export default function GoogleAuthButton({ returnTo, disabled=false }: {returnTo?: string | null; disabled?: boolean}) {
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const pending = useRef(false);
  if (!googleUiEnabled) return null;
  async function start() {
    if (pending.current || disabled) return;
    pending.current = true; setBusy(true); setError('');
    try {
      const origin = new URL(window.location.origin);
      if (!googleOriginAllowed(origin)) throw new Error('Google sign-in is available on the official AuroTap website.');
      const callback = new URL('/auth/google/callback', origin);
      safeSessionSet('aw_google_return',googleReturnPath(returnTo ?? new URLSearchParams(window.location.search).get('returnTo')));
      const {error: failure} = await createClient().auth.signInWithOAuth({provider:'google',options:{redirectTo:callback.toString(),queryParams:{prompt:'select_account'}}});
      if (failure) throw failure;
    } catch {
      safeSessionRemove('aw_google_return');
      setError('Google sign-in could not start. Please try again or sign in with email.');
      pending.current=false; setBusy(false);
    }
  }
  return <div className="my-4 space-y-3">
    <button type="button" onClick={() => void start()} disabled={busy||disabled} className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60">
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 48 48"><path fill="#4285F4" d="M43.6 24.5c0-1.5-.1-2.9-.4-4.3H24v8.2h11a9.4 9.4 0 0 1-4.1 6.2v5.3h6.7c3.9-3.6 6-9 6-15.4Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.6-5L31 33.7a12 12 0 0 1-18-6.2H6v5.5A20 20 0 0 0 24 44Z"/><path fill="#FBBC05" d="M13 27.5a12 12 0 0 1 0-7V15H6a20 20 0 0 0 0 18Z"/><path fill="#EA4335" d="M24 12c3 0 5.7 1 7.8 3l5.8-5.8A20 20 0 0 0 6 15l7 5.5A12 12 0 0 1 24 12Z"/></svg>
      {busy?'Opening Google…':'Continue with Google'}
    </button>
    <p className="text-center text-xs text-slate-500">For customer accounts</p>
    {error&&<p role="alert" className="text-sm text-red-700">{error}</p>}
    <div className="flex items-center gap-3 text-xs text-slate-500"><span className="h-px flex-1 bg-slate-200"/>or continue with email<span className="h-px flex-1 bg-slate-200"/></div>
  </div>;
}
