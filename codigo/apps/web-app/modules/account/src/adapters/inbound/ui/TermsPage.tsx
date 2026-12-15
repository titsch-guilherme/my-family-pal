// Terms of Use and Privacy Policy on first access (RF-IDF-AUTH-011). Accepting creates the account
// with the accepted version (or records a newer version for an existing account, C03); refusing signs out and nothing
// is created.
import { Banner, BrandLogo, Button, EntryScreen, ListItem, ListItemIcon } from '@mfp/ui';
import { useSession, useSessionProvider } from '@mfp/web-auth/react';
import { legalHref, routes, uiLocale } from '@mfp/web-navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { firstName } from '../../../domain/account.ts';
import { useAccountUseCases } from '../../../di/account-dependencies.tsx';
import { t } from './texts.ts';

export function TermsPage() {
  const useCases = useAccountUseCases();
  const session = useSessionProvider();
  const { session: current } = useSession();
  const navigate = useNavigate();
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [refused, setRefused] = useState(false);
  const name = firstName(current?.user.name ?? '');

  if (refused) {
    return (
      <EntryScreen
        top={
          <>
            <BrandLogo />
            <Banner tone="warning" role="status" title={t.terms.refusedTitle}>
              {t.terms.refusedBody}
            </Banner>
          </>
        }
        bottom={
          <Button size="lg" block onClick={() => void session.signIn({ returnTo: routes.account.start() })}>
            {t.terms.backToStart}
          </Button>
        }
      />
    );
  }

  const accept = async () => {
    setBusy(true);
    setFailed(false);
    try {
      const next = await useCases.acceptTerms();
      await client.invalidateQueries();
      // `accountCreated`: the read model may not have the new account yet, and "Criar sua família" waits for it
      // instead of sending the person back here (E2E journey 01 against dev, 2026-12-14).
      navigate(next === 'home' ? routes.home.root() : routes.family.create(), { replace: true, state: { accountCreated: true } });
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <EntryScreen
      top={
        <>
          <BrandLogo name={t.terms.brand} />
          <div>
            {name ? <p className="mfp-text-label mfp-text-secondary">{t.terms.hello(name)}</p> : null}
            <h1 className="mfp-text-h1" style={{ marginTop: 6 }}>
              {t.terms.title}
            </h1>
            <p className="mfp-text-body mfp-text-secondary" style={{ marginTop: 10 }}>
              {t.terms.lead}
            </p>
          </div>
          <ul className="mfp-list mfp-list--divided" aria-label={t.terms.documents}>
            <li>
              <ListItem as="a" href={legalHref('terms', uiLocale())} target="_blank" rel="noreferrer" leading={<ListItemIcon><DocumentIcon /></ListItemIcon>} title={t.terms.terms} meta={t.terms.version} chevron />
            </li>
            <li>
              <ListItem as="a" href={legalHref('privacy', uiLocale())} target="_blank" rel="noreferrer" leading={<ListItemIcon><DocumentIcon /></ListItemIcon>} title={t.terms.policy} meta={t.terms.version} chevron />
            </li>
          </ul>
          {/* Termos: the note keeps the paragraph margin of the prototype (14 px above the documents). */}
          <p className="mfp-entry-note" style={{ margin: '14px 0' }}>
            {t.terms.pending}
          </p>
        </>
      }
      bottom={
        <>
          {failed ? (
            <Banner tone="danger" role="alert">
              {t.terms.error}
            </Banner>
          ) : null}
          <Button size="lg" block busy={busy} disabled={busy} onClick={() => void accept()}>
            {busy ? t.terms.accepting : t.terms.accept}
          </Button>
          <Button
            variant="text"
            block
            disabled={busy}
            onClick={async () => {
              await session.signOut();
              setRefused(true);
            }}
          >
            {t.terms.refuse}
          </Button>
        </>
      }
    />
  );
}

function DocumentIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h6" />
    </svg>
  );
}
