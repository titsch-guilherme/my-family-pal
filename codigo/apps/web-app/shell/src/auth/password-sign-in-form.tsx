import { Banner, Button, Field } from '@mfp/ui';
import { AuthError, type AuthErrorCode } from '@mfp/web-auth';
import { useSessionProvider } from '@mfp/web-auth/react';
import { routes } from '@mfp/web-navigation';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { t } from '../texts.ts';
import { usePasswordFlow, usePasswordGateway } from './password-flow.tsx';
import { passwordProblem } from './password-gateway.ts';
import { CurrentPasswordField, LockIcon } from './password-parts.tsx';

export type SignInRefusal = 'wrong' | 'locked' | 'restricted' | 'failed';

const REFUSALS: Partial<Record<AuthErrorCode, SignInRefusal>> = {
  'invalid-credentials': 'wrong',
  'too-many-attempts': 'locked',
  'not-invited': 'restricted',
};

/** Answer of the last try, above the ways to sign in: one message for a wrong password and an unknown e-mail. */
export function PasswordSignInNotice({ refusal }: { readonly refusal: SignInRefusal | null }) {
  const { flow } = usePasswordFlow();
  switch (refusal) {
    case 'locked':
      return (
        <Banner tone="warning" role="alert" icon={<LockIcon />}>
          {t.password.locked}
        </Banner>
      );
    case 'restricted':
      return (
        <Banner tone="warning" role="alert" icon={<LockIcon />} title={t.intro.restrictedTitle}>
          {t.intro.restrictedBody}
        </Banner>
      );
    case 'wrong':
    case 'failed':
      return (
        <Banner tone="danger" role="alert">
          {refusal === 'wrong' ? t.password.wrongCredentials : t.intro.failed}
        </Banner>
      );
    default:
      return flow.notice === 'password-created' ? <Banner tone="success">{t.password.passwordCreated}</Banner> : null;
  }
}

/** "ou", e-mail and password, and the ways to a new account and a new password (RF-IDF-SENHA-003). */
export function PasswordSignInForm(props: { readonly returnTo: string | undefined; readonly onRefusal: (refusal: SignInRefusal | null) => void }) {
  const session = useSessionProvider();
  const navigate = useNavigate();
  const { flow, update } = usePasswordFlow();
  const gateway = usePasswordGateway();
  const [email, setEmail] = useState(flow.email);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  /** The right password of an account that never confirmed its e-mail: a new code and its screen (RF-IDF-SENHA-002 C05). */
  const askForCode = async () => {
    const problem = await gateway.resendSignUpCode(email).then(
      () => null,
      (error: unknown) => passwordProblem(error),
    );
    // Over the limit of codes, the last one sent still works.
    if (problem && problem !== 'too-many-attempts') return props.onRefusal('failed');
    update({ email, password, termsAccepted: false, codeFor: 'sign-up', codeSentAt: problem ? 0 : Date.now(), codeResent: !problem, notice: null });
    return navigate(routes.auth.confirmEmail(props.returnTo));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || !email.trim() || !password) return;
    setBusy(true);
    props.onRefusal(null);
    try {
      // On success the session changes and the page redirects by itself.
      await session.signInWithPassword?.(email, password);
    } catch (error) {
      const code = error instanceof AuthError ? error.code : 'sign-in-failed';
      if (code === 'not-confirmed') await askForCode();
      else props.onRefusal(REFUSALS[code] ?? 'failed');
    } finally {
      setBusy(false);
    }
  };

  // The e-mail typed here goes along to the next screen.
  const carryEmail = () => update({ email, notice: null });

  return (
    <>
      <p className="mfp-text-body-sm mfp-entry__or" aria-hidden="true">
        {t.password.or}
      </p>
      <form className="mfp-entry__fields" onSubmit={(event) => void submit(event)} aria-label={t.password.signInWithEmail} noValidate>
        <Field label={t.password.email} type="email" name="email" autoComplete="username" autoCapitalize="none" spellCheck={false} value={email} onChange={(event) => setEmail(event.target.value)} />
        <CurrentPasswordField label={t.password.password} name="password" value={password} onChange={(event) => setPassword(event.target.value)} />
        <Link className="mfp-link" style={{ alignSelf: 'flex-start' }} to={routes.auth.forgotPassword(props.returnTo)} onClick={carryEmail}>
          {t.password.forgot}
        </Link>
        <Button type="submit" variant="outline" size="lg" block busy={busy} disabled={busy || !email.trim() || !password}>
          {busy ? t.password.signingIn : t.password.signInWithEmail}
        </Button>
      </form>
      <p className="mfp-text-body-sm mfp-text-secondary mfp-entry__hint">
        {t.password.noAccount}{' '}
        <Link className="mfp-link" to={routes.auth.createAccount(props.returnTo)} onClick={carryEmail}>
          {t.password.createWithEmail}
        </Link>
      </p>
    </>
  );
}
