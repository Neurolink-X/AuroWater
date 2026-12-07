// Small local vectors: one 24px coordinate system, no icon fonts, network requests or hooks.
const paths = {
  allServices: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  pricing: 'M3 4h8l10 10-7 7L3 10V4zM7.5 8h.01',
  howItWorks: 'M3 6l1.5 1.5L7 5M10 6h11M3 12l1.5 1.5L7 11M10 12h11M3 18l1.5 1.5L7 17M10 18h11',
  technicians: 'M14.5 6.5a5 5 0 0 0-6.2 6.2l-5.4 5.4a2 2 0 0 0 2.8 2.8l5.4-5.4a5 5 0 0 0 6.2-6.2l-3 3-2.8-2.8z',
  contact: 'M3 13v-2a9 9 0 0 1 18 0v6a4 4 0 0 1-4 4h-3M3 13h4v5H5a2 2 0 0 1-2-2v-3zM21 13h-4v5h2a2 2 0 0 0 2-2v-3z',
  blog: 'M12 6C9 4 6 4 3 4v15c3 0 6 0 9 2 3-2 6-2 9-2V4c-3 0-6 0-9 2v15',
  about: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 11v6M12 7h.01',
  partner: 'M3 9l4-5 5 2 5-2 4 5-3 6-5 5-6-5L3 9zM12 6l-4 4 3 2 3-3 5 5M7 15l3-3M10 18l3-3',
} as const;

export default function MenuGlyph({ name, className = 'h-5 w-5' }: { name: keyof typeof paths; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={paths[name]} />
    </svg>
  );
}
