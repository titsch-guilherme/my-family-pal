// "Trocar senha" (RF-IDF-SENHA-007). Layout: TrocarSenha (05-design/telas/3-aprovado/identidade-e-familia/TrocarSenha).
import { Banner, BannerIcon, Button, EntryForm, iconButtonClass, PasswordField } from '@mfp/ui';
import { AuthError, checkPassword } from '@mfp/web-auth';
import { useSession, useSessionProvider } from '@mfp/web-auth/react';
import { routes } from '@mfp/web-navigation';
import { isHttpError } from '@mfp/web-networking';
import { useCanChangePassword } from '@mfp/web-runtime/react';
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { useAccountUseCases } from '../../../di/account-dependencies.tsx';
import { t } from './texts.ts';

type Problem = 'current-wrong' | 'length' | 'equals-email' | 'common' | 'too-many' | 'failed';

const PROBLEMS: Readonly<Record<string, Problem>> = {
  // Of the sign-in with the current password.
  'invalid-credentials': 'current-wrong',
  // Of the service.
  'current-password-incorrect': 'current-wrong',
  'password-length': 'length',
  'password-equals-email': 'equals-email',
  'password-common': 'common',
  // Of both.
  'too-many-attempts': 'too-many',
};

const problemOf = (error: unknown): Problem => {
  const code = error instanceof AuthError ? error.code : isHttpError(error) ? error.problem?.code : undefined;
  return PROBLEMS[code ?? ''] ?? 'failed';
};

const newPasswordError = (problem: Problem | null): string | undefined => {
  if (problem === 'length') return t.password.passwordLength;
  if (problem === 'equals-email') return t.password.passwordEqualsEmail;
  return problem === 'common' ? t.password.passwordCommon : undefined;
};

const FORM_ID = 'change-password-form';

export function ChangePasswordPage() {
  const useCases = useAccountUseCases();
  const session = useSessionProvider();
  const email = useSession().session?.user.email ?? '';
  const allowed = useCanChangePassword();
  const navigate = useNavigate();
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [problem, setProblem] = useState<Problem | null>(null);
  const [busy, setBusy] = useState(false);

  if (allowed === undefined) return null;
  if (!allowed) return <Navigate to={routes.account.profile()} replace />;

  const submit = async () => {
    if (busy) return;
    const refusal = current ? checkPassword(password, email) : 'current-wrong';
    setProblem(refusal);
    if (refusal) return;
    setBusy(true);
    try {
      // Checks the current password, and gives a token that Cognito lets change it: the one of a Google sign-in, for an
      // account linked to it, does not have that permission.
      await session.signInWithPassword?.(email, current);
      await useCases.changePassword(current, password);
    } catch (error) {
      setProblem(problemOf(error));
      setBusy(false);
      return;
    }
    // Every session ended, this one too. The password is already the new one: if this sign-in fails, the app asks for it
    // when the token expires.
    await session.signInWithPassword?.(email, password).catch(() => undefined);
    navigate(routes.account.profile(), { replace: true, state: { passwordChanged: true } });
  };

  const revealLabels = { show: t.password.showPassword, hide: t.password.hidePassword };
  return (
    <EntryForm
      back={
        <Link className={iconButtonClass('outline')} to={routes.account.profile()} aria-label={t.profile.back}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </Link>
      }
      title={t.password.changeTitle}
      intro={t.password.changeIntro}
      id={FORM_ID}
      onSubmit={() => void submit()}
      actions={
        <Button type="submit" form={FORM_ID} size="lg" block busy={busy}>
          {busy ? t.password.saving : t.password.save}
        </Button>
      }
    >
      {problem === 'too-many' ? (
        <Banner tone="warning" role="alert" icon={<BannerIcon circle={false} path="M7 11h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2zM8 11V8a4 4 0 0 1 8 0v3" />}>
          {t.password.tooMany}
        </Banner>
      ) : null}
      {problem === 'failed' ? (
        <Banner tone="danger" role="alert">
          {t.profile.error}
        </Banner>
      ) : null}
      <PasswordField
        label={t.password.currentPassword}
        name="password"
        autoComplete="current-password"
        revealLabels={revealLabels}
        value={current}
        onChange={(event) => {
          setCurrent(event.target.value);
          setProblem(null);
        }}
        readOnly={busy}
        error={problem === 'current-wrong' ? t.password.currentWrong : undefined}
      />
      <PasswordField
        label={t.password.newPassword}
        name="new-password"
        autoComplete="new-password"
        revealLabels={revealLabels}
        value={password}
        onChange={(event) => {
          setPassword(event.target.value);
          setProblem(null);
        }}
        readOnly={busy}
        help={t.password.passwordHelp}
        error={newPasswordError(problem)}
      />
    </EntryForm>
  );
}
