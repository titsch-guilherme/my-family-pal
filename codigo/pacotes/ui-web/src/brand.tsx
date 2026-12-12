// Brand pieces of the entry screens (Login, Termos, Criar sua família, Aceitar convite), as the approved
// prototypes draw them: the K3 symbol on the brand tile with the name, the large wordmark and the block
// illustration of the cover (05-design/marca). Illustration only: no tokens of components here.

import type { ReactNode } from 'react';

const cx = (...parts: ReadonlyArray<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

const F_PATH =
  'M27.16 14.7Q27.66 14.7 27.98 14.57Q28.31 14.44 28.57 14.33Q28.83 14.21 29.1 14.21Q29.49 14.21 29.7 14.41Q29.9 14.61 30.03 15.11L31.14 19.13Q31.24 19.43 31.08 19.62Q30.92 19.82 30.63 19.87Q30.37 19.91 30.14 19.82Q29.91 19.72 29.76 19.4Q29.08 17.97 28.48 17.23Q27.89 16.5 27.25 16.23Q26.61 15.97 25.74 15.97H22.81V31.47Q22.81 31.75 22.97 31.95Q23.14 32.14 23.49 32.21L24.7 32.37Q25.03 32.43 25.16 32.58Q25.3 32.74 25.3 33.02Q25.3 33.28 25.11 33.44Q24.93 33.6 24.54 33.6H17.43Q17.03 33.6 16.85 33.44Q16.67 33.28 16.67 33.02Q16.67 32.55 17.2 32.37L17.99 32.21Q18.33 32.12 18.49 31.93Q18.65 31.75 18.65 31.47V16.83Q18.65 16.55 18.49 16.37Q18.33 16.19 17.99 16.09L17.2 15.93Q16.67 15.75 16.67 15.28Q16.67 15.01 16.85 14.86Q17.03 14.7 17.43 14.7ZM21.2 23.92H25.47Q26.35 23.92 26.72 23.58Q27.09 23.23 27.28 22.23Q27.36 21.95 27.51 21.82Q27.66 21.69 27.89 21.68Q28.41 21.64 28.55 22.19L29.56 26.28Q29.64 26.59 29.55 26.78Q29.45 26.97 29.21 27.05Q28.95 27.13 28.74 27.05Q28.52 26.96 28.33 26.7Q27.95 26.09 27.64 25.76Q27.32 25.43 26.93 25.3Q26.54 25.18 25.92 25.18H21.2Z';

/** K3 symbol ("F na bola rosé"), decorative: the name next to it is the accessible text. */
export function BrandSymbol() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <circle cx="24" cy="24" r="18" fill="#D9A39B" />
      <path fill="#384129" d={F_PATH} />
    </svg>
  );
}

/** Symbol on the brand tile, with the name beside it (omit `name` for the tile alone). */
export function BrandLogo({ name = 'My Family Pal', showName = true, className }: { readonly name?: string; readonly showName?: boolean; readonly className?: string }) {
  return (
    <span className={cx('mfp-brand-lockup', className)}>
      <span className="mfp-brand-lockup__symbol">
        <BrandSymbol />
      </span>
      {showName ? name : null}
    </span>
  );
}

/** Block illustration of the cover (sálvia, rosé, abeto, nogueira); scales to cover its box. */
export function BrandArt({ className }: { readonly className?: string }) {
  const dots: ReactNode[] = [];
  for (const cy of [184, 216, 248]) for (const cx_ of [240, 272, 304, 336, 368, 400, 432]) dots.push(<circle key={`${cx_}-${cy}`} cx={cx_} cy={cy} r="12" />);
  return (
    <div className={cx('mfp-brand-art', className)}>
      <svg viewBox="0 0 480 288" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <rect className="a" x="0" y="-28" width="200" height="212" rx="28" />
        <rect className="b" x="208" y="16" width="128" height="128" rx="64" />
        <rect className="c" x="344" y="0" width="136" height="176" rx="28" />
        <rect className="n" x="0" y="192" width="200" height="108" rx="28" />
        <rect className="e" x="208" y="152" width="272" height="148" rx="28" />
        <g className="d">{dots}</g>
      </svg>
    </div>
  );
}

export interface EntryScreenProps {
  /** Top group (logo, title, content); `bottom` is anchored at the bottom of the pane in compact. */
  readonly top?: ReactNode;
  readonly bottom?: ReactNode;
  /** Illustration above the content in compact and medium (Login). The side illustration shows from expanded up. */
  readonly inlineArt?: boolean;
  readonly className?: string;
  /** Without `top`/`bottom`: the pane's own blocks, spread over the height (first on top, last at the bottom). */
  readonly children?: ReactNode;
}

/**
 * Entry screens without app navigation: one column with the content on top and the actions anchored at the bottom
 * (compact), centered card column (medium) and illustration beside the form (expanded and wider).
 */
export function EntryScreen({ top, bottom, inlineArt, className, children }: EntryScreenProps) {
  return (
    <div className={cx('mfp-entry', className)}>
      <div className="mfp-entry__art">
        <BrandArt />
      </div>
      <div className="mfp-entry__pane">
        {top !== undefined || inlineArt ? (
          <div className="mfp-entry__top">
            {inlineArt ? <BrandArt className="mfp-entry__inline-art" /> : null}
            {top}
          </div>
        ) : null}
        {children}
        {bottom ? <div className="mfp-entry__bottom">{bottom}</div> : null}
      </div>
    </div>
  );
}
