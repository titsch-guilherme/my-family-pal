// Privacy Policy and Terms of Use (RF-LND-LEGAL-001..003), layout of the approved LandingPrivacidade prototype:
// version and effective date at the top, draft banner while the text is not approved, table of contents.

import { Accordion, Banner } from '@mfp/ui';
import { LEGAL_CHROME, LEGAL_VERSIONS, PRIVACY, TERMS, legalMetaLine, type LegalDocId, type LegalSection } from '../../../domain/legal.ts';
import { formatLongDate } from '../../../domain/locale.ts';
import { PAGE_PATHS } from '../../../domain/site.ts';
import { useSite } from './site-context.tsx';

const Toc = ({ sections, className }: { readonly sections: readonly LegalSection[]; readonly className?: string }) => (
  <ol className={className}>
    {sections.map((section) => (
      <li key={section.id}>
        <a href={`#${section.id}`}>{section.title}</a>
      </li>
    ))}
  </ol>
);

export function LegalPage({ doc }: { readonly doc: LegalDocId }) {
  const site = useSite();
  const chrome = LEGAL_CHROME[site.locale];
  const content = (doc === 'privacy' ? PRIVACY : TERMS)[site.locale];
  const version = LEGAL_VERSIONS[doc];
  const meta = legalMetaLine(version.draft ? chrome.draftMeta : chrome.meta, version.version, formatLongDate(version.effective, site.locale));
  const deleteHref = site.localize(PAGE_PATHS['delete-account']);

  return (
    <div className="lp-wrap lp-doc">
      <header className="lp-doc__head">
        <h1 className="lp-h1 lp-h1--page" id="doc-t">
          {content.title}
        </h1>
        <p className="lp-doc__meta" data-legal-version={version.version}>
          {meta}
        </p>
        {version.draft ? (
          <Banner tone="warning" title={chrome.draftTitle} className="lp-legal-draft">
            {chrome.draftBody}
          </Banner>
        ) : null}
        <p className="lp-lead">{content.lead}</p>
        {content.changes.length > 0 ? (
          <Banner tone="info" title={chrome.changesTitle} className="lp-legal-draft">
            <ul>
              {content.changes.map((change) => (
                <li key={change}>{change}</li>
              ))}
            </ul>
          </Banner>
        ) : null}
      </header>
      <aside className="lp-doc__aside" aria-label={chrome.toc}>
        <nav className="lp-toc lp-toc--wide" aria-label={chrome.toc}>
          <p className="lp-toc__title">{chrome.toc}</p>
          <Toc sections={content.sections} />
        </nav>
        <div className="lp-toc lp-toc--compact">
          <Accordion items={[{ id: 'toc', summary: chrome.toc, content: <Toc sections={content.sections} /> }]} />
        </div>
      </aside>
      <div className="lp-doc__body lp-prose">
        {content.sections.map((section) => (
          <section key={section.id} id={section.id} aria-labelledby={`h-${section.id}`}>
            <h2 id={`h-${section.id}`}>{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {section.list ? (
              <ul>
                {section.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
            {section.deleteLink ? (
              <p>
                <a className="mfp-link" href={deleteHref}>
                  {section.deleteLink}
                </a>
              </p>
            ) : null}
          </section>
        ))}
      </div>
    </div>
  );
}

export const PrivacyPage = () => <LegalPage doc="privacy" />;
export const TermsPage = () => <LegalPage doc="terms" />;
