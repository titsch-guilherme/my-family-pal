// `/account/profile`: with a family, the profile is the member profile of the family module; without one,
// this screen keeps "Sair da conta" (RF-IDF-AUTH-008) and "Excluir conta" (RF-IDF-AUTH-010) reachable.
import { Avatar, Banner, Button, Card, Dialog, ProgressBar, TopBar } from '@mfp/ui';
import { useSessionProvider } from '@mfp/web-auth/react';
import { routes } from '@mfp/web-navigation';
import { isHttpError } from '@mfp/web-networking';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { useAccountUseCases } from '../../../di/account-dependencies.tsx';
import { t } from './texts.ts';

type Step = null | 'sign-out' | 'delete' | 'reauth';

export function ProfilePage() {
  const useCases = useAccountUseCases();
  const session = useSessionProvider();
  const location = useLocation();
  const context = useQuery({ queryKey: ['account', 'context'], queryFn: ({ signal }) => useCases.myContext({ signal }), retry: false });
  const [step, setStep] = useState<Step>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  if (context.isPending) return <ProgressBar label={t.start.loading} />;
  if (context.data === null) return <Navigate to={routes.account.terms()} replace />;
  if (context.data?.family) return <Navigate to={routes.family.member(context.data.family.memberId)} replace />;
  const name = context.data?.displayName ?? '';

  const remove = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await useCases.deleteAccount();
      setStep(null);
      await session.signOut();
    } catch (error) {
      if (isHttpError(error) && error.kind === 'http' && error.problem?.code === 'reauthentication-required') setStep('reauth');
      else {
        setStep(null);
        setFailed(true);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <TopBar title={t.profile.title} />
      <div className="mfp-stack" style={{ ['--mfp-stack-gap' as string]: 'var(--mfp-space-4)' }}>
        <Card>
          <div className="mfp-card__header">
            <Avatar name={name} size="lg" />
            <span style={{ flex: 1 }}>
              <span className="mfp-text-title" style={{ display: 'block' }}>
                {name}
              </span>
              <span className="mfp-text-body-sm mfp-text-secondary">{t.profile.noFamily}</span>
            </span>
          </div>
        </Card>
        {failed ? (
          <Banner tone="danger" role="alert">
            {t.profile.error}
          </Banner>
        ) : null}
        <div className="mfp-stack">
          <Link className="mfp-button mfp-button--secondary mfp-button--block" to={routes.family.create()}>
            {t.profile.createFamily}
          </Link>
          <Button variant="text" block onClick={() => setStep('sign-out')}>
            {t.profile.signOut}
          </Button>
          <Button variant="danger" block onClick={() => setStep('delete')}>
            {t.profile.deleteAccount}
          </Button>
        </div>
      </div>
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
      <Dialog
        open={step === 'delete'}
        title={t.profile.deleteTitle}
        onClose={() => setStep(null)}
        dismissible={!busy}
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
      >
        <ul className="mfp-dialog__body" style={{ margin: 0, paddingInlineStart: 20 }}>
          {t.profile.deleteItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Dialog>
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
            <Button onClick={() => void session.signIn({ returnTo: location.pathname })}>{t.profile.reauthConfirm}</Button>
          </>
        }
      />
    </>
  );
}
