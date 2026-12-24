export const PLUS = 'M12 5v14M5 12h14';
export const HISTORY = 'M3 12a9 9 0 1 0 3-6.7M3 4v4h4M12 8v4l3 2';
export const TRASH = 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13';
export const BACK = 'M15 6l-6 6 6 6';
export const LIST = 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01';

/** Line icon of the prototypes, decorative: the name comes from the text or label beside it. */
export function Glyph({ d }: { readonly d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
