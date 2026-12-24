// Cookie notice and preferences panel, without blocking the page (no cookie wall, RN-LND-COOKIES-004). The notice
// never covers the main call of the hero (DEC-1040): right corner on wide screens, top of the page flow below 840 px.
// Decline and Accept take one tap each; nothing is pre-selected.

import { Checkbox, ConsentBanner } from '@mfp/ui';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { useConsent } from '../../../di/consent-context.tsx';
import { CONSENT_TEXTS, formatDecisionDate, type ConsentLocale as Locale } from '@mfp/web-consent';

export interface ConsentUiProps {
  readonly locale: Locale;
  /** Privacy Policy cookies section in the page language. */
  readonly policyHref: string;
}

export function ConsentUi({ locale, policyHref }: ConsentUiProps) {
  const consent = useConsent();
  const t = CONSENT_TEXTS[locale];
  if (consent.panelOpen) return <PreferencesPanel locale={locale} policyHref={policyHref} />;
  if (consent.choice) return null;
  // Before the choice is read the notice is already in the HTML, so it does not push the page after the first paint;
  // `consent-early.js` tells the CSS whether to show it.
  const pending = consent.choice === undefined;
  return (
    <div className={`lp-consent lp-consent--notice${pending ? ' lp-consent--pending' : ''}`} data-nosnippet="">
      <ConsentBanner
        regionLabel={t.region}
        title={t.title}
        body={
          <>
            {t.body}{' '}
            <a className="mfp-link" href={policyHref}>
              {t.policy}
            </a>
            .
          </>
        }
        rejectLabel={t.reject}
        preferencesLabel={t.customize}
        acceptLabel={t.accept}
        onReject={() => consent.decide('rejected')}
        onAccept={() => consent.decide('accepted')}
        onPreferences={consent.openPanel}
      />
    </div>
  );
}

function PreferencesPanel({ locale, policyHref }: ConsentUiProps) {
  const consent = useConsent();
  const t = CONSENT_TEXTS[locale];
  const titleId = useId();
  const [analyticsOn, setAnalyticsOn] = useState(consent.choice?.status === 'accepted');
  const heading = useRef<HTMLParagraphElement>(null);
  // Focus goes to the title on open and back to whoever opened the panel (the footer link) when it closes by
  // Close, Cancel, Save or Esc (cr01 LND-002).
  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
    heading.current?.focus();
    return () => {
      if (opener?.isConnected) opener.focus();
    };
  }, []);
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    consent.closePanel();
  };

  const current = consent.choice
    ? (consent.choice.status === 'accepted' ? t.current.accepted : t.current.rejected).replace('{date}', formatDecisionDate(consent.choice.decidedAt, locale))
    : t.current.none;

  return (
    <div className="lp-consent">
      <section className="mfp-banner mfp-banner--info" role="dialog" aria-modal="false" aria-labelledby={titleId} onKeyDown={onKeyDown}>
        <div className="mfp-banner__content">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--mfp-space-2)' }}>
            <p className="mfp-banner__title" id={titleId} tabIndex={-1} ref={heading}>
              {t.panelTitle}
            </p>
            <button type="button" className="mfp-icon-button lp-consent__close" aria-label={t.close} onClick={consent.closePanel}>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <p className="lp-consent__current">
            <strong>{t.currentLabel}</strong> {current}
          </p>
          <div className="mfp-banner__body">
            <p>
              {t.validity}{' '}
              <a className="mfp-link" href={policyHref}>
                {t.policy}
              </a>
              .
            </p>
          </div>
          <fieldset className="lp-consent__prefs" style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="lp-hidden">{t.categories}</legend>
            <Checkbox label={t.necessaryTitle} description={t.necessaryBody} checked disabled readOnly />
            <Checkbox label={t.analyticsTitle} description={t.analyticsBody} checked={analyticsOn} onChange={(event) => setAnalyticsOn(event.currentTarget.checked)} />
          </fieldset>
          <div className="mfp-banner__actions">
            <button type="button" className="mfp-button mfp-button--text mfp-button--sm" onClick={consent.closePanel}>
              {t.cancel}
            </button>
            <button type="button" className="mfp-button mfp-button--primary mfp-button--sm" onClick={() => consent.decide(analyticsOn ? 'accepted' : 'rejected')}>
              {t.save}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
