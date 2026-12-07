import type { ReactNode } from 'react';

export type ServiceGlyphKey = 'water_can' | 'water_tanker' | 'ro_service' | 'plumbing' | 'borewell' | 'motor_pump' | 'tank_cleaning';

// Shared, decorative 24px vector family. No new runtime dependencies or image requests.
const artwork: Record<ServiceGlyphKey, ReactNode> = {
  water_can: <><path d="M9 3h6v4l2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9l2-2z"/><path d="M9 6h6M7 12h10M7 17h10"/></>,
  water_tanker: <><rect x="2" y="5" width="13" height="10" rx="4"/><path d="M15 9h4l3 4v5h-2M2 15v3h3m4 0h7M18 9v4h4"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></>,
  ro_service: <><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M5 8h14M9 16a3 3 0 0 0 6 0c0-1.5-3-4.5-3-4.5S9 14.5 9 16ZM10 5.5h4"/></>,
  plumbing: <path d="M14.5 6.5a5 5 0 0 0-6.2 6.2l-5.4 5.4a2 2 0 0 0 2.8 2.8l5.4-5.4a5 5 0 0 0 6.2-6.2l-3 3-2.8-2.8z"/>,
  borewell: <path d="M3 7h18M8 7V3h8v4M12 7v14m-3-11 6 3-6 3 6 3-3 2M3 21h4m10 0h4"/>,
  motor_pump: <><circle cx="10" cy="12" r="6"/><circle cx="10" cy="12" r="2"/><path d="M16 10h5v4h-5M4 10H2v4h2M7 18v3m6-3v3M5 21h10M10 6V3h4"/></>,
  tank_cleaning: <><ellipse cx="11" cy="5" rx="7" ry="2.5"/><path d="M4 5v13c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-7M4 11c0 1.4 3.1 2.5 7 2.5M19 3v6m-3-3h6"/></>,
};

export default function ServiceGlyph({ service, className = 'h-5 w-5' }: { service: ServiceGlyphKey; className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{artwork[service]}</svg>;
}
