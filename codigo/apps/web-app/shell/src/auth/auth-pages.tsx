import { Banner, BrandLogo, Button, EmptyState, EntryScreen } from '@mfp/ui';
import { useSession, useSessionProvider } from '@mfp/web-auth/react';
import { routes } from '@mfp/web-navigation';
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
  if (status === 'unknown') return <p role="status">{t.shell.checkingSession}</p>;
  if (status === 'anonymous') return <Navigate to={routes.auth.signIn(`${location.pathname}${location.search}`)} replace />;
  return props.children;
}

/** Error states of the Login screen (approved prototype): `?error=` set by the callback. */
const SIGN_IN_ERRORS = {
  get failed() {
    return { title: t.intro.failed };
  },
  get expired() {
    return { title: t.intro.expired };
  },
  get restricted() {
    return { title: t.intro.restrictedTitle, body: t.intro.restrictedBody };
  },
} as const;

/** Entry screen of the web-app (RF-IDF-AUTH-009, RF-IDF-SENHA-003): Google and, with the toggle on, e-mail and password. */
export function SignInPage() {
  const session = useSessionProvider();
  const { status } = useSession();
  const [params] = useSearchParams();
  const location = useLocation();
  const returnTo = safeReturnTo(params.get('returnTo'));
  const error = SIGN_IN_ERRORS[params.get('error') as keyof typeof SIGN_IN_ERRORS] ?? null;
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
              <Banner tone={'body' in error ? 'warning' : 'danger'} role="alert" title={'body' in error ? error.title : undefined}>
                {'body' in error ? error.body : error.title}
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
              disabled={busy}
              onClick={() => {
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
  const [failed, setFailed] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    // StrictMode executa efeitos duas vezes em dev; o code só pode ser trocado uma vez.
    if (started.current) return;
    started.current = true;
    session
      .handleRedirectCallback(globalThis.location.href)
      .then(({ returnTo }) => navigate(safeReturnTo(returnTo), { replace: true }))
      .catch(() => {
        // Cognito answers the pre-sign-up rejection of the dev allowlist in the redirect (RF-IDF-AUTH-009 C02).
        const description = new URL(globalThis.location.href).searchParams.get('error_description') ?? '';
        if (/invit|allowlist|not allowed/i.test(description)) navigate(`${routes.auth.signIn()}?error=restricted`, { replace: true });
        else setFailed(true);
      });
  }, [session, navigate]);

  if (!failed) return <p role="status">{t.shell.finishingSignIn}</p>;
  return (
    <EmptyState
      role="alert"
      tone="danger"
      title={t.shell.signInFailedTitle}
      actions={<Button onClick={() => navigate(routes.auth.signIn(), { replace: true })}>{t.common.retry}</Button>}
    />
  );
}
