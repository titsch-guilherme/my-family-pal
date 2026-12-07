import type { NavIcon } from '@mfp/web-navigation';

// Traços simples (24×24, stroke) só para o esqueleto; a iconografia oficial vem de ADR-0029.
const PATHS: Readonly<Record<NavIcon, string>> = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  family: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-3 3-5 6-5s6 2 6 5M12 20c0-3 2-5 4-5s6 2 6 5',
  food: 'M12 21c5 0 8-4 8-9H4c0 5 3 9 8 9zM12 12V5M9 7l3-3 3 3',
  recipe: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM9 9h6M9 13h6',
  menu: 'M4 5h16v15H4zM4 9h16M9 5V3M15 5V3',
  workout: 'M3 10v4M6 8v8M18 8v8M21 10v4M6 12h12',
  goal: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  assistant: 'M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM19 15l1 2 2 1-2 1-1 2-1-2-2-1 2-1z',
  account: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6',
};

export function NavGlyph(props: { readonly icon: NavIcon }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[props.icon]} />
    </svg>
  );
}
