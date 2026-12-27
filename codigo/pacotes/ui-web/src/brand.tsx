// Brand pieces of the entry screens (Login, Termos, Criar sua família, Aceitar convite), as the approved
// prototypes draw them: the symbol with the name, the large wordmark and the block
// illustration of the cover (05-design/marca). Illustration only: no tokens of components here.

import type { ReactNode } from 'react';

const cx = (...parts: ReadonlyArray<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

/** Brand symbol: four blocks cut from the brand art (ADR-0080). Decorative: the name next to it is the accessible text. */
export function BrandSymbol() {
  return (
    <svg className="mfp-brand-symbol" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <g transform="translate(-2.4 -2.4) scale(1.1)">
        <rect className="a" x="6" y="6" width="17" height="21" rx="4.5" />
        <circle className="b" cx="33.5" cy="14.5" r="8.5" />
        <rect className="c" x="25" y="25" width="17" height="17" rx="4.5" />
        <rect className="n" x="6" y="29" width="17" height="13" rx="4.5" />
      </g>
    </svg>
  );
}

/** Symbol with the name beside it (`showName={false}` for the symbol alone). */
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

export interface EntryFormProps {
  /** Back button, above the title. */
  readonly back: ReactNode;
  readonly title: string;
  readonly intro: string;
  /** Of the form: the submit button sits in `actions`, outside of it, and points here (`form={id}`). */
  readonly id: string;
  readonly onSubmit: () => void;
  readonly children: ReactNode;
  readonly actions: ReactNode;
}

/** Entry screen with one form: back button, title and introduction on top, the fields below, the actions at the bottom. */
export function EntryForm({ back, title, intro, id, onSubmit, children, actions }: EntryFormProps) {
  return (
    <EntryScreen
      top={
        <>
          <div className="mfp-entry__head">
            {back}
            <div>
              <h1 className="mfp-text-h1">{title}</h1>
              <p className="mfp-text-body mfp-text-secondary">{intro}</p>
            </div>
          </div>
          <form
            id={id}
            className="mfp-stack mfp-entry__form"
            aria-label={title}
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              onSubmit();
            }}
          >
            {children}
          </form>
        </>
      }
      bottom={actions}
    />
  );
}
