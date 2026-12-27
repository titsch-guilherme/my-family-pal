// `/account/profile`: with a family, the profile is the member profile of the family module; without one,
// this screen keeps "Sair da conta" (RF-IDF-AUTH-008) and "Excluir conta" (RF-IDF-AUTH-010) reachable.
// Layout: PerfilAdulto, state `semFamilia` (05-design/telas/3-aprovado/identidade-e-familia/PerfilAdulto).
import { Avatar, Banner, Button, Card, DangerZone, Dialog, EmptyState, ListItemContent, PasswordDialog, ProgressBar, Screen, TopBar, avatarToneFor, iconButtonClass, listItemClass } from '@mfp/ui';
import { useSession, useSessionProvider } from '@mfp/web-auth/react';
import { routes } from '@mfp/web-navigation';
import { isHttpError, retryThrottled } from '@mfp/web-networking';
import { useCanChangePassword, useReauthentication, type PasswordConfirmationProblem } from '@mfp/web-runtime/react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { useAccountUseCases } from '../../../di/account-dependencies.tsx';
import { t } from './texts.ts';

type Step = null | 'sign-out' | 'delete' | 'reauth' | 'reauth-password';

export function ProfilePage() {
  const useCases = useAccountUseCases();
  const session = useSessionProvider();
  const user = useSession().session?.user;
  const email = user?.email;
  const canChangePassword = useCanChangePassword() === true;
  const location = useLocation();
  const came = location.state as { passwordChanged?: boolean; reauthRefused?: boolean } | null;
  const passwordChanged = came?.passwordChanged === true;
  const { byPassword, byGoogleToo, confirmPassword } = useReauthentication();
  const context = useQuery({ queryKey: ['account', 'context'], queryFn: ({ signal }) => useCases.myContext({ signal }), retry: retryThrottled });
  const [step, setStep] = useState<Step>(null);
  const [busy, setBusy] = useState(false);
  // Back from Google with another account, or refused: nothing was deleted (RF-IDF-AUTH-010 C08).
  const [failure, setFailure] = useState<string | undefined>(came?.reauthRefused ? t.profile.reauthRefused : undefined);
  const [problem, setProblem] = useState<PasswordConfirmationProblem | null>(null);

  if (context.isPending) return <ProgressBar label={t.start.loading} />;
  if (context.data === null) return <Navigate to={routes.account.terms()} replace />;
  if (context.data?.family) return <Navigate to={routes.family.member(context.data.family.memberId)} state={location.state} replace />;
  const name = context.data?.displayName ?? '';

  const remove = async () => {
    setBusy(true);
    setFailure(undefined);
    try {
      await useCases.deleteAccount();
      setStep(null);
      await session.signOut();
    } catch (error) {
      if (isHttpError(error) && error.kind === 'http' && error.problem?.code === 'reauthentication-required' && step === 'delete') {
        setProblem(null);
        setStep(byPassword ? 'reauth-password' : 'reauth');
      }
      else {
        setStep(null);
        setFailure(t.profile.error);
      }
    } finally {
      setBusy(false);
    }
  };

  const removeWithPassword = async (password: string) => {
    setBusy(true);
    const refusal = await confirmPassword(password);
    if (!refusal) return remove();
    setBusy(false);
    if (refusal === 'wrong' || refusal === 'too-many') return setProblem(refusal);
    setStep(null);
    return setFailure(refusal === 'refused' ? t.profile.reauthRefused : t.profile.error);
  };

  const topBar = (
    <TopBar
      title={t.profile.title}
      navigation={
        // Without a family, back leads to "Criar sua família" (semFamilia prototype).
        <Link to={routes.family.create()} className={iconButtonClass('outline')} aria-label={t.profile.back}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </Link>
      }
    />
  );
  const signOutDialog = (
    <Dialog
      open={step === 'sign-out'}
      title={t.profile.signOutTitle}
      body={t.profile.signOutBody}
      onClose={() => setStep(null)}
      actions={
        <>
          <Button variant="text" onClick={() => setStep(null)}>
            {t.profile.cancel}
          </Button>
          <Button onClick={() => void session.signOut()}>{t.profile.signOut}</Button>
        </>
      }
    />
  );

  // The account was never read: who the person is and whether they have a family are unknown, so the screen says so
  // instead of a nameless profile with "no family yet". Signing out needs no read and stays.
  if (context.isLoadingError) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <EmptyState role="alert" tone="danger" title={t.start.error} actions={<Button onClick={() => void context.refetch()}>{t.start.retry}</Button>} />
        <Button variant="outline" block onClick={() => setStep('sign-out')}>
          {t.profile.signOut}
        </Button>
        {signOutDialog}
      </Screen>
    );
  }

  return (
    <Screen
      centered
      gap={4}
      topBar={topBar}
    >
      <Card>
        <div className="mfp-card__header">
          <Avatar name={name} size="lg" tone={avatarToneFor(context.data?.userId ?? name)} />
          <span style={{ flex: 1, minWidth: 0 }}>
            <span className="mfp-text-title" style={{ display: 'block' }}>
              {name} {t.profile.you}
            </span>
            <span className="mfp-text-body-sm mfp-text-secondary" style={{ display: 'block' }}>
              {user?.hasPassword ? t.profile.passwordAccount : t.profile.googleAccount}
            </span>
          </span>
        </div>
        <dl className="mfp-facts" style={{ marginTop: 16 }}>
          {email ? (
            <>
              <dt>{t.profile.email}</dt>
              <dd>{email}</dd>
            </>
          ) : null}
          <dt>{t.profile.family}</dt>
          <dd>{t.profile.familyNone}</dd>
        </dl>
      </Card>
      {passwordChanged ? <Banner tone="success">{t.password.changed}</Banner> : null}
      {failure ? (
        <Banner tone="danger" role="alert">
          {failure}
        </Banner>
      ) : null}
      <div className="mfp-stack">
        <Button variant="outline" block onClick={() => setStep('sign-out')}>
          {t.profile.signOut}
        </Button>
      </div>
      {/* Preferências (r27, IDF-P-25): without a family, language and units */}
      <Link to={routes.family.preferences()} className={listItemClass()}>
        <ListItemContent title={t.preferences.title} meta={t.preferences.entryMetaNoFamily} chevron />
      </Link>
      {canChangePassword ? (
        <Link to={routes.account.changePassword()} className={listItemClass()}>
          <ListItemContent title={t.password.profileItem} chevron />
        </Link>
      ) : null}
      {/* Zona de perigo (RN-IDF-MEMBRO-014, RF-IDF-MEMBRO-008 C03): "Excluir conta" in the last section, with what it deletes */}
      <DangerZone
        title={t.adult.dangerZone}
        actions={[{ key: 'delete', label: t.profile.deleteAccount, note: t.adult.deleteNote, onClick: () => setStep('delete') }]}
      />
      {signOutDialog}
      <Dialog
        open={step === 'delete'}
        title={t.profile.deleteTitle}
        onClose={() => setStep(null)}
        dismissible={!busy}
        danger
        consequences={t.profile.deleteItems}
        actions={
          <>
            <Button variant="text" disabled={busy} onClick={() => setStep(null)}>
              {t.profile.cancel}
            </Button>
            <Button variant="danger" busy={busy} disabled={busy} onClick={() => void remove()}>
              {t.profile.deleteConfirm}
            </Button>
          </>
        }
      />
      <Dialog
        open={step === 'reauth'}
        title={t.profile.reauthTitle}
        body={t.profile.reauthBody}
        onClose={() => setStep(null)}
        actions={
          <>
            <Button variant="text" onClick={() => setStep(null)}>
              {t.profile.cancel}
            </Button>
            <Button onClick={() => void session.signIn({ returnTo: location.pathname, reauthenticate: true })}>{t.profile.reauthConfirm}</Button>
          </>
        }
      />
      {step === 'reauth-password' ? (
        <PasswordDialog
          title={t.profile.reauthTitle}
          body={t.profile.reauthPasswordBody}
          label={t.password.currentPassword}
          revealLabels={{ show: t.password.showPassword, hide: t.password.hidePassword }}
          error={problem === 'wrong' ? t.password.currentWrong : undefined}
          locked={problem === 'too-many' ? t.password.tooMany : undefined}
          links={
            <>
              <Link className="mfp-link" to={routes.auth.forgotPassword(location.pathname)} state={{ recovering: true }} style={{ alignSelf: 'flex-start' }}>
                {t.password.forgot}
              </Link>
              {byGoogleToo ? (
                <Button variant="outline" block disabled={busy} onClick={() => setStep('reauth')}>
                  {t.profile.reauthWithGoogle}
                </Button>
              ) : null}
            </>
          }
          cancel={t.profile.cancel}
          confirm={t.profile.deleteConfirm}
          busyLabel={t.profile.reauthDeleting}
          busy={busy}
          onEdit={() => setProblem(null)}
          onSubmit={(password) => void removeWithPassword(password)}
          onClose={() => setStep(null)}
        />
      ) : null}
    </Screen>
  );
}
