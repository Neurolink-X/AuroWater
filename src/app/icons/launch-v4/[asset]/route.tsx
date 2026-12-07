import { ImageResponse } from 'next/og';
import { LAUNCH_ASSETS, LAUNCH_BACKGROUND } from '@/lib/pwa/launch-assets';

export const dynamic = 'force-static';
export const dynamicParams = false;
export function generateStaticParams() { return LAUNCH_ASSETS.map(asset => ({ asset })); }

// Forward-leaning, original AuroTap A and outlined wordmark. No external font or thin-weight fallback.
function Mark({ size }: { size: number }) {
  return <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M7 85 45 12Q48 6 55 6H63Q70 6 72 14L91 85H70L66 67H39L30 85ZM48 50H62L57 27Z" fill="#0754B8" fillRule="evenodd"/>
    <path d="M29 72C44 60 58 78 77 59" fill="none" stroke="#1594C4" strokeWidth="11" strokeLinecap="round"/>
  </svg>;
}
function Wordmark({ width }: { width: number }) {
  return <svg width={width} height={Math.round(width * 56 / 315)} viewBox="0 0 315 56">
    <path d="M1 43 17 6H28L38 43H27L25 34H15L11 43ZM18 26H23L21 16Z" fill="#0754B8" fillRule="evenodd"/>
    <path d="M39 32.1V15H48V28.1Q48 37 52.2 37Q58.2 37 58.2 28.8V15H67.15V43H58.2V39Q54 44 48.9 44Q39 44 39 32.1ZM96.5 22.6Q84.7 17 84.7 30.1V43H75.75V15H84.7V19.6Q89 12.5 96.5 14.5ZM114.3 20.7Q108.2 20.7 108.2 29Q108.2 37.3 114.3 37.3Q120.4 37.3 120.4 29Q120.4 20.7 114.3 20.7ZM114.3 14.3Q129.7 14.3 129.7 29Q129.7 43.7 114.3 43.7Q98.9 43.7 98.9 29Q98.9 14.3 114.3 14.3ZM132.1 5.7H166.5V13H154.2V43H144.5V13H132.1ZM183.7 30.4Q178 30.4 178 34.2Q178 37.8 182.3 37.8Q188.3 37.8 188.3 30.4ZM197.3 27V43H188.3V39Q184.5 44 178.8 44Q169 44 169 34.6Q169 25 183 25H188.3Q188.3 20.3 181.4 20.3Q175 20.3 171.5 22.6V15.75Q183 12.6 191 16Q197.3 18.7 197.3 27ZM214.6 39V53.7H205.65V15H214.6V19Q218 14.3 223.9 14.3Q235.7 14.3 235.7 29Q235.7 43.7 223.9 43.7Q218 43.7 214.6 39ZM220.55 20.8Q214.6 20.8 214.6 29Q214.6 37.2 220.55 37.2Q226.45 37.2 226.45 29Q226.45 20.8 220.55 20.8ZM243.2 33.3H252.2V43H243.2ZM261.75 15H270.7V43H261.75ZM261.75 4.1H270.7V11.4H261.75ZM307.45 26V43H298.45V29Q298.45 21.1 294.25 21.1Q288.25 21.1 288.25 29.2V43H279.3V15H288.25V19.1Q292.5 14.3 297.6 14.3Q307.45 14.3 307.45 26Z" fill="#102A43" fillRule="evenodd"/>
  </svg>;
}
export async function GET(_request: Request, { params }: { params: Promise<{ asset: string }> }) {
  const { asset } = await params;
  if (!LAUNCH_ASSETS.includes(asset)) return new Response(null, { status: 404 });
  const startup = asset.startsWith('startup-');
  const maskable = asset.startsWith('maskable-');
  const dimensions = asset.match(/(\d+)(?:x(\d+))?\.png$/);
  if (!dimensions) return new Response(null, { status: 404 });
  const width = Number(dimensions[1]), height = Number(dimensions[2] ?? dimensions[1]);
  const base = Math.min(width, height);
  // Maskable lockup fits inside the central 80% safe circle.
  const mark = Math.round(base * (startup ? .28 : maskable ? .29 : .36));
  const word = Math.round(base * (startup ? .64 : maskable ? .64 : .80));
  const gap = Math.round(base * .035);
  // Android native splash uses the manifest background. No blue square.
  const background = startup || maskable ? LAUNCH_BACKGROUND : 'transparent';
  return new ImageResponse(
    <div style={{width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center',backgroundColor:background}}>
      <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap}}>
        <Mark size={mark}/><Wordmark width={word}/>
      </div>
    </div>, {width,height,headers:{'Cache-Control':'public, max-age=31536000, immutable'}}
  );
}
