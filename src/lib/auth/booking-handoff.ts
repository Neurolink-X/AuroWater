import { safeSessionGet,safeSessionSet,safeSessionRemove } from '@/lib/storage';
const KEY='aw_guest_checkout_handoff';
const TTL=30*60_000;
const fields=['serviceKey','subOptionKey','plumberType','canQuantity','canOrderType','canFrequency','isEmergency'] as const;
export function bookingReturnPath(raw:string|null):string|null{
 if(!raw||!raw.startsWith('/')||raw.startsWith('//')||/[\\\x00-\x1f\x7f]/.test(raw)||raw.length>500)return null;
 try{const u=new URL(raw,'https://www.aurotap.in');return u.origin==='https://www.aurotap.in'&&u.pathname==='/book'?u.pathname+u.search+u.hash:null;}catch{return null;}
}
// Transfer only service choices from an explicit same-tab guest checkout.
// Never transfer addresses, coordinates, account IDs, notes, payment details or old slots.
export function guestServiceChoices(raw:Record<string,unknown>):Record<string,unknown>{
 const out:Record<string,unknown>={};
 for(const field of fields){const value=raw[field];if(typeof value==='string'&&value.length<=100||typeof value==='boolean'||typeof value==='number'&&Number.isFinite(value))out[field]=value;}
 return out;
}
export function rememberGuestBooking(draft:object){
 safeSessionSet(KEY,JSON.stringify({draft:guestServiceChoices(draft as Record<string,unknown>),savedAt:Date.now()}));
}
export function resumeGuestBooking(id:string,destination:string){
 if(!bookingReturnPath(destination)||!/^[0-9a-f-]{36}$/i.test(id))return;
 const raw=safeSessionGet(KEY);safeSessionRemove(KEY);
 try{
  if(!raw)return;
  const item=JSON.parse(raw);
  if(!item.draft||typeof item.draft!=='object'||!Number.isFinite(item.savedAt)||item.savedAt>Date.now()||Date.now()-item.savedAt>TTL)return;
  safeSessionSet('aw_booking_draft_v2:'+id,JSON.stringify({draft:guestServiceChoices(item.draft),step:2,flow:3,savedAt:Date.now()}));
 }catch{/* Untrusted browser cache; restart safely. */}
}
