import { Banner, BannerIcon, BrandLogo, Button, EmptyState, EntryScreen } from '@mfp/ui';
import { AuthError } from '@mfp/web-auth';
import { useSession, useSessionProvider } from '@mfp/web-auth/react';
import { routes } from '@mfp/web-navigation';
import { termsRefused } from '@mfp/web-runtime/device-storage';
import { usePasswordSignInEnabled } from '@mfp/web-runtime/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';
import { t } from '../texts.ts';
import { MailIcon } from './password-parts.tsx';
import { PasswordSignInForm, PasswordSignInNotice, type SignInRefusal } from './password-sign-in-form.tsx';
import { safeReturnTo } from './return-to.ts';

export { safeReturnTo };

/** Exige sessão; anônimo vai para o login com `returnTo`. */
export function RequireSession(props: { readonly children?: ReactNode }) {
  const { status } = useSession();
  const location = useLocation();
  useEffect(() => {
    if (status === 'authenticated') termsRefused.clear();
  }, [status]);
  if (status === 'unknown') return <p role="status">{t.shell.checkingSession}</p>;
  // Refusing the terms signs out and stays on "Conta não criada" (RF-IDF-AUTH-011 C02). With Cognito the page leaves for
  // its logout and opens again at the start of the app: the mark left in the tab brings the person back here.
  const signedOutHere = (location.state as { signedOut?: boolean } | null)?.signedOut === true;
  if (status === 'anonymous' && !signedOutHere && termsRefused.marked()) return <Navigate to={routes.account.terms()} replace state={{ signedOut: true }} />;
  if (status === 'anonymous' && !signedOutHere) return <Navigate to={routes.auth.signIn(`${location.pathname}${location.search}`)} replace />;
  return props.children;
}

const LOCK = 'M7 11h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2zM8 11V8a4 4 0 0 1 8 0v3';

interface SignInError {
  readonly tone: 'danger' | 'info' | 'warning';
  readonly icon?: ReactNode;
  readonly title?: string;
  readonly body: string;
}

/** Error states of the Login screen (approved prototype): `?error=` set by the callback. */
function signInError(code: string | null): SignInError | null {
  if (code === 'failed') return { tone: 'danger', body: t.intro.failed };
  if (code === 'expired') return { tone: 'info', icon: <BannerIcon path="M12 7v5l3 2" />, body: t.intro.expired };
  if (code === 'restricted') return { tone: 'warning', icon: <BannerIcon circle={false} path={LOCK} />, title: t.intro.restrictedTitle, body: t.intro.restrictedBody };
  return null;
}

