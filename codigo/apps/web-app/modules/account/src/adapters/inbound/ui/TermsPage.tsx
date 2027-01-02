// Terms of Use and Privacy Policy on first access (RF-IDF-AUTH-011). Accepting creates the account
// with the accepted version; refusing signs out and nothing is created. An account that accepted an older version sees
// "Os termos mudaram" (Termos `novaVersao`, C03) and, refusing, goes back to the sign-in: its account stays.
import { Banner, BrandLogo, Button, EntryScreen, ListItem, ListItemIcon, ProgressBar } from '@mfp/ui';
import { useSession, useSessionProvider } from '@mfp/web-auth/react';
import { legalHref, routes, uiLocale } from '@mfp/web-navigation';
import { isHttpError, retryThrottled } from '@mfp/web-networking';
import { termsRefused } from '@mfp/web-runtime/device-storage';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { firstName, legalVersions, needsNewAcceptance, termsInForce } from '../../../domain/account.ts';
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
  /** The version on the screen when the service refused it: if the new read brings another one, the person is told. */
  const [outdated, setOutdated] = useState<string | null>(null);
  const older = useRef(false);
  // Kept in the history entry: signing out renders the whole session again, and the shell lets this screen stay
  // without a session only when the entry says so (`RequireSession`).
  const { state } = useLocation();
  const signedOutHere = (state as { signedOut?: boolean } | null)?.signedOut === true;
  const refused = !current && signedOutHere;
  const [refusing, setRefusing] = useState(false);
  // The router commits the new entry in a transition: signing out before it lands would send the person to the login.
  useEffect(() => {
    if (!refusing || !signedOutHere) return;
    termsRefused.mark();
    void session.signOut();
  }, [refusing, signedOutHere, session]);
  // Opened again after the logout: said once. The page that signs out keeps the mark, because it is about to leave.
  useEffect(() => {
    if (refused && !refusing) termsRefused.clear();
  }, [refused, refusing]);
  const name = firstName(current?.user.name ?? '');
  // Signed out, there is no account to read: "Conta não criada" is on the screen.
  const context = useQuery({ queryKey: ['account', 'terms'], queryFn: ({ signal }) => useCases.readAccount({ signal }), retry: retryThrottled, enabled: !!current });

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
          <Button size="lg" block onClick={() => navigate(routes.auth.signIn(), { replace: true })}>
            {t.terms.backToStart}
          </Button>
        }
      />
    );
  }

  // Asking for the first acceptance of who already has an account, even for a moment, would say that it does not exist.
  if (context.isLoading) {
    return (
      <EntryScreen top={<BrandLogo />}>
        <ProgressBar label={t.start.loading} />
      </EntryScreen>
    );
  }
  // The account was never read: whether it exists is unknown, and the start has the message and "Tentar de novo".
  if (context.isLoadingError) return <Navigate to={routes.account.start()} replace />;
  // Once seen, it stays: accepting reads the account again just before the screen is left.
  if (context.data?.account && needsNewAcceptance(context.data.account)) older.current = true;
  const changed = older.current;
  const shown = termsInForce(context.data);
  const versions = legalVersions(shown);
  const meta = changed ? t.terms.newVersion : t.terms.version;

  const accept = async () => {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    setOutdated(null);
    try {
      const next = await useCases.acceptTerms(shown);
      await client.invalidateQueries();
      // `accountCreated`: the read model may not have the new account yet, and "Criar sua família" waits for it
      // instead of sending the person back here (E2E journey 01 against dev, 2026-12-14).
      navigate(next === 'home' ? routes.home.root() : routes.family.create(), { replace: true, state: { accountCreated: true } });
    } catch (error) {
      // Another version came into force with the screen open: it shows the new number, to be accepted by who reads it.
      if (isHttpError(error) && error.kind === 'http' && error.problem?.code === 'terms-version-outdated') {
        setOutdated(shown);
        await context.refetch();
      }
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
            {name ? <p className="mfp-text-label mfp-text-secondary">{changed ? t.terms.newHello(name) : t.terms.hello(name)}</p> : null}
            <h1 className="mfp-text-h1" style={{ marginTop: 6 }}>
              {changed ? t.terms.newTitle : t.terms.title}
            </h1>
            <p className="mfp-text-body mfp-text-secondary" style={{ marginTop: 10 }}>
              {changed ? t.terms.newLead : t.terms.lead}
            </p>
          </div>
          <ul className="mfp-list mfp-list--divided" aria-label={t.terms.documents}>
            <li>
              <ListItem as="a" href={legalHref('terms', uiLocale())} target="_blank" rel="noreferrer" leading={<ListItemIcon><DocumentIcon /></ListItemIcon>} title={t.terms.terms} meta={versions ? meta(versions.terms) : undefined} chevron />
            </li>
            <li>
              <ListItem as="a" href={legalHref('privacy', uiLocale())} target="_blank" rel="noreferrer" leading={<ListItemIcon><DocumentIcon /></ListItemIcon>} title={t.terms.policy} meta={versions ? meta(versions.privacy) : undefined} chevron />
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
          {failed && outdated !== null && outdated !== shown ? (
            <Banner tone="warning" role="alert">
              {t.terms.newerVersion}
            </Banner>
          ) : failed ? (
            <Banner tone="danger" role="alert">
              {changed ? t.profile.error : t.terms.error}
            </Banner>
          ) : null}
          <Button size="lg" block busy={busy} onClick={() => void accept()}>
            {changed ? t.terms.newAccept : busy ? t.terms.accepting : t.terms.accept}
          </Button>
          <Button
            variant="text"
            block
            disabled={busy || refusing}
            onClick={async () => {
              if (!changed) {
                setRefusing(true);
                navigate(routes.account.terms(), { replace: true, state: { signedOut: true } });
                return;
              }
              await session.signOut();
              navigate(routes.auth.signIn(), { replace: true });
            }}
          >
            {changed ? t.terms.newRefuse : t.terms.refuse}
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
