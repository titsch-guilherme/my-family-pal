// "Get the app" call to action used by the hero, the home final call and the features page (RF-LND-INICIO-003,
// -010, RF-LND-RECURSOS-006). Waitlist mode replaces the store badges with the sign-up (RN-LND-ESPERA-001).

import { StoreBadge, StoreBadges } from '@mfp/ui';
import { useEffect, useState } from 'react';
import { GET_APP, detectPlatform, planGetApp, type Platform } from '../../../domain/get-app.ts';
import { useSite, type CtaPlacement } from './site-context.tsx';

export function GetAppCta({ placement, showNote = false }: { readonly placement: CtaPlacement; readonly showNote?: boolean }) {
  const site = useSite();
  // Pre-rendered HTML has no device: it shows the computer options and adapts after hydration.
  const [platform, setPlatform] = useState<Platform>('other');
  useEffect(() => setPlatform(detectPlatform(globalThis.navigator?.userAgent, globalThis.navigator?.maxTouchPoints)), []);

  if (site.mode === 'waitlist') return <>{site.renderWaitlist(placement)}</>;

  const t = GET_APP[site.locale];
  const plan = planGetApp(platform, site.storeListings);
  return (
    <>
      <div className="lp-hero__cta lp-cta" data-platform={platform}>
        {plan.stores.length > 0 ? (
          <StoreBadges>
            {plan.stores.map((store) => (
              <span key={store.id} onClickCapture={() => site.track('cta_click', { target: store.id })}>
                <StoreBadge store={store.id} href={store.href} small={t.store[store.id].small} ariaLabel={t.store[store.id].ariaLabel} />
              </span>
            ))}
          </StoreBadges>
        ) : null}
        <a
          className={`mfp-button mfp-button--${plan.webIsPrimary ? 'primary' : 'secondary'} mfp-button--lg`}
          href={site.webAppHref}
          onClick={() => site.track('cta_click', { target: 'web-app' })}
        >
          {t.web}
        </a>
      </div>
      {showNote ? <p className="lp-hero__note">{t.note}</p> : null}
    </>
  );
}
