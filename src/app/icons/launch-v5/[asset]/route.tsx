import { ImageResponse } from 'next/og';
import {
  LAUNCH_ASSETS, NATIVE_LAUNCH_BACKGROUND, BRAND_AQUA,
  BRAND_MARK_PATH, BRAND_DROP_PATH, BRAND_WAVE_PATH,
  BRAND_WORDMARK_PATH, BRAND_DOMAIN_SUFFIX_PATH,
} from '@/lib/pwa/launch-assets';

export const dynamic = 'force-static';
export const dynamicParams = false;
export function generateStaticParams() {
  return LAUNCH_ASSETS.map(asset => ({ asset }));
}

// A single original static mark; no bitmap board, font downloads or animation.
function Mark({ size }: { size: number }) {
  return <svg width={size} height={size} viewBox="0 0 100 100">
    <path d={BRAND_MARK_PATH} fill="#FFFFFF"/>
    <path d={BRAND_DROP_PATH} fill={BRAND_AQUA}/>
    <path d={BRAND_WAVE_PATH} fill={BRAND_AQUA}/>
  </svg>;
}
function Wordmark({ width }: { width: number }) {
  return <svg width={width} height={Math.round(width * 56 / 315)} viewBox="0 0 315 56">
    <path d={BRAND_WORDMARK_PATH} fill="#FFFFFF" fillRule="evenodd" stroke="#FFFFFF" strokeWidth=".8" strokeLinejoin="round"/>
    <path d={BRAND_DOMAIN_SUFFIX_PATH} fill="#FFFFFF" fillRule="evenodd"/>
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
  // The mark remains within the maskable safe circle; the launcher label is separate.
  const mark = Math.round(base * (startup ? .33 : maskable ? .64 : .80));
  const word = Math.round(base * .68);
  return new ImageResponse(
    <div style={{width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center',backgroundColor:NATIVE_LAUNCH_BACKGROUND}}>
      <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:Math.round(base*.03)}}>
        <Mark size={mark}/>
        {startup && <Wordmark width={word}/>}
      </div>
    </div>, {width,height,headers:{'Cache-Control':'public, max-age=31536000, immutable'}}
  );
}
