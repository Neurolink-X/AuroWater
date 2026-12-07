export const LAUNCH_NAME = 'AuroTap.in';
export const APP_NAME = 'AuroTap';
export const LAUNCH_BACKGROUND = '#F8FAFC';
export const LAUNCH_ICONS = ([192,512] as const).flatMap(size => ([false,true] as const).map(maskable => ({
  src: `/icons/launch-v4/${maskable?'maskable':'icon'}-${size}.png`, sizes: `${size}x${size}`, type:'image/png', purpose: maskable ? 'maskable' as const : 'any' as const,
})));
const IOS_DEVICES = [[440,956,3],[430,932,3],[420,912,3],[402,874,3],[393,852,3],[390,844,3],[414,896,2],[375,667,2],[834,1194,2],[820,1180,2]] as const;
export const APPLE_STARTUP_IMAGES = IOS_DEVICES.map(([w,h,r]) => ({
  url: `/icons/launch-v4/startup-${w*r}x${h*r}.png`,
  media: `(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${r}) and (orientation: portrait)`,
}));
export const LAUNCH_ASSETS = [...LAUNCH_ICONS.map(i=>i.src),...APPLE_STARTUP_IMAGES.map(i=>i.url)].map(url=>url.split('/').at(-1)!);
