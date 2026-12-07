/** Customer-visible security emails always use the official production site. */
export function authEmailOrigin():string {
  const configured=process.env.NEXT_PUBLIC_SITE_URL ?? process.env.NEXT_PUBLIC_APP_URL ?? 'https://www.aurotap.in';
  try {
    const url=new URL(configured);
    if(url.protocol==='https:'&&['aurotap.in','www.aurotap.in'].includes(url.host))return url.origin;
    if(process.env.NODE_ENV!=='production'&&['localhost','127.0.0.1'].includes(url.hostname))return url.origin;
  } catch { /* production fallback */ }
  return 'https://www.aurotap.in';
}
