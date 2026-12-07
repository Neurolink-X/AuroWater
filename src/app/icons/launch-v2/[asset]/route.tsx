import { ImageResponse } from 'next/og';
import { LAUNCH_ASSETS, LAUNCH_BACKGROUND, LAUNCH_NAME } from '@/lib/pwa/launch-assets';

export const dynamic = 'force-static';
export const dynamicParams = false;
export function generateStaticParams(){return LAUNCH_ASSETS.map(asset=>({asset}));}

// Solid water-drop monogram with a high-contrast A and flow cutline.
// No remote fonts, external assets, extra client JS or duplicate splash.
function Mark({size,color,accent}:{size:number;color:string;accent:string}){
 return <svg width={size} height={size} viewBox="0 0 100 100"><path d="M50 4C35 25 10 47 10 58a40 40 0 0 0 80 0C90 47 65 25 50 4Z" fill={color}/><path d="M29 72 44 34h12l15 38H59l-3-9H44l-3 9Zm18-19h6l-3-9Z" fill={accent} fillRule="evenodd"/><path d="M25 78Q38 72 50 78T75 78" fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round"/></svg>;
}
export async function GET(_request:Request,{params}:{params:Promise<{asset:string}>}){
 const {asset}=await params;
 if(!LAUNCH_ASSETS.includes(asset))return new Response(null,{status:404});
 const startup=asset.startsWith('startup-');
 const maskable=asset.startsWith('maskable-');
 const dimensions=asset.match(/(\d+)(?:x(\d+))?\.png$/)!;
 const width=Number(dimensions[1]),height=Number(dimensions[2]??dimensions[1]);
 const base=Math.min(width,height);
 // Limit the complete maskable lockup to the central 80%-diameter safe circle.
 const mark=Math.round(base*(startup ? .25:maskable ? .29:.35));
 const font=Math.round(base*(startup ? .125:maskable ? .105:.14));
 const gap=Math.round(base*(startup ? .045:.022));
 const foreground=startup?'#0F172A':'#FFFFFF';
 const background=startup?LAUNCH_BACKGROUND:'#0754B8';
 return new ImageResponse(<div style={{width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center',backgroundColor:background}}><div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap}}><Mark size={mark} color={startup?'#0754B8':'#FFFFFF'} accent={startup?'#FFFFFF':'#0754B8'}/><div style={{display:'flex',alignItems:'center',color:foreground,fontSize:font,fontWeight:700,letterSpacing:-font*.035,whiteSpace:'nowrap'}}>{LAUNCH_NAME}</div></div></div>,{width,height,headers:{'Cache-Control':'public, max-age=31536000, immutable'}});
}
