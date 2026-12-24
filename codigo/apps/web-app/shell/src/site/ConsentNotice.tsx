// Cookie notice of the web-app: the same choice as the landing on the same origin (RN-LND-COOKIES-008). A current
// choice made on the landing is respected without asking again; no choice, an expired one or one made for older
// analytics purposes shows the notice (RN-LND-COOKIES-007). Fixed at the bottom without blocking the app.

import { Checkbox, ConsentBanner } from '@mfp/ui';
import { CONSENT_TEXTS, decide, type ConsentLocale, type ConsentStore } from '@mfp/web-consent';
import { legalHref } from '@mfp/web-navigation';
import { useState } from 'react';

export interface ConsentNoticeProps {
  readonly store: ConsentStore;
  readonly locale: ConsentLocale;
  readonly now?: () => Date;
  /** The person has just chosen. */
  readonly onDecided?: () => void;
}

export function ConsentNotice({ store, locale, now = () => new Date(), onDecided }: ConsentNoticeProps) {
  const [choice, setChoice] = useState(() => store.read());
  const [panel, setPanel] = useState(false);
  const [analyticsOn, setAnalyticsOn] = useState(false);
  const t = CONSENT_TEXTS[locale];
  const policy = (
    <a className="mfp-link" href={legalHref('privacy', locale, 'cookies')}>
      {t.policy}
    </a>
  );
  const save = (status: 'accepted' | 'rejected') => {
    const next = decide(status, now());
    store.write(next);
    setChoice(next);
    onDecided?.();
  };
  if (choice) return null;
  if (panel) {
    return (
      <div className="mfp-consent-dock">
        <section className="mfp-banner mfp-banner--info" role="dialog" aria-modal="false" aria-label={t.panelTitle}>
          <div className="mfp-banner__content">
            <p className="mfp-banner__title">{t.panelTitle}</p>
            <div className="mfp-banner__body">
              <p>
                {t.validity} {policy}.
              </p>
            </div>
            <Checkbox label={t.necessaryTitle} description={t.necessaryBody} checked disabled readOnly />
            <Checkbox label={t.analyticsTitle} description={t.analyticsBody} checked={analyticsOn} onChange={(event) => setAnalyticsOn(event.currentTarget.checked)} />
            <div className="mfp-banner__actions">
              <button type="button" className="mfp-button mfp-button--text mfp-button--sm" onClick={() => setPanel(false)}>
                {t.cancel}
              </button>
              <button type="button" className="mfp-button mfp-button--primary mfp-button--sm" onClick={() => save(analyticsOn ? 'accepted' : 'rejected')}>
                {t.save}
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }
  return (
    <div className="mfp-consent-dock">
      <ConsentBanner
        regionLabel={t.region}
        title={t.title}
        body={
          <>
            {t.body} {policy}.
          </>
        }
        rejectLabel={t.reject}
        preferencesLabel={t.customize}
        acceptLabel={t.accept}
        onReject={() => save('rejected')}
        onAccept={() => save('accepted')}
        onPreferences={() => setPanel(true)}
      />
    </div>
  );
}
