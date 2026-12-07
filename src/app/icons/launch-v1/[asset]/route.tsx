import { ImageResponse } from 'next/og';
import { LAUNCH_ASSETS, LAUNCH_BACKGROUND, LAUNCH_NAME } from '@/lib/pwa/launch-assets';

export const dynamic = 'force-static';
export const dynamicParams = false;
export function generateStaticParams(){return LAUNCH_ASSETS.map(asset=>({asset}));}

// Geometry from the existing aurotap-mark.svg, simplified for small-size rasterization.
function Drop({size}:{size:number}){
  return <svg width={size} height={size} viewBox="20 8 88 108"><defs><linearGradient id="drop" x1="20%" y1="5%" x2="80%" y2="95%"><stop offset="0%" stopColor="#7DD3FC"/><stop offset="42%" stopColor="#3B82F6"/><stop offset="100%" stopColor="#1D4ED8"/></linearGradient><clipPath id="clip"><path d="M64 12C51 29 27 50 27 73a37 37 0 0 0 74 0C101 50 77 29 64 12Z"/></clipPath></defs><path d="M64 12C51 29 27 50 27 73a37 37 0 0 0 74 0C101 50 77 29 64 12Z" fill="url(#drop)"/><g clipPath="url(#clip)"><path d="M24 76Q42 67 60 76T96 76T114 76V116H24Z" fill="#fff" fillOpacity=".16"/><ellipse cx="48" cy="51" rx="5" ry="14" fill="#fff" fillOpacity=".45" transform="rotate(-20 48 51)"/></g></svg>;
}
export async function GET(_request:Request,{params}:{params:Promise<{asset:string}>}){
 const {asset}=await params;
 if(!LAUNCH_ASSETS.includes(asset))return new Response(null,{status:404});
 const startup=asset.startsWith('startup-');
 const maskable=asset.startsWith('maskable-');
 const dimensions=asset.match(/(\d+)(?:x(\d+))?\.png$/)!;
 const width=Number(dimensions[1]),height=Number(dimensions[2]??dimensions[1]);
 const base=Math.min(width,height);
 // Maskable artwork occupies at most 66% width and 57% height, inside the central safe circle.
 const mark=Math.round(base*(startup ? .20 : maskable ? .30 : .40));
 const font=Math.round(base*(startup ? .068 : maskable ? .105 : .135));
 return new ImageResponse(<div style={{width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center',backgroundColor:LAUNCH_BACKGROUND}}><div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:Math.round(base*.025)}}><Drop size={mark}/><div style={{display:'flex',color:'#0F172A',fontSize:font,fontWeight:700,letterSpacing:-font*.035}}>{LAUNCH_NAME}</div></div></div>,{width,height,headers:{'Cache-Control':'public, max-age=31536000, immutable'}});
}
