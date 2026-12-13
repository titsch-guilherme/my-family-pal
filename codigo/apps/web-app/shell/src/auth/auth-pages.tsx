import { Banner, BrandLogo, Button, EmptyState, EntryScreen } from '@mfp/ui';
import { useSession, useSessionProvider } from '@mfp/web-auth/react';
import { routes } from '@mfp/web-navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';
import { t } from '../texts.ts';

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

/** Login no web-app (RF-IDF-AUTH-009): "Continuar com Google"; the destination comes from `/account/start`. */
export function SignInPage() {
  const session = useSessionProvider();
  const { status } = useSession();
  const [params] = useSearchParams();
  const returnTo = safeReturnTo(params.get('returnTo'));
  const error = SIGN_IN_ERRORS[params.get('error') as keyof typeof SIGN_IN_ERRORS] ?? null;
  const [busy, setBusy] = useState(false);

  if (status === 'authenticated') return <Navigate to={returnTo} replace />;
  // Layout of the approved Login prototype: entry screen with the cover art, lockup on top and the action at the bottom.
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
            {error ? (
              <Banner tone={'body' in error ? 'warning' : 'danger'} role="alert" title={'body' in error ? error.title : undefined}>
                {'body' in error ? error.body : error.title}
              </Banner>
            ) : null}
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
            <p className="mfp-text-body-sm mfp-text-secondary mfp-entry__hint">{t.intro.inviteHint}</p>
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

/** Só caminhos internos (evita open redirect via `returnTo`). */
export function safeReturnTo(value: string | null | undefined): string {
  // A backslash or control character can turn the path into another host once the URL is parsed (`/\evil.com`).
  if (!value || !value.startsWith('/') || value.startsWith('//') || /[\\\u0000-\u001f]/.test(value) || value.startsWith('/auth/')) {
    return routes.account.start();
  }
  return value;
}
