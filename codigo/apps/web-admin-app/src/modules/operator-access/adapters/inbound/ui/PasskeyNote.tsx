import { t } from './texts.ts';

/** Under what is asked: confirming asks for the passkey too. */
export const PasskeyNote = () => (
  <p className="mfp-inline-confirm__passkey">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="8" cy="15" r="4" />
      <path d="M10.8 12.2 20 3M17 6l3 3" />
    </svg>
    {t.ops.passkeyRequired}
  </p>
);
