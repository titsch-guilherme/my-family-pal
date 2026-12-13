// Backoffice authentication: SEPARATE User Pool from the customer app (ADR-0015), no open sign-up.
// Session and PKCE come from @mfp/web-auth (Cognito or dev adapter, chosen by config.json).

import { Button, EmptyState } from '@mfp/ui';
import { useSession, useSessionProvider } from '@mfp/web-auth/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';

export const SIGN_IN_PATH = '/auth/sign-in';
export const CALLBACK_PATH = '/auth/callback';
export const ADMIN_FALLBACK_PATH = '/';

export const signInPath = (returnTo?: string) => (returnTo ? `${SIGN_IN_PATH}?returnTo=${encodeURIComponent(returnTo)}` : SIGN_IN_PATH);

/** Internal paths only (avoids open redirect through `returnTo`). */
export function safeReturnTo(value: string | null | undefined): string {
  // A backslash or control character can turn the path into another host once the URL is parsed (`/\evil.com`).
  if (!value || !value.startsWith('/') || value.startsWith('//') || /[\\\u0000-\u001f]/.test(value) || value.startsWith('/auth/')) {
    return ADMIN_FALLBACK_PATH;
  }
  return value;
}

/** Requires a session; an anonymous visitor goes to login with `returnTo`. */
export function RequireSession(props: { readonly children?: ReactNode }) {
  const { status } = useSession();
  const location = useLocation();
  if (status === 'unknown') return <p role="status">Verificando sua sessão…</p>;
  if (status === 'anonymous') return <Navigate to={signInPath(`${location.pathname}${location.search}`)} replace />;
  return props.children;
}

export function SignInPage() {
  const session = useSessionProvider();
  const { status } = useSession();
  const [params] = useSearchParams();
  const returnTo = safeReturnTo(params.get('returnTo'));
  const [busy, setBusy] = useState(false);

  if (status === 'authenticated') return <Navigate to={returnTo} replace />;
  return (
    <main className="mfp-app mfp-screen">
      <div className="mfp-screen__body mfp-screen__body--form">
        <EmptyState
          title="Backoffice My Family Pal"
          body="Acesso restrito a operadores. Use sua identidade do backoffice (MFA obrigatório)."
          actions={
            <Button
              size="lg"
              block
              busy={busy}
              onClick={() => {
                setBusy(true);
                session.signIn({ returnTo }).finally(() => setBusy(false));
              }}
            >
              Entrar
            </Button>
          }
        />
      </div>
    </main>
  );
}

/** `/auth/callback?code&state`: completes PKCE and goes back to where the operator was. */
export function AuthCallbackPage() {
  const session = useSessionProvider();
  const navigate = useNavigate();
  const [failed, setFailed] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    // StrictMode runs effects twice in dev; the code can only be exchanged once.
    if (started.current) return;
    started.current = true;
    session
      .handleRedirectCallback(globalThis.location.href)
      .then(({ returnTo }) => navigate(safeReturnTo(returnTo), { replace: true }))
      .catch(() => setFailed(true));
  }, [session, navigate]);

  if (!failed) return <p role="status">Concluindo login…</p>;
  return (
    <EmptyState
      role="alert"
      tone="danger"
      title="Não foi possível concluir o login"
      actions={<Button onClick={() => navigate(signInPath(), { replace: true })}>Tentar de novo</Button>}
    />
  );
}
