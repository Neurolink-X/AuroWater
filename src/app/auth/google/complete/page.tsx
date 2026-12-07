'use client';
import { useEffect,useRef,useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/utils/supabase/client';
import { clearSession,writeSession } from '@/hooks/useAuth';
import { safeSessionGet,safeSessionRemove } from '@/lib/storage';
import { resumeGuestBooking } from '@/lib/auth/booking-handoff';
import { CUSTOMER_CITIES,googleReturnPath } from '@/lib/auth/google-customer';
import type { ProfileRow } from '@/lib/db/types';

type Result={profile:ProfileRow;complete:boolean;suggestedName?:string;email?:string};
async function call(body?:{full_name:string;phone:string;city:string;terms:boolean}):Promise<Result>{
  const sb=createClient();
  const {data:{session}}=await sb.auth.getSession();
  if (!session) throw new Error('Your sign-in has expired. Please sign in again.');
  const request=(token:string)=>fetch('/api/auth/google-complete',{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},cache:'no-store',...(body?{body:JSON.stringify(body)}:{})});
  let res=await request(session.access_token);
  // Retry only the read request after refreshing an expired token. Never replay writes.
  if (!body && res.status===401) {
    const refreshed=await sb.auth.refreshSession();
    if (!refreshed.error && refreshed.data.session?.user.id===session.user.id) res=await request(refreshed.data.session.access_token);
  }
  if (res.status===401) throw new Error('Your sign-in has expired. Please sign in again.');
  const json=await res.json();
  if (!res.ok || !json.data?.profile) throw new Error(json.error || 'Unable to load your account. Please retry.');
  return json.data as Result;
}
async function finish(profile:ProfileRow,refresh=false) {
  const sb=createClient();
  const result=refresh?await sb.auth.refreshSession():await sb.auth.getSession();
  const session=result.data.session;
  if (result.error || !session || session.user.id!==profile.id) throw new Error('Please retry to finish signing in.');
  writeSession({name:profile.full_name??'',email:profile.email??'',role:'customer',userId:profile.id,phone:profile.phone??undefined,avatarUrl:profile.avatar_url??undefined,aurotapId:profile.aurotap_id??undefined,accountStatus:'active',verificationStatus:'not_required',operational:true});
  const destination=googleReturnPath(new URLSearchParams(window.location.search).get('returnTo') ?? safeSessionGet('aw_google_return'));
  safeSessionRemove('aw_google_return');
  resumeGuestBooking(profile.id,destination);
  window.location.replace(destination);
}
export default function GoogleCompletePage(){
  const [profile,setProfile]=useState<Result|null>(null);
  const [name,setName]=useState(''),[phone,setPhone]=useState(''),[city,setCity]=useState(''),[terms,setTerms]=useState(false);
  const [busy,setBusy]=useState(true),[error,setError]=useState('');
  const pending=useRef(false);
  useEffect(()=>{let cancelled=false;clearSession();
    void call().then(async result=>{if(cancelled)return;setProfile(result);if(result.complete){await finish(result.profile,true);return;}setName(result.suggestedName??result.profile.full_name??'');setPhone(result.profile.phone??'');setCity(result.profile.city??'');}).catch(e=>{if(!cancelled)setError(e instanceof Error?e.message:'Please retry.');}).finally(()=>{if(!cancelled)setBusy(false);});
    return()=>{cancelled=true;};
  },[]);
  async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(pending.current)return;pending.current=true;setBusy(true);setError('');
    try{const result=await call({full_name:name,phone,city,terms});await finish(result.profile,true);}
    catch(e){setError(e instanceof Error?e.message:'Please retry.');}
    finally{pending.current=false;setBusy(false);}
  }
  async function cancel(){safeSessionRemove('aw_google_return');clearSession();await createClient().auth.signOut({scope:'local'}).catch(()=>{});window.location.replace('/auth/login');}
  return <main className="mx-auto max-w-md px-4 py-10"><div className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-sm sm:p-7">
    <Link href="/" className="font-black text-xl text-emerald-700">AuroTap</Link>
    <h1 className="mt-4 text-xl font-bold">{profile?.complete?'Signing in to AuroTap':'Complete your registration'}</h1>
    {!profile?.complete&&<p className="mt-2 text-sm text-slate-600">We need your mobile number and city to deliver services. You only need to do this once.</p>}
    {error&&<p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {!profile&&busy&&<p role="status" className="mt-5 text-sm">Checking your account…</p>}
    {profile&&!profile.complete&&<form onSubmit={e=>void submit(e)} className="mt-5 space-y-4">
      <label className="block text-sm font-semibold">Full name<input required minLength={2} maxLength={80} autoComplete="name" value={name} onChange={e=>setName(e.target.value)} className="mt-1 block min-h-12 w-full rounded-lg border border-slate-300 px-3 text-base"/></label>
      <label className="block text-sm font-semibold">Google email<input readOnly value={profile.email??profile.profile.email??''} className="mt-1 block min-h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-base"/></label>
      <label className="block text-sm font-semibold">Mobile number (+91)<input required type="tel" inputMode="numeric" autoComplete="tel-national" pattern="[6-9][0-9]{9}" maxLength={10} value={phone} onChange={e=>setPhone(e.target.value.replace(/\D/g,'').slice(0,10))} className="mt-1 block min-h-12 w-full rounded-lg border border-slate-300 px-3 text-base"/></label>
      <label className="block text-sm font-semibold">City<select required value={city} onChange={e=>setCity(e.target.value)} className="mt-1 block min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-base"><option value="">Select your city</option>{CUSTOMER_CITIES.map(c=><option key={c}>{c}</option>)}</select></label>
      <label className="flex items-start gap-2 text-sm"><input required type="checkbox" checked={terms} onChange={e=>setTerms(e.target.checked)} className="mt-1"/><span>I accept the <Link href="/terms" target="_blank" className="underline">Terms</Link> and <Link href="/privacy" target="_blank" className="underline">Privacy Policy</Link>.</span></label>
      <button disabled={busy} className="min-h-12 w-full rounded-xl bg-emerald-700 font-semibold text-white disabled:opacity-60">{busy?'Saving…':'Complete registration'}</button>
    </form>}
    {error&&(!profile||profile.complete)&&<button type="button" onClick={()=>window.location.reload()} className="mt-4 w-full rounded-lg border p-3 text-sm">Retry</button>}
    <button type="button" onClick={()=>void cancel()} disabled={busy} className="mt-4 w-full text-center text-sm text-slate-600 underline disabled:opacity-50">Use another sign-in method</button>
  </div></main>;
}
