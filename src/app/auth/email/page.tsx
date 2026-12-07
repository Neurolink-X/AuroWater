import type { Metadata } from 'next';
import Link from 'next/link';
import EmailAction from './EmailAction';
export const metadata:Metadata={title:'Account security | AuroTap',robots:{index:false,follow:false},referrer:'no-referrer'};
export default function EmailPage(){return <main className="mx-auto max-w-md px-4 py-10"><section className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900">
 <Link href="/" className="text-xl font-black text-emerald-700">AuroTap</Link><EmailAction/>
 <Link href="/account-help" className="mt-6 block text-sm font-medium text-emerald-700 underline">Need account help?</Link>
 </section></main>;}
