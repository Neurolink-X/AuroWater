import { NextRequest } from 'next/server';
import { z } from 'zod';
import { jsonErr,jsonOk } from '@/lib/api/json-response';
import { requireSupabaseAuth } from '@/lib/api/supabase-request';
import { consumeRateLimit } from '@/lib/api/rate-limit';
import { createServiceClient } from '@/utils/supabase/server';
import { activeGoogleCustomer, CUSTOMER_CITIES, GOOGLE_TERMS_VERSION, googleClaims, googleIdentityAllowed, googleProfileComplete, googleServerEnabled } from '@/lib/auth/google-customer';
import type { ProfileRow } from '@/lib/db/types';

export const dynamic='force-dynamic';
const schema=z.object({full_name:z.string().trim().min(2).max(80),phone:z.string().regex(/^[6-9]\d{9}$/),city:z.string().refine(v=>(CUSTOMER_CITIES as readonly string[]).includes(v)),terms:z.literal(true)}).strict();
function privateResponse<T extends Response>(res:T):T {res.headers.set('Cache-Control','private, no-store');return res;}
async function authenticate(req:NextRequest) {
  if (!googleServerEnabled()) return {ok:false as const,response:jsonErr('Google sign-in is unavailable.',503)};
  const auth=await requireSupabaseAuth(req);
  if (!auth.ok) return auth;
  const {profile,user,accessToken}=auth.ctx;
  if (!activeGoogleCustomer(profile) || !googleIdentityAllowed(user) || !googleClaims(accessToken).hook) return {ok:false as const,response:jsonErr('Please sign in with your existing email account.',403)};
  return auth;
}
export async function GET(req:NextRequest) {
  try {
    const auth=await authenticate(req);
    if (!auth.ok) return privateResponse(auth.response);
    const {profile,user}=auth.ctx;
    return privateResponse(jsonOk({profile,complete:googleProfileComplete(user,profile),suggestedName:profile.full_name && profile.full_name !== 'User' ? profile.full_name : String(user.user_metadata?.full_name ?? user.user_metadata?.name ?? '').slice(0,80),email:user.email}));
  } catch {return privateResponse(jsonErr('Unable to load your profile. Please retry.',503));}
}
export async function POST(req:NextRequest) {
  try {
    const auth=await authenticate(req);
    if (!auth.ok) return privateResponse(auth.response);
    const {profile,user}=auth.ctx;
    if (googleProfileComplete(user,profile)) return privateResponse(jsonOk({profile,complete:true}));
    const admin=createServiceClient();
    const limit=await consumeRateLimit(admin,'google-profile-complete',user.id,8,60);
    if (!limit.allowed) return privateResponse(jsonErr(limit.unavailable?'Please retry shortly.':'Too many attempts. Please wait a minute.',limit.unavailable?503:429));
    if (Number(req.headers.get('content-length')??0)>4096) return privateResponse(jsonErr('Request too large.',413));
    const raw=await req.text();
    if (raw.length>4096) return privateResponse(jsonErr('Request too large.',413));
    let body:unknown;try{body=JSON.parse(raw);}catch{return privateResponse(jsonErr('Invalid request.',400));}
    const parsed=schema.safeParse(body);
    if (!parsed.success || parsed.data.full_name === 'User') return privateResponse(jsonErr('Enter your name, a valid Indian mobile number, city and accept the terms.',422));
    const {full_name,phone,city}=parsed.data;
    const {data:other,error:lookup}=await admin.from('profiles').select('id').eq('phone',phone).neq('id',user.id).limit(1).maybeSingle();
    if (lookup) return privateResponse(jsonErr('Could not check mobile number. Please retry.',503));
    if (other) return privateResponse(jsonErr('This mobile number is already registered. Sign in with your existing account or contact support.',409,'PHONE_EXISTS'));
    // Preserve UUID, role, referral, addresses, history and all non-contact fields.
    const {data:saved,error}=await admin.from('profiles').update({full_name,phone,city}).eq('id',user.id).eq('role','customer').eq('status','active').is('deleted_at',null).select('*').single();
    if (error || !saved) return privateResponse(jsonErr(error?.code==='23505'?'This mobile number or email is already registered.':'Could not save your profile. Please retry.',error?.code==='23505'?409:503));
    // Server-owned consent cannot be forged via editable user_metadata or profile settings.
    // If this write fails, the profile remains incomplete and a retry is safe.
    const {error:consentError}=await admin.auth.admin.updateUserById(user.id,{app_metadata:{aurotap_google_terms_version:GOOGLE_TERMS_VERSION,aurotap_google_terms_accepted_at:new Date().toISOString()}});
    if (consentError) return privateResponse(jsonErr('Details saved, but consent could not be recorded. Please retry.',503));
    return privateResponse(jsonOk({profile:saved as ProfileRow,complete:true}));
  } catch {return privateResponse(jsonErr('Unable to complete registration. Please retry.',503));}
}
