// Public account deletion page (RF-LND-LEGAL-004): informative, no form, deletes nothing (RN-LND-LEGAL-005).

import { DELETE_ACCOUNT } from '../../../domain/delete-account.ts';
import { CONTACT_EMAIL, PAGE_PATHS } from '../../../domain/site.ts';
import { useSite } from './site-context.tsx';

export function DeleteAccountPage() {
  const site = useSite();
  const t = DELETE_ACCOUNT[site.locale];
  const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t.help.subject)}`;
  return (
    <div className="lp-wrap lp-del">
      <header className="lp-del__head">
        <h1 className="lp-h1 lp-h1--page">{t.title}</h1>
        <p className="lp-lead">{t.lead}</p>
      </header>
      <section className="lp-del__block" aria-labelledby="del-steps">
        <h2 id="del-steps">{t.steps.title}</h2>
        <ol className="lp-steps-v">
          {t.steps.items.map(([strong, rest]) => (
            <li key={strong}>
              <span>
                <strong>{strong}</strong> {rest}
              </span>
            </li>
          ))}
        </ol>
        <p className="lp-body">{t.steps.web}</p>
        <div className="lp-cta">
          <a className="mfp-button mfp-button--primary mfp-button--lg" href={site.webAppHref} onClick={() => site.track('cta_click', { target: 'web-app' })}>
            {t.steps.cta}
          </a>
        </div>
      </section>
      <div className="lp-del__block">
        <section aria-labelledby="del-help">
          <h2 id="del-help">{t.help.title}</h2>
          <p className="lp-body">
            {t.help.body}{' '}
            <a className="mfp-link" href={mailto}>
              {CONTACT_EMAIL}
            </a>
          </p>
        </section>
        <section aria-labelledby="del-last">
          <h2 id="del-last">{t.lastAdult.title}</h2>
          <p className="lp-body">{t.lastAdult.body}</p>
        </section>
        <section aria-labelledby="del-dep">
          <h2 id="del-dep">{t.dependents.title}</h2>
          <p className="lp-body">{t.dependents.body}</p>
        </section>
      </div>
      <div className="lp-del__two">
        <section className="mfp-card" aria-labelledby="del-deleted">
          <h2 className="mfp-text-title" id="del-deleted">
            {t.deleted.title}
          </h2>
          <ul>
            {t.deleted.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section className="mfp-card" aria-labelledby="del-kept">
          <h2 className="mfp-text-title" id="del-kept">
            {t.kept.title}
          </h2>
          <ul>
            {t.kept.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="lp-body">
            {t.deadline}{' '}
            <a className="mfp-link" href={`${site.localize(PAGE_PATHS.privacy)}#account-deletion`}>
              {t.policyLink}
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
