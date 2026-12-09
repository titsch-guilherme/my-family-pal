// Termos de Uso e Política de Privacidade no primeiro acesso (RF-IDF-AUTH-011). Accepting creates the account
// with the accepted version; refusing signs out and nothing is created.
import { Banner, Button, Card, EmptyState, ListItem } from '@mfp/ui';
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
      <div>
        <EmptyState
          title={t.terms.refusedTitle}
          body={t.terms.refusedBody}
          actions={
            <Button variant="outline" size="lg" block onClick={() => void session.signIn({ returnTo: routes.account.start() })}>
              {t.terms.backToStart}
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="mfp-stack" style={{ ['--mfp-stack-gap' as string]: 'var(--mfp-space-6)' }}>
      <p className="mfp-text-label">{t.terms.brand}</p>
      <div>
        {name ? <p className="mfp-text-label mfp-text-secondary">{t.terms.hello(name)}</p> : null}
        <h1 className="mfp-text-h1" style={{ marginTop: 6 }}>
          {t.terms.title}
        </h1>
        <p className="mfp-text-body mfp-text-secondary" style={{ marginTop: 10 }}>
          {t.terms.lead}
        </p>
      </div>
      <Card>
        <ul className="mfp-list mfp-list--divided">
          <li>
            <ListItem as="a" href={legalHref('terms', uiLocale())} target="_blank" rel="noreferrer" title={t.terms.terms} meta={t.terms.version} chevron />
          </li>
          <li>
            <ListItem as="a" href={legalHref('privacy', uiLocale())} target="_blank" rel="noreferrer" title={t.terms.policy} meta={t.terms.version} chevron />
          </li>
        </ul>
      </Card>
      <p className="mfp-text-body-sm mfp-text-secondary">{t.terms.pending}</p>
      {failed ? (
        <Banner tone="danger" role="alert">
          {t.terms.error}
        </Banner>
      ) : null}
      <div className="mfp-stack">
        <Button
          size="lg"
          block
          busy={busy}
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setFailed(false);
            try {
              await useCases.acceptTerms();
              await client.invalidateQueries();
              navigate(routes.family.create(), { replace: true });
            } catch {
              setFailed(true);
            } finally {
              setBusy(false);
            }
          }}
        >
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
      </div>
    </div>
  );
}
