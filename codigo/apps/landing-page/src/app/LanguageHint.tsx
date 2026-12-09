// "Ver em português?" strip (RF-LND-IDIOMA-003): only on en-US pages, when the browser prefers Portuguese and
// nothing was chosen or dismissed. Never redirects by itself.

import { LANGUAGE_HINT } from '../modules/marketing/index.ts';

export interface LanguageHintProps {
  readonly href: string;
  readonly onAccept: () => void;
  readonly onDismiss: () => void;
}

export function LanguageHint({ href, onAccept, onDismiss }: LanguageHintProps) {
  return (
    <section className="lp-langhint" aria-label={LANGUAGE_HINT.region} lang="pt-BR">
      <div className="lp-wrap lp-langhint__inner">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        </svg>
        <p className="lp-langhint__text">{LANGUAGE_HINT.question}</p>
        <div className="lp-langhint__actions">
          <a className="mfp-button mfp-button--primary mfp-button--sm" href={href} hrefLang="pt-BR" onClick={onAccept}>
            {LANGUAGE_HINT.accept}
          </a>
          <button type="button" className="mfp-button mfp-button--text mfp-button--sm" onClick={onDismiss}>
            {LANGUAGE_HINT.dismiss}
          </button>
        </div>
      </div>
    </section>
  );
}
