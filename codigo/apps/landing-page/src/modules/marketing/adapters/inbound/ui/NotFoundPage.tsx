// SPDX-FileCopyrightText: 2026 Guilherme Titschkoski
// SPDX-License-Identifier: LicenseRef-MFP-Proprietary
// Derives-From: RF-LND-INEXISTENTE-001, RN-LND-INEXISTENTE-001, RN-LND-INEXISTENTE-002

// 404 (RF-LND-INEXISTENTE-001): ways back home, a hint for broken invite links, never indexed.

import { NOT_FOUND } from '../../../domain/not-found.ts';
import { PAGE_PATHS } from '../../../domain/site.ts';
import { useSite } from './site-context.tsx';

export function NotFoundPage() {
  const site = useSite();
  const t = NOT_FOUND[site.locale];
  return (
    <>
    <section className="lp-wrap lp-404" aria-labelledby="nf-t">
      <div className="lp-404__text">
        <p className="lp-404__code">{t.code}</p>
        <h1 className="lp-h1 lp-h1--page" id="nf-t">
          {t.title}
        </h1>
        <p className="lp-lead">{t.lead}</p>
        <p className="lp-body">{t.invite}</p>
      </div>
      <div className="lp-404__art" aria-hidden="true">
        <span />
        <span />
        <span />
        <i />
      </div>
    </section>
    {/* ActionDock (rule 11): the ways back stay fixed at the bottom of the page, secondary first. */}
    <div className="mfp-action-dock lp-action-dock">
      <a className="mfp-button mfp-button--outline mfp-button--lg" href={site.localize(PAGE_PATHS.features)}>
        {t.features}
      </a>
      <a className="mfp-button mfp-button--primary mfp-button--lg" href={site.localize(PAGE_PATHS.home)}>
        {t.home}
      </a>
    </div>
    </>
  );
}
