import { BrandLogo, Button, EmptyState, EntryScreen, IconButton, SnackbarProvider, useSnackbar } from '@mfp/ui';
import { useSessionProvider } from '@mfp/web-auth/react';
import { routes } from '@mfp/web-navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { t } from '../texts.ts';
import { forgetFamilyData } from './device-data.ts';

/**
 * "Sua conta está bloqueada" (RF-IDF-AUTH-012, prototype ContaBloqueada): in the place of the whole app, the same for a
 * blocked account and a blocked family, without the reason (RN-IDF-AUTH-014). Showing it erases the family's data
 * from this browser (RN-IDF-AUTH-015).
 */
export function BlockedAccountPage() {
  return (
    <SnackbarProvider>
      <main className="mfp-app mfp-entry-host" id="conteudo">
        <EntryScreen>
          <BlockedAccount />
        </EntryScreen>
      </main>
    </SnackbarProvider>
  );
}

function BlockedAccount() {
  const session = useSessionProvider();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => forgetFamilyData(queryClient), [queryClient]);

  const copy = () =>
    navigator.clipboard?.writeText(t.blocked.email).then(
      () => snackbar({ text: t.blocked.copied }),
      () => undefined, // refused by the browser: the address can still be selected
    );

  const back = () => {
    setLeaving(true);
    // Again: something still on its way when the screen opened may have been written after it.
    forgetFamilyData(queryClient);
    navigate(routes.auth.signIn(), { replace: true });
    void session.signOut();
  };

  return (
    <>
      <BrandLogo />
      <EmptyState
        titleAs="h1"
        className="mfp-blocked"
        illustration={
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
        }
        title={t.blocked.title}
        body={t.blocked.body}
      >
        <p className="mfp-empty-state__body">{t.blocked.help}</p>
        <div className="mfp-blocked__email">
          <span className="mfp-text-label">{t.blocked.email}</span>
          <IconButton label={t.blocked.copy} onClick={() => void copy()}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="9" y="9" width="11" height="11" rx="2" />
              <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
            </svg>
          </IconButton>
        </div>
      </EmptyState>
      <div className="mfp-stack">
        <a className="mfp-button mfp-button--primary mfp-button--lg mfp-button--block" href={`mailto:${t.blocked.email}`}>
          {t.blocked.write}
        </a>
        <Button variant="text" block disabled={leaving} onClick={back}>
          {t.blocked.back}
        </Button>
      </div>
    </>
  );
}
