export const PLUS = 'M12 5v14M5 12h14';
export const HISTORY = 'M3 12a9 9 0 1 0 3-6.7M3 4v4h4M12 8v4l3 2';
export const TRASH = 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13';
export const BACK = 'M15 6l-6 6 6 6';
export const LIST = 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01';
export const LINK = 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7';
export const CAMERA = 'M4 7h3l2-2h6l2 2h3v12H4zM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6';
export const GALLERY = 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.5 9.5h.01';
export const MICROPHONE = 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3';
export const CLOSE = 'M6 6l12 12M18 6 6 18';

/** Line icon of the prototypes, decorative: the name comes from the text or label beside it. */
export function Glyph({ d }: { readonly d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