/** Entry screen of the web-app (RF-IDF-AUTH-009, RF-IDF-SENHA-003): Google and, with the toggle on, e-mail and password. */
export function SignInPage() {
  const session = useSessionProvider();
  const { status } = useSession();
  const [params] = useSearchParams();
  const location = useLocation();
  const returnTo = safeReturnTo(params.get('returnTo'));
  const error = signInError(params.get('error'));
  const [busy, setBusy] = useState(false);
  const passwordSignIn = usePasswordSignInEnabled() === true;
  const [refusal, setRefusal] = useState<SignInRefusal | null>(null);
  // First name of who invited, when the person comes from the invite (RF-IDF-SENHA-003 C07).
  const inviter = passwordSignIn ? (location.state as { inviter?: string } | null)?.inviter : undefined;

  if (status === 'authenticated') return <Navigate to={returnTo} replace />;
  // Layout of the approved Login and LoginComSenha prototypes: cover art, lockup on top and the actions at the bottom.
  return (
    <main className="mfp-app mfp-entry-host" id="conteudo">
      <EntryScreen
        inlineArt
        top={
          <div className="mfp-entry__lockup">
            <BrandLogo showName={false} />
            <h1 className="mfp-entry__wordmark">My Family Pal</h1>
          </div>
        }
        bottom={
          <>
            {error && !refusal ? (
              <Banner tone={error.tone} role={error.tone === 'info' ? 'status' : 'alert'} icon={error.icon} title={error.title}>
                {error.body}
              </Banner>
            ) : null}
            {inviter ? (
              <Banner tone="info" icon={<MailIcon />}>
                {t.password.inviteSignIn(inviter)}
              </Banner>
            ) : null}
            {passwordSignIn ? <PasswordSignInNotice refusal={refusal} /> : null}
            <Button
              variant="google"
              size="lg"
              block
              busy={busy}
              onClick={() => {
                if (busy) return;
                setBusy(true);
                session.signIn({ returnTo }).finally(() => setBusy(false));
              }}
            >
              {busy ? t.intro.signingIn : t.intro.continue}
            </Button>
            {passwordSignIn ? <PasswordSignInForm returnTo={params.get('returnTo') ?? undefined} onRefusal={setRefusal} /> : null}
            {inviter ? null : <p className="mfp-text-body-sm mfp-text-secondary mfp-entry__hint">{t.intro.inviteHint}</p>}
            <p className="mfp-text-caption mfp-text-secondary mfp-entry__hint" style={{ lineHeight: 1.5 }}>
              {t.intro.legalParts[0]}
              <a className="mfp-link" href="/terms" target="_blank" rel="noreferrer">
                {t.intro.legalParts[1]}
              </a>
              {t.intro.legalParts[2]}
              <a className="mfp-link" href="/privacy" target="_blank" rel="noreferrer">
                {t.intro.legalParts[3]}
              </a>
              {t.intro.legalParts[4]}
            </p>
          </>
        }
      />
    </main>
  );
}

/** `/app/auth/callback?code&state`: conclui o PKCE e volta para onde o usuário estava. */
export function AuthCallbackPage() {
  const session = useSessionProvider();
  const navigate = useNavigate();
  const [failed, setFailed] = useState<{ readonly goingTo: string | undefined } | null>(null);
  const started = useRef(false);

  useEffect(() => {
    // StrictMode executa efeitos duas vezes em dev; o code só pode ser trocado uma vez.
    if (started.current) return;
    started.current = true;
    session
      .handleRedirectCallback(globalThis.location.href)
      .then(({ returnTo }) => navigate(safeReturnTo(returnTo), { replace: true }))
      .catch((error: unknown) => {
        // A refused reauthentication keeps the session: back to the profile, which says that nothing was deleted (RF-IDF-AUTH-010 C08).
        if (error instanceof AuthError && error.returnTo) return navigate(safeReturnTo(error.returnTo), { replace: true, state: { reauthRefused: true } });
        // Cognito answers the pre-sign-up rejection of the dev allowlist in the redirect (RF-IDF-AUTH-009 C02).
        const description = new URL(globalThis.location.href).searchParams.get('error_description') ?? '';
        if (/invit|allowlist|not allowed/i.test(description)) navigate(`${routes.auth.signIn()}?error=restricted`, { replace: true });
        else {
          const goingTo = error instanceof AuthError ? error.goingTo : undefined;
          // Gave up at Google: back to where the sign-in started, the invite included, with no error (RF-IDF-AUTH-007 C01, FL-IDF-CONVITE-03 E2).
          if (error instanceof AuthError && error.code === 'cancelled') navigate(safeReturnTo(goingTo), { replace: true });
          else setFailed({ goingTo });
        }
        return undefined;
      });
  }, [session, navigate]);

  if (!failed) return <p role="status">{t.shell.finishingSignIn}</p>;
  return (
    <EmptyState
      role="alert"
      tone="danger"
      title={t.shell.signInFailedTitle}
      actions={<Button onClick={() => navigate(failed.goingTo ? safeReturnTo(failed.goingTo) : routes.auth.signIn(), { replace: true })}>{t.common.retry}</Button>}
    />
  );
}
