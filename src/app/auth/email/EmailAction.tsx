'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {clearSession} from '@/hooks/useAuth';
const ACTIONS={signup:'Confirm your email',email_change:'Confirm email change',recovery:'Reset your password',invite:'Accept your invitation',magiclink:'Continue to AuroTap'} as const;
type Kind=keyof typeof ACTIONS;
export default function EmailAction(){
 const [state,setState]=useState<'loading'|'ready'|'confirmed'|'expired'|'email-change-pending'>('loading');
 const [kind,setKind]=useState<Kind>('signup');
 const token=useRef('');
 const initialized=useRef(false);
 const pending=useRef(false);
 useEffect(()=>{
  if(initialized.current)return;
  const frame=window.requestAnimationFrame(()=>{
  if(initialized.current)return;
  initialized.current=true;
  const q=new URLSearchParams(window.location.search),type=q.get('type'),hash=q.get('token_hash')??'';
  if(q.get('status')==='email-change-pending'){setState('email-change-pending');return;}
  if(q.get('status')==='confirmed'){clearSession();setState('confirmed');return;}
  if(type&&Object.hasOwn(ACTIONS,type)&&/^[a-zA-Z0-9_-]{20,256}$/.test(hash)){token.current=hash;setKind(type as Kind);setState('ready');}
  else setState('expired');
  window.history.replaceState({},'', '/auth/email');
  });
  return()=>window.cancelAnimationFrame(frame);
 },[]);
 function proceed(){
  if(!token.current||pending.current)return;
  pending.current=true;
  const q=new URLSearchParams({token_hash:token.current,type:kind});
  if(kind==='recovery'){window.location.replace('/auth/update-password?'+q.toString());return;}
  q.set('flow','email');window.location.replace('/auth/callback?'+q.toString());
 }
 return <div className="mt-5 space-y-4">
 {state==='loading'&&<p role="status">Checking your secure link…</p>}
 {state==='ready'&&<><h1 className="text-xl font-bold">{ACTIONS[kind]}</h1><p className="text-sm text-slate-600">Continue only if you requested this action for your AuroTap account.</p><button type="button" onClick={proceed} className="min-h-12 w-full rounded-xl bg-emerald-700 px-4 font-semibold text-white">{ACTIONS[kind]}</button></>}
 {state==='confirmed'&&<><h1 className="text-xl font-bold">Email confirmed</h1><p className="text-sm text-slate-600">You can now sign in to AuroTap.</p><Link href="/auth/login" className="block rounded-xl bg-emerald-700 p-3 text-center font-semibold text-white">Continue to sign in</Link></>}
 {state==='email-change-pending'&&<><h1 className="text-xl font-bold">Confirmation received</h1><p className="text-sm text-slate-600">If a second confirmation email was sent, open it to finish changing your email address.</p><Link href="/auth/login" className="text-sm font-semibold text-emerald-700 underline">Back to sign in</Link></>}
 {state==='expired'&&<><h1 className="text-xl font-bold">This link is unavailable</h1><p className="text-sm text-slate-600">It may have expired or already been used. Request a new link from AuroTap.</p><Link href="/auth/login" className="text-sm font-semibold text-emerald-700 underline">Back to sign in</Link></>}
 </div>;
}
