import { Banner, BannerIcon, BrandLogo, Button, EmptyState, EntryScreen, Field } from '@mfp/ui';
import { useSession, useSessionProvider } from '@mfp/web-auth/react';
import { routes } from '@mfp/web-navigation';
import { termsRefused } from '@mfp/web-runtime/device-storage';
import { useWebRuntime } from '@mfp/web-runtime/react';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';
import { t } from '../texts.ts';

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

/** Catalog key of the toggle (`codigo/contratos/flags/flags.json`), evaluated by the server. */
const FLAG_PASSWORD_SIGN_IN = 'auth.password-sign-in.enabled';

/**
 * Whether the e-mail and password form of E2E test accounts is shown (RF-IDF-TESTE-002, RN-IDF-TESTE-006): never in
 * prod, only with an adapter that has the password sign-in, and only while `QRY-GetFeatureFlags` answers the toggle
 * on. While the answer is pending, or when it fails, the form stays hidden (safe default).
 */
function usePasswordSignIn(): boolean {
  const { config, http, session } = useWebRuntime();
  const possible = config.environment !== 'prod' && typeof session.signInWithPassword === 'function';
  const flags = useQuery({
    queryKey: ['feature-flags'],
    enabled: possible,
    staleTime: 60_000,
    retry: false,
    queryFn: async () =>
      (await http.api.request<{ flags?: Record<string, boolean> }>({ method: 'GET', path: '/api/family/v1/queries/GetFeatureFlags', authenticated: false })).data,
  });
  return possible && flags.data?.flags?.[FLAG_PASSWORD_SIGN_IN] === true;
}

/** E-mail and password of an E2E test account (RF-IDF-TESTE-002). One message for every refusal (RN-IDF-TESTE-007). */
function PasswordSignInForm() {
  const session = useSessionProvider();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (busy || !email.trim() || !password) return;
    setBusy(true);
    setFailed(false);
    // On success the session changes and the page redirects by itself.
    session
      .signInWithPassword?.(email, password)
      .catch(() => setFailed(true))
      .finally(() => setBusy(false));
  };

  return (
    <form onSubmit={submit} aria-label={t.intro.testSignIn} noValidate style={{ display: 'grid', gap: 12, textAlign: 'start' }}>
      <p className="mfp-text-caption mfp-text-secondary">{t.intro.testOnly}</p>
      {failed ? (
        <Banner tone="danger" role="alert">
          {t.intro.testSignInFailed}
        </Banner>
      ) : null}
      <Field label={t.intro.testEmail} type="email" name="email" autoComplete="off" autoCapitalize="none" spellCheck={false} value={email} onChange={(event) => setEmail(event.target.value)} />
      <Field label={t.intro.testPassword} type="password" name="password" autoComplete="off" value={password} onChange={(event) => setPassword(event.target.value)} />
      <Button type="submit" variant="secondary" size="lg" block busy={busy} disabled={busy || !email.trim() || !password}>
        {busy ? t.intro.signingIn : t.intro.testSignIn}
      </Button>
    </form>
  );
}

/** Login no web-app (RF-IDF-AUTH-009): "Continuar com Google"; the destination comes from `/account/start`. */
export function SignInPage() {
  const session = useSessionProvider();
  const { status } = useSession();
  const [params] = useSearchParams();
  const returnTo = safeReturnTo(params.get('returnTo'));
  const error = signInError(params.get('error'));
  const [busy, setBusy] = useState(false);
  const passwordSignIn = usePasswordSignIn();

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
              <Banner tone={error.tone} role={error.tone === 'info' ? 'status' : 'alert'} icon={error.icon} title={error.title}>
                {error.body}
              </Banner>
            ) : null}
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
            {passwordSignIn ? <PasswordSignInForm /> : null}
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
